/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module typing/autocapitalization
 */

import { Plugin, type Editor, type PluginDependenciesOf } from '@ckeditor/ckeditor5-core';
import { logWarning, type ObservableChangeEvent } from '@ckeditor/ckeditor5-utils';
import {
	ModelLiveRange,
	type Model,
	type ModelDocumentChangeEvent,
	type ModelDocumentSelectionChangeEvent,
	type ModelElement,
	type ModelNode,
	type ModelPosition,
	type ModelRange,
	type ModelSchema,
	type ViewDocumentCompositionEndEvent
} from '@ckeditor/ckeditor5-engine';

import { TextWatcher, type TextWatcherMatchedDataEvent } from './textwatcher.js';
import { getLastTextLine } from './utils/getlasttextline.js';
import { Delete } from './delete.js';
import { Input } from './input.js';
import type {
	AutoCapitalizationConfig,
	AutoCapitalizationExceptionCallback,
	AutoCapitalizationExceptionName
} from './typingconfig.js';

/**
 * Matches the first word of a line while it is typed: opening punctuation, a lowercase letter, the rest of the word,
 * and at most one whitespace after it.
 */
const FIRST_WORD_REGEXP = /^(?<punctuation>[\p{Ps}\p{Pi}"'¿¡]*)(?<letter>\p{Ll})(?<rest>\S*)(?<whitespace>\s?)$/u;

const OPENING_PUNCTUATION_REGEXP = /^[\p{Ps}\p{Pi}"'¿¡]*$/u;

const UPPERCASE_LETTER_REGEXP = /\p{Lu}/u;

/**
 * Matches a word that starts with a letter that does not get a capital at a sentence start: a Georgian letter, because Georgian
 * uses its uppercase letters only in all-caps text, or a letter that belongs to no script, such as the micro sign `µ`, whose
 * uppercase form is the Greek capital letter `Μ`.
 */
const NO_SENTENCE_CASE_REGEXP = /^[\p{Script=Georgian}\p{Script=Common}]/u;

/**
 * Matches the words that look like links: URLs with a scheme, URLs starting with `www.`, and email addresses.
 */
const LINK_REGEXP = /^(?:[a-z][a-z\d+.-]*:\/\/|www\.)|@/;

/**
 * Matches a list marker typed by hand: a single letter followed by `)` or `.`, for example, `a)` or `b.`.
 */
const LIST_MARKER_REGEXP = /^\p{L}\p{M}*[.)]$/u;

const CODE_BLOCK_ELEMENTS = [ 'codeBlock', 'htmlPre' ];

const CODE_ATTRIBUTES = [ 'code', 'htmlCode', 'htmlTt', 'htmlVar', 'htmlSamp', 'htmlKbd' ];

/**
 * The exceptions that always apply, in addition to the {@link module:typing/typingconfig~AutoCapitalizationConfig#exceptions
 * configured ones}.
 */
const FIXED_EXCEPTIONS: Array<AutoCapitalizationExceptionCallback> = [
	// Code blocks and inline code.
	( { block, textNode } ) => CODE_BLOCK_ELEMENTS.includes( block.name ) ||
		CODE_ATTRIBUTES.some( attribute => textNode.hasAttribute( attribute ) ),

	// Words with an uppercase letter, links, and list markers typed by hand.
	( { word } ) => UPPERCASE_LETTER_REGEXP.test( word ) || LINK_REGEXP.test( word ) || LIST_MARKER_REGEXP.test( word ),

	// Letters that do not get a capital at a sentence start.
	( { word } ) => NO_SENTENCE_CASE_REGEXP.test( word )
];

/**
 * The exceptions that the {@link module:typing/typingconfig~AutoCapitalizationConfig#exceptions} option can turn on by name,
 * created for the given schema.
 */
const NAMED_EXCEPTIONS: Record<AutoCapitalizationExceptionName, ( schema: ModelSchema ) => AutoCapitalizationExceptionCallback> = {
	contentTableCells: schema => ( { block } ) => isInContentTableCell( block, schema )
};

/**
 * The automatic capitalization feature.
 *
 * When the user types a lowercase letter as the first letter of an empty text block, for example, a new list item,
 * and then finishes the word, the feature changes the letter to uppercase: `apple ` becomes `Apple `.
 *
 * The word is finished when the user types a space, presses <kbd>Enter</kbd> or <kbd>Shift</kbd>+<kbd>Enter</kbd>,
 * or moves the caret out of the block. Opening punctuation, such as `(`, `"`, or `¿`, can come before the letter.
 *
 * The feature does not change:
 *
 * * words that contain an uppercase letter, URLs, and email addresses,
 * * list markers typed by hand, such as `a)` or `b.`,
 * * text that was pasted, dropped, inserted, or changed by undo, redo, or other users,
 * * text in code blocks and inline code,
 * * text that does not start the block, for example, after an inline image,
 * * letters that do not get a capital at a sentence start, such as Georgian letters, `µ`, or `ß`.
 *
 * Clicking outside the editor does not finish the word, and the word stays as typed.
 *
 * The capitalization is a separate undo step. Right after the space, <kbd>Backspace</kbd> also reverts it.
 *
 * Read more about the feature configuration in {@link module:typing/typingconfig~AutoCapitalizationConfig}.
 */
export class AutoCapitalization extends Plugin {
	/**
	 * The range of the letter that is capitalized when the user finishes the word.
	 */
	private _trackedLetterRange: ModelLiveRange | null = null;

	/**
	 * Whether the word of the tracked letter ended during a composition.
	 */
	private _isWordEndPending = false;

	/**
	 * The feature configuration.
	 */
	private _config!: Required<AutoCapitalizationConfig>;

	/**
	 * The callbacks of the fixed and the configured exceptions.
	 */
	private _exceptions: Array<AutoCapitalizationExceptionCallback> = [];

	/**
	 * @inheritDoc
	 */
	public static get requires(): PluginDependenciesOf<[ Delete, Input ]> {
		return [ Delete, Input ];
	}

	/**
	 * @inheritDoc
	 */
	public static get pluginName() {
		return 'AutoCapitalization' as const;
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
	constructor( editor: Editor ) {
		super( editor );

		editor.config.define( 'typing.autoCapitalization', {
			afterSoftBreak: false,
			exceptions: []
		} );
	}

	/**
	 * @inheritDoc
	 */
	public init(): void {
		const editor = this.editor;
		const model = editor.model;
		const selection = model.document.selection;

		this._config = editor.config.get( 'typing.autoCapitalization' ) as Required<AutoCapitalizationConfig>;
		this._exceptions = [ ...FIXED_EXCEPTIONS, ...getExceptionCallbacks( this._config.exceptions, model.schema ) ];

		const watcher = new TextWatcher( model, text => FIRST_WORD_REGEXP.exec( text )?.groups );

		watcher.on<TextWatcherMatchedDataEvent<FirstWordMatch>>( 'matched:data', ( evt, data ) => {
			if ( !data.batch.isTyping || !isLineStart( data.range.start, this._config ) ) {
				return;
			}

			const letterStart = data.range.start.getShiftedBy( data.punctuation.length );

			if ( data.whitespace ) {
				const isTrackedWord = !!this._trackedLetterRange && this._trackedLetterRange.start.isEqual( letterStart );
				const whitespaceRange = model.createRange( data.range.end.getShiftedBy( -1 ), data.range.end );

				// A Backspace or Delete that leaves a whitespace after the word is a typing change too, but it does not end the word.
				if ( isTrackedWord && this._isTyped( whitespaceRange ) ) {
					this._onWordEnd( true );
				}
			} else if ( !data.rest ) {
				this._startTracking( model.createRange( letterStart, letterStart.getShiftedBy( data.letter.length ) ) );
			}
		} );

		watcher.bind( 'isEnabled' ).to( this );

		// A word typed before the plugin was disabled is not capitalized after it is enabled again.
		this.on( 'change:isEnabled', ( evt, name, isEnabled ) => {
			if ( !isEnabled ) {
				this._stopTracking();
			}
		} );

		// A word that the user cannot finish now must not be capitalized later, for example, when the user clicks outside
		// the editor and then back into another block. The focus moving to the editor's toolbar, a balloon or another editable
		// of the same editor, or the browser window losing the focus, keeps the word tracked.
		// Editors without the UI, for example, in tests, have no focus tracker.
		if ( editor.ui ) {
			this.listenTo<ObservableChangeEvent<boolean>>( editor.ui.focusTracker, 'change:isFocused', ( evt, name, isFocused ) => {
				if ( !isFocused ) {
					this._stopTracking();
				}
			} );
		}

		// Stop tracking when the letter is removed, so that a redo that restores the letter does not lead to the capitalization.
		this.listenTo<ModelDocumentChangeEvent>( model.document, 'change:data', () => {
			const range = this._trackedLetterRange;

			if ( range && ( range.isCollapsed || range.root == model.document.graveyard ) ) {
				this._stopTracking();
			}
		} );

		// The selection focus leaving the block finishes the word, also when the selection is extended to another block.
		// This also covers Enter, which moves the caret to the new block.
		this.listenTo<ModelDocumentSelectionChangeEvent>( selection, 'change:range', ( evt, { directChange } ) => {
			if ( directChange && this._trackedLetterRange && selection.focus!.parent != this._trackedLetterRange.start.parent ) {
				this._onWordEnd( false );
			}
		} );

		// The model must not change during a composition, so a word that ends then waits for the composition end.
		// The `Input` plugin applies the composed text to the model at the `lowest` priority. It is a required plugin,
		// so its listener was added first and runs before this one.
		this.listenTo<ViewDocumentCompositionEndEvent>( editor.editing.view.document, 'compositionend', () => {
			if ( this._isWordEndPending ) {
				this._isWordEndPending = false;

				// The caret may have moved since the space that ended the word, so Backspace does not revert the capitalization.
				this._onWordEnd( false );
			}
		}, { priority: 'lowest' } );
	}

	/**
	 * @inheritDoc
	 */
	public afterInit(): void {
		const shiftEnterCommand = this.editor.commands.get( 'shiftEnter' );

		if ( shiftEnterCommand ) {
			const selection = this.editor.model.document.selection;

			// Listen at the default priority, so after the soft break is inserted.
			this.listenTo( shiftEnterCommand, 'execute', () => {
				if ( this._trackedLetterRange && selection.focus!.parent == this._trackedLetterRange.start.parent ) {
					this._onWordEnd( false );
				}
			} );
		}
	}

	/**
	 * @inheritDoc
	 */
	public override destroy(): void {
		this._stopTracking();

		super.destroy();
	}

	/**
	 * Starts tracking the letter typed at the start of a line, so that it can be capitalized when the word is finished.
	 *
	 * Does nothing, and keeps tracking the previous letter, if the letter was not typed in the current change or if text follows it.
	 */
	private _startTracking( letterRange: ModelRange ): void {
		const letterEnd = letterRange.end;

		if ( !this._isTyped( letterRange ) ) {
			return;
		}

		// Typing at the start of the existing text, for example `a` + `pple`, does not start a new word.
		if ( letterEnd.textNode || ( letterEnd.nodeAfter && !letterEnd.nodeAfter.is( 'element', 'softBreak' ) ) ) {
			return;
		}

		this._stopTracking();
		this._trackedLetterRange = ModelLiveRange.fromRange( letterRange );
	}

	/**
	 * Checks whether the text in the given range was typed in the current change. A Backspace or Delete that leaves a single letter
	 * is a typing change too, but it does not insert the letter.
	 */
	private _isTyped( range: ModelRange ): boolean {
		const model = this.editor.model;

		return model.document.differ.getChanges().some( change => {
			if ( change.type != 'insert' ) {
				return false;
			}

			if ( change.name == '$text' ) {
				const insertedRange = model.createRange( change.position, change.position.getShiftedBy( change.length ) );

				return insertedRange.containsRange( range, true );
			}

			// The block was created by this change, for example, when typing over a selection of whole blocks.
			// The parent may be a root, for example, an inline root, which has no position before it.
			return change.position.nodeAfter == range.start.parent;
		} );
	}

	/**
	 * Handles the end of the word of the tracked letter: capitalizes the letter if it should be capitalized and stops tracking it.
	 * During a composition, it only marks the word end as pending, and the composition end handles the word.
	 *
	 * @param isAfterSpace Whether the word was ended by a space typed in the current change.
	 */
	private _onWordEnd( isAfterSpace: boolean ): void {
		const editor = this.editor;
		const model = editor.model;
		const trackedRange = this._trackedLetterRange!;

		// Changing the model during a composition breaks it, for example, on Android, the next keystroke overwrites the letter.
		if ( editor.editing.view.document.isComposing ) {
			this._isWordEndPending = true;

			return;
		}

		this._trackedLetterRange = null;
		this._isWordEndPending = false;

		// Let the changes that other features queued for the same keystroke run first. For example, autoformat turns `[x] `
		// into a to-do list item, which removes the letter.
		model.enqueueChange( () => {
			// The capitalization gets its own batch, so it is a separate undo step.
			model.enqueueChange( writer => {
				const letterRange = trackedRange.toRange();

				trackedRange.detach();

				const capital = this._getCapital( letterRange );

				if ( !capital ) {
					return;
				}

				const letter = getLetterNode( letterRange )!;
				const markersEndingAtLetter = Array.from( model.markers.getMarkersIntersectingRange( letterRange ) )
					.filter( marker => marker.getRange().containsRange( letterRange, true ) && marker.getEnd().isEqual( letterRange.end ) );

				// Insert the capital after the letter and then remove the letter, so that the caret and the markers
				// that start at the letter stay before the capital.
				model.insertContent( writer.createText( capital, letter.getAttributes() ), letterRange.end );

				// A marker that ends at the letter, for example, an insertion suggestion of only the letter, must include the capital.
				// Otherwise, it would shrink to the content before the letter, or collapse when the letter is removed.
				for ( const marker of markersEndingAtLetter ) {
					writer.updateMarker( marker, {
						range: writer.createRange( marker.getStart(), letterRange.end.getShiftedBy( capital.length ) )
					} );
				}

				model.deleteContent( writer.createSelection( letterRange ) );

				if ( isAfterSpace ) {
					model.enqueueChange( () => {
						editor.plugins.get( Delete ).requestUndoOnBackspace();
					} );
				}
			} );
		} );
	}

	/**
	 * Returns the uppercase form of the tracked letter, or `null` if the letter should not be capitalized.
	 */
	private _getCapital( letterRange: ModelRange ): string | null {
		const editor = this.editor;
		const model = editor.model;
		const parent = letterRange.start.parent as ModelElement;
		const letter = getLetterNode( letterRange );

		if ( !this.isEnabled || letterRange.isCollapsed || letterRange.root == model.document.graveyard || !letter?.is( '$text' ) ) {
			return null;
		}

		const textBefore = getLastTextLine( model.createRange( model.createPositionAt( parent, 0 ), letterRange.start ), model );

		if ( !isLineStart( textBefore.range.start, this._config ) || !OPENING_PUNCTUATION_REGEXP.test( textBefore.text ) ) {
			return null;
		}

		if ( !model.canEditAt( letterRange ) ) {
			return null;
		}

		const word = getWordAt( letterRange.start, model );
		const letterText = word.slice( 0, letterRange.end.offset - letterRange.start.offset );
		const capital = toUpperCase( letterText, getLanguage( letter ) || editor.locale.contentLanguage );

		// Some letters have no single uppercase form, for example, `ß` becomes `SS`.
		if ( capital == letterText || [ ...capital ].length != 1 ) {
			return null;
		}

		// The fixed exceptions come first, so a configured callback is called only for a word that would be capitalized otherwise.
		if ( this._exceptions.some( isException => isException( { block: parent, textNode: letter, word } ) ) ) {
			return null;
		}

		return capital;
	}

	/**
	 * Stops tracking the letter.
	 */
	private _stopTracking(): void {
		if ( this._trackedLetterRange ) {
			this._trackedLetterRange.detach();
			this._trackedLetterRange = null;
		}

		this._isWordEndPending = false;
	}
}

/**
 * Checks whether the text that starts at the given position starts a line: it is at the start of the block, or
 * right after a soft break when the {@link module:typing/typingconfig~AutoCapitalizationConfig#afterSoftBreak} option is on.
 */
function isLineStart( position: ModelPosition, config: Required<AutoCapitalizationConfig> ): boolean {
	if ( position.isAtStart ) {
		return true;
	}

	return config.afterSoftBreak && !!position.nodeBefore?.is( 'element', 'softBreak' );
}

/**
 * Returns the callbacks of the given exceptions: first the named ones, then the custom ones, so that a custom callback is called
 * only for a word that the named exceptions do not exclude. Logs a warning for an unknown exception name.
 */
function getExceptionCallbacks(
	exceptions: Array<AutoCapitalizationExceptionName | AutoCapitalizationExceptionCallback>,
	schema: ModelSchema
): Array<AutoCapitalizationExceptionCallback> {
	const names = exceptions.filter( exception => typeof exception != 'function' );
	const callbacks = exceptions.filter( exception => typeof exception == 'function' );

	return [ ...names.flatMap( exception => {
		if ( !Object.hasOwn( NAMED_EXCEPTIONS, exception ) ) {
			/**
			 * The name in the {@link module:typing/typingconfig~AutoCapitalizationConfig#exceptions
			 * `typing.autoCapitalization.exceptions`} configuration is not a built-in exception, so the feature ignores it.
			 *
			 * @error auto-capitalization-unknown-exception
			 * @param {string} name The unknown name.
			 */
			logWarning( 'auto-capitalization-unknown-exception', { name: exception } );

			return [];
		}

		return [ NAMED_EXCEPTIONS[ exception ]( schema ) ];
	} ), ...callbacks ];
}

/**
 * Checks whether the given block is in a cell of a content table. A nested editable field of an object inside the cell,
 * for example, an image caption, does not count as the cell content. In nested tables, the nearest table decides.
 */
function isInContentTableCell( block: ModelElement, schema: ModelSchema ): boolean {
	const ancestors = block.getAncestors( { includeSelf: true, parentFirst: true } ) as Array<ModelElement>;
	const cellIndex = ancestors.findIndex( ancestor => ancestor.is( 'element', 'tableCell' ) );

	if ( cellIndex < 0 || ancestors.slice( 0, cellIndex ).some( ancestor => schema.isObject( ancestor ) ) ) {
		return false;
	}

	return ancestors[ cellIndex ].findAncestor( 'table' )?.getAttribute( 'tableType' ) != 'layout';
}

/**
 * Returns the uppercase form of the given text in the given language. A language tag that is not valid, for example, `en_US`,
 * falls back to the default uppercase rules.
 */
function toUpperCase( text: string, language: string ): string {
	try {
		// The Greek rules are for text in all capitals and drop the accent, while a capital at a sentence start keeps it.
		if ( new Intl.Locale( language ).language == 'el' ) {
			return text.toUpperCase();
		}

		return text.toLocaleUpperCase( language );
	} catch {
		return text.toUpperCase();
	}
}

/**
 * Returns the language code of the given letter set by the text part language feature, or `null` if the letter has no language.
 * The `language` attribute holds the language code and the text direction, for example, `tr:ltr`.
 */
function getLanguage( letter: ModelNode ): string | null {
	const language = letter.getAttribute( 'language' );

	return typeof language == 'string' ? language.split( ':' )[ 0 ] : null;
}

/**
 * Returns the node that contains the letter in the given range.
 */
function getLetterNode( letterRange: ModelRange ): ModelNode | null {
	return letterRange.start.textNode || letterRange.start.nodeAfter;
}

/**
 * Returns the word that starts at the given position: the text up to the first whitespace or inline element.
 */
function getWordAt( position: ModelPosition, model: Model ): string {
	const rangeToEnd = model.createRange( position, model.createPositionAt( position.parent, 'end' ) );
	let text = '';

	for ( const item of rangeToEnd.getItems() ) {
		if ( !item.is( '$textProxy' ) ) {
			break;
		}

		text += item.data;
	}

	return /^\S*/u.exec( text )![ 0 ];
}

/**
 * The named groups of the first word regular expression.
 */
type FirstWordMatch = {
	punctuation: string;
	letter: string;
	rest: string;
	whitespace: string;
};
