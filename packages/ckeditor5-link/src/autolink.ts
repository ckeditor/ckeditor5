/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module link/autolink
 */

import { Plugin, type PluginDependenciesOf } from '@ckeditor/ckeditor5-core';
import type { ClipboardInputTransformationEvent } from '@ckeditor/ckeditor5-clipboard';
import type { ModelDocumentSelectionChangeEvent, Model, ModelPosition, ModelRange, ModelWriter } from '@ckeditor/ckeditor5-engine';
import { Delete, TextWatcher, getLastTextLine, findAttributeRange, type TextWatcherMatchedDataEvent } from '@ckeditor/ckeditor5-typing';
import type { EnterCommand, ShiftEnterCommand } from '@ckeditor/ckeditor5-enter';

import {
	addLinkProtocolIfApplicable,
	ensureSafeUrl,
	getLinkProtocol,
	linkHasProtocol,
	DEFAULT_LINK_PROTOCOLS
} from './utils.js';
import { LinkEditing } from './linkediting.js';

const MIN_LINK_LENGTH_WITH_SPACE_AT_END = 4; // Ie: "t.co " (length 5).

// This was a tweak from https://gist.github.com/dperini/729294.
const URL_REG_EXP = new RegExp(
	// Group 1: Line start or after a space.
	'(^|\\s)' +
	// Group 2: Detected URL (or e-mail).
	'(' +
		// Protocol identifier or short syntax "//"
		// a. Full form http://user@foo.bar.baz:8080/foo/bar.html#baz?foo=bar
		'(' +
			'(?:(?:(?:https?|ftp):)?\\/\\/)' +
			// BasicAuth using user:pass (optional)
			'(?:\\S+(?::\\S*)?@)?' +
			'(?:' +
				// IP address dotted notation octets
				// excludes loopback network 0.0.0.0
				// excludes reserved space >= 224.0.0.0
				// excludes network & broadcast addresses
				// (first & last IP address of each class)
				'(?:[1-9]\\d?|1\\d\\d|2[01]\\d|22[0-3])' +
				'(?:\\.(?:1?\\d{1,2}|2[0-4]\\d|25[0-5])){2}' +
				'(?:\\.(?:[1-9]\\d?|1\\d\\d|2[0-4]\\d|25[0-4]))' +
				'|' +
				'(' +
					// Do not allow `www.foo` - see https://github.com/ckeditor/ckeditor5/issues/8050.
					'((?!www\\.)|(www\\.))' +
					// Host & domain names.
					'(?![-_])(?:[-_a-z0-9\\u00a1-\\uffff]{1,63}\\.)+' +
					// TLD identifier name.
					'(?:[a-z\\u00a1-\\uffff]{2,63})' +
				')' +
				'|' +
				// Allow localhost as a valid hostname
				'localhost' +
			')' +
			// port number (optional)
			'(?::\\d{2,5})?' +
			// resource path (optional)
			'(?:[/?#]\\S*)?' +
		')' +
		'|' +
		// b. Short form (either www.example.com or example@example.com)
		'(' +
			'(www.|(\\S+@))' +
			// Host & domain names.
			'((?![-_])(?:[-_a-z0-9\\u00a1-\\uffff]{1,63}\\.))+' +
			// TLD identifier name.
			'(?:[a-z\\u00a1-\\uffff]{2,63})' +
		')' +
	')$', 'i' );

// Matches `<protocol>:<text>` at the end of a text, for example `tel:+123456` or `gemini://example.org`.
//
// * Group 1: Line start or after a space.
// * Group 2: Detected URL:
//   * the protocol, for example `tel:` or `gemini:`, made of the same characters as in `getLinkProtocol()`,
//   * optional slashes, then at least one character that is not a slash, so a bare `gemini://` is not linked,
//   * no punctuation at the end, which belongs to the sentence. Typing, Enter, and Shift+Enter remove one such
//     character before the check (see `removeTrailingPunctuation()`), so `tel:+123456.` is linked without the period.
//
// It is a regular expression literal, not `new RegExp()`, so bundlers can remove it when the module is not used.
const PROTOCOL_URL_REG_EXP = /(^|\s)([a-z][a-z\d+-]*:\/*[^\s/]\S*(?<![!.:,;?]))$/i;

const URL_GROUP_IN_MATCH = 2;

/**
 * The autolink plugin.
 */
export class AutoLink extends Plugin {
	/**
	 * @inheritDoc
	 */
	public static get requires(): PluginDependenciesOf<[ Delete, LinkEditing ]> {
		return [ Delete, LinkEditing ];
	}

	/**
	 * @inheritDoc
	 */
	public static get pluginName() {
		return 'AutoLink' as const;
	}

	/**
	 * @inheritDoc
	 */
	public static override get isOfficialPlugin(): true {
		return true;
	}

	/**
	 * @inheritDoc
	 */
	public init(): void {
		const editor = this.editor;
		const selection = editor.model.document.selection;

		selection.on<ModelDocumentSelectionChangeEvent>( 'change:range', () => {
			// Disable plugin when selection is inside a code block.
			this.isEnabled = !selection.anchor!.parent.is( 'element', 'codeBlock' );
		} );

		this._enableTypingHandling();
	}

	/**
	 * @inheritDoc
	 */
	public afterInit(): void {
		this._enableEnterHandling();
		this._enableShiftEnterHandling();
		this._enablePasteLinking();
	}

	/**
	 * For given position, returns a range that includes the whole link that contains the position.
	 *
	 * If position is not inside a link, returns `null`.
	 */
	private _expandLinkRange( model: Model, position: ModelPosition ): ModelRange | null {
		if ( position.textNode && position.textNode.hasAttribute( 'linkHref' ) ) {
			return findAttributeRange( position, 'linkHref', position.textNode.getAttribute( 'linkHref' ), model );
		} else {
			return null;
		}
	}

	/**
	 * Extends the document selection to includes all links that intersects with given `selectedRange`.
	 */
	private _selectEntireLinks( writer: ModelWriter, selectedRange: ModelRange ): void {
		const editor = this.editor;
		const model = editor.model;
		const selection = model.document.selection;
		const selStart = selection.getFirstPosition()!;
		const selEnd = selection.getLastPosition()!;

		let updatedSelection = selectedRange.getJoined( this._expandLinkRange( model, selStart ) || selectedRange );

		if ( updatedSelection ) {
			updatedSelection = updatedSelection.getJoined( this._expandLinkRange( model, selEnd ) || selectedRange );
		}

		if ( updatedSelection && ( updatedSelection.start.isBefore( selStart ) || updatedSelection.end.isAfter( selEnd ) ) ) {
			// Only update the selection if it changed.
			writer.setSelection( updatedSelection );
		}
	}

	/**
	 * Enables autolinking on pasting a URL when some content is selected.
	 */
	private _enablePasteLinking(): void {
		const editor = this.editor;
		const model = editor.model;
		const selection = model.document.selection;
		const clipboardPipeline = editor.plugins.get( 'ClipboardPipeline' );
		const linkCommand = editor.commands.get( 'link' )!;

		clipboardPipeline.on<ClipboardInputTransformationEvent>( 'inputTransformation', ( evt, data ) => {
			if ( !this.isEnabled || !linkCommand.isEnabled || selection.isCollapsed || data.method !== 'paste' ) {
				// Abort if we are disabled or the selection is collapsed.
				return;
			}

			if ( selection.rangeCount > 1 ) {
				// Abort if there are multiple selection ranges.
				return;
			}

			const selectedRange = selection.getFirstRange()!;

			const newLink = data.dataTransfer.getData( 'text/plain' );

			if ( !newLink ) {
				// Abort if there is no plain text on the clipboard.
				return;
			}

			// If the text in the clipboard has a URL, and that URL is the whole clipboard.
			if ( this._getUrlAtTextEnd( newLink ) === newLink ) {
				model.change( writer => {
					this._selectEntireLinks( writer, selectedRange );
					linkCommand.execute( getFullUrl( newLink, editor.config.get( 'link.defaultProtocol' ) ) );
				} );

				evt.stop();
			}
		}, { priority: 'high' } );
	}

	/**
	 * Enables autolinking on typing.
	 */
	private _enableTypingHandling(): void {
		const editor = this.editor;

		const watcher = new TextWatcher( editor.model, text => {
			let mappedText = text;

			// 1. Detect <kbd>Space</kbd> after a text with a potential link.
			if ( !isSingleSpaceAtTheEnd( mappedText ) ) {
				return;
			}

			// 2. Remove the last space character.
			mappedText = mappedText.slice( 0, -1 );

			// 3. Remove punctuation at the end of the URL if it exists.
			mappedText = removeTrailingPunctuation( mappedText );

			// 4. Check text before last typed <kbd>Space</kbd> or punctuation.
			const url = this._getUrlAtTextEnd( mappedText );

			if ( url ) {
				return {
					url,
					removedTrailingCharacters: text.length - mappedText.length
				};
			}
		} );

		watcher.on<TextWatcherMatchedDataEvent<{ url: string; removedTrailingCharacters: number }>>( 'matched:data', ( evt, data ) => {
			const { batch, range, url, removedTrailingCharacters } = data;

			if ( !batch.isTyping ) {
				return;
			}

			const linkEnd = range.end.getShiftedBy( -removedTrailingCharacters ); // Executed after a space character or punctuation.
			const linkStart = linkEnd.getShiftedBy( -url.length );

			const linkRange = editor.model.createRange( linkStart, linkEnd );

			this._applyAutoLink( url, linkRange );
		} );

		watcher.bind( 'isEnabled' ).to( this );
	}

	/**
	 * Enables autolinking on the <kbd>Enter</kbd> key.
	 */
	private _enableEnterHandling(): void {
		const editor = this.editor;
		const model = editor.model;
		const enterCommand: EnterCommand | undefined = editor.commands.get( 'enter' );

		if ( !enterCommand ) {
			return;
		}

		enterCommand.on( 'execute', () => {
			const position = model.document.selection.getFirstPosition()!;

			let rangeToCheck: ModelRange;

			// Previous sibling might not be an element if enter was blocked due to be triggered in a limit element.
			if ( position.parent.previousSibling?.is( 'element' ) ) {
				rangeToCheck = model.createRangeIn( position.parent.previousSibling );
			} else {
				rangeToCheck = model.createRange( model.createPositionAt( position.parent, 0 ), position );
			}

			this._checkAndApplyAutoLinkOnRange( rangeToCheck );
		} );
	}

	/**
	 * Enables autolinking on the <kbd>Shift</kbd>+<kbd>Enter</kbd> keyboard shortcut.
	 */
	private _enableShiftEnterHandling(): void {
		const editor = this.editor;
		const model = editor.model;

		const shiftEnterCommand: ShiftEnterCommand | undefined = editor.commands.get( 'shiftEnter' );

		if ( !shiftEnterCommand ) {
			return;
		}

		shiftEnterCommand.on( 'execute', () => {
			const position = model.document.selection.getFirstPosition()!;

			const rangeToCheck = model.createRange(
				model.createPositionAt( position.parent, 0 ),
				position.getShiftedBy( -1 )
			);

			this._checkAndApplyAutoLinkOnRange( rangeToCheck );
		} );
	}

	/**
	 * Checks if the passed range contains a linkable text.
	 */
	private _checkAndApplyAutoLinkOnRange( rangeToCheck: ModelRange ): void {
		const model = this.editor.model;
		const { text, range } = getLastTextLine( rangeToCheck, model );
		const mappedText = removeTrailingPunctuation( text );
		const url = this._getUrlAtTextEnd( mappedText );

		if ( url ) {
			const linkEnd = range.end.getShiftedBy( mappedText.length - text.length );
			const linkRange = model.createRange( linkEnd.getShiftedBy( -url.length ), linkEnd );

			this._applyAutoLink( url, linkRange );
		}
	}

	/**
	 * Returns the URL or e-mail address at the end of the text that should be linked, or `null` if there is none.
	 */
	private _getUrlAtTextEnd( text: string ): string | null {
		const { config } = this.editor;
		const allowedProtocols = config.get( 'link.allowedProtocols' );
		const defaultProtocol = config.get( 'link.defaultProtocol' );
		// `false` works like an empty list.
		const autoLinkProtocols = config.get( 'link.autoLinkProtocols' ) || [];
		const url = findUrlAtTextEnd( text );

		if ( !url ) {
			return null;
		}

		const fullUrl = getFullUrl( url, defaultProtocol );

		// The protocol of the link that will be created, as browsers read it. A link without one, such as `//example.com`,
		// counts as `https`.
		const protocol = getBrowserProtocol( fullUrl ) || 'https';

		// `true` means the protocols from `config.link.allowedProtocols`, which are regular expression fragments, such as `https?`.
		// They are tested with the colon, as `ensureSafeUrl()` does, so `(?!javascript:).+` does not allow `javascript`.
		// The link must also pass `ensureSafeUrl()` itself, so the editor never renders it as `#`.
		const isProtocolAllowed = autoLinkProtocols === true ?
			new RegExp( `^(?:${ ( allowedProtocols || DEFAULT_LINK_PROTOCOLS ).join( '|' ) }):$`, 'i' ).test( `${ protocol }:` ) &&
				ensureSafeUrl( fullUrl, allowedProtocols ) !== '#' :
			autoLinkProtocols.includes( protocol );

		return isProtocolAllowed ? url : null;
	}

	/**
	 * Applies a link on a given range if the link should be applied.
	 *
	 * @param url The URL to link.
	 * @param range The text range to apply the link attribute to.
	 */
	private _applyAutoLink( url: string, range: ModelRange ): void {
		const model = this.editor.model;

		const defaultProtocol = this.editor.config.get( 'link.defaultProtocol' );
		const fullUrl = getFullUrl( url, defaultProtocol );
		const hasProtocol = !!getLinkProtocol( fullUrl ) || linkHasProtocol( fullUrl );

		if ( !this.isEnabled || !isLinkAllowedOnRange( range, model ) || !hasProtocol || linkIsAlreadySet( range ) ) {
			return;
		}

		this._persistAutoLink( fullUrl, range );
	}

	/**
	 * Enqueues autolink changes in the model.
	 *
	 * @param url The URL to link.
	 * @param range The text range to apply the link attribute to.
	 */
	private _persistAutoLink( url: string, range: ModelRange ): void {
		const model = this.editor.model;
		const deletePlugin = this.editor.plugins.get( 'Delete' );

		// Enqueue change to make undo step.
		model.enqueueChange( writer => {
			writer.setAttribute( 'linkHref', url, range );

			model.enqueueChange( () => {
				deletePlugin.requestUndoOnBackspace();
			} );
		} );
	}
}

// Check if text should be evaluated by the plugin in order to reduce number of RegExp checks on whole text.
function isSingleSpaceAtTheEnd( text: string ): boolean {
	return text.length > MIN_LINK_LENGTH_WITH_SPACE_AT_END && text[ text.length - 1 ] === ' ' && text[ text.length - 2 ] !== ' ';
}

/**
 * Returns the URL or e-mail address at the end of the text, or `null` if there is none.
 */
function findUrlAtTextEnd( text: string ): string | null {
	const webUrl = getUrlAtTextEnd( text, URL_REG_EXP );
	const protocolUrl = getUrlAtTextEnd( text, PROTOCOL_URL_REG_EXP );

	if ( webUrl ) {
		return webUrl;
	}

	// `URL_REG_EXP` checks the web and e-mail addresses with these protocols. If it did not match such an address,
	// the address is not valid, for example `http://foo`, so do not link it.
	if ( protocolUrl && [ 'http', 'https', 'ftp', 'mailto' ].includes( getLinkProtocol( protocolUrl )! ) ) {
		return null;
	}

	return protocolUrl;
}

/**
 * Returns the protocol that browsers read from the URL, in lowercase and without the colon, or `null` for a relative URL.
 * Browsers skip control characters and spaces at the start, and a protocol can have dots, so `\u0001com.example:x` has
 * the `com.example` protocol, even though `getLinkProtocol()` finds none in it.
 */
function getBrowserProtocol( url: string ): string | null {
	const match = /^[\u0000-\u0020]*([a-z][a-z\d+.-]*):/i.exec( url ); // eslint-disable-line no-control-regex

	return match ? match[ 1 ].toLowerCase() : null;
}

/**
 * Returns the URL of the link that autolink creates. A URL with a protocol, such as `view-source:example.com`, stays as it is.
 * Other URLs get a protocol the same way as in the link form: an e-mail address gets `mailto:`, and a web address such as
 * `www.example.com` gets `config.link.defaultProtocol`.
 */
function getFullUrl( url: string, defaultProtocol?: string ): string {
	return getLinkProtocol( url ) ? url : addLinkProtocolIfApplicable( url, defaultProtocol );
}

function removeTrailingPunctuation( text: string ): string {
	return '!.:,;?'.includes( text[ text.length - 1 ] ) ? text.slice( 0, -1 ) : text;
}

function getUrlAtTextEnd( text: string, urlRegExp: RegExp ): string | null {
	const match = urlRegExp.exec( text );

	return match ? match[ URL_GROUP_IN_MATCH ] : null;
}

function isLinkAllowedOnRange( range: ModelRange, model: Model ): boolean {
	return model.schema.checkAttributeInSelection( model.createSelection( range ), 'linkHref' );
}

function linkIsAlreadySet( range: ModelRange ): boolean {
	const item = range.start.nodeAfter;
	return !!item && item.hasAttribute( 'linkHref' );
}
