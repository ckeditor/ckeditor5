/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module show-blocks/showblockscommand
 */

import { Command, type Editor } from '@ckeditor/ckeditor5-core';
import type { ViewDowncastWriter, ViewRootEditableElement } from '@ckeditor/ckeditor5-engine';

const CLASS_NAME = 'ck-show-blocks';

const SHOW_BLOCKS_LABELS = /* #__PURE__ */ ( () => [
	[ 'address', 'ADDRESS' ],
	[ 'aside', 'ASIDE' ],
	[ 'blockquote', 'BLOCKQUOTE' ],
	[ 'details', 'DETAILS' ],
	[ 'div', 'DIV' ],
	[ 'footer', 'FOOTER' ],
	[ 'h1', 'H1' ],
	[ 'h2', 'H2' ],
	[ 'h3', 'H3' ],
	[ 'h4', 'H4' ],
	[ 'h5', 'H5' ],
	[ 'h6', 'H6' ],
	[ 'header', 'HEADER' ],
	[ 'main', 'MAIN' ],
	[ 'nav', 'NAV' ],
	[ 'pre', 'PRE' ],
	[ 'ol', 'OL' ],
	[ 'ul', 'UL' ],
	[ 'p', 'P' ],
	[ 'section', 'SECTION' ],
	[ 'figcaption', 'FIGCAPTION' ]
] )();

/**
 * The width of a single label character. The glyphs are scaled to fit (`lengthAdjust='spacingAndGlyphs'`), so the text
 * always matches its background, regardless of the font the browser picks from the font stack.
 */
const LABEL_CHARACTER_WIDTH = 5.4;

/**
 * The show blocks command.
 *
 * Displays the HTML element names for content blocks.
 */
export class ShowBlocksCommand extends Command {
	/**
	 * Flag indicating whether the command is active, i.e. content blocks are displayed.
	 */
	declare public value: boolean;

	/**
	 * @inheritDoc
	 */
	constructor( editor: Editor ) {
		super( editor );

		// It does not affect data so should be enabled in read-only mode.
		this.affectsData = false;

		this.value = false;
	}

	/**
	 * @inheritDoc
	 */
	public override refresh(): void {
		const view = this.editor.editing.view;

		// The command is enabled only if at least one root accepts block-level content.
		this.isEnabled = Array.from( view.document.roots ).some( root => isBlockRoot( this.editor, root ) );
	}

	/**
	 * Toggles the visibility of content blocks.
	 * Only roots that accept block-level content are affected.
	 */
	public override execute(): void {
		const view = this.editor.editing.view;

		view.change( writer => {
			// Multiroot support.
			for ( const root of view.document.roots ) {
				if ( !isBlockRoot( this.editor, root ) ) {
					continue;
				}

				if ( !root.hasClass( CLASS_NAME ) ) {
					setBlockLabelStyles( writer, root );
					writer.addClass( CLASS_NAME, root );
					this.value = true;
				} else {
					writer.removeClass( CLASS_NAME, root );
					this.value = false;
				}
			}
		} );
	}
}

/**
 * Checks whether the given view root corresponds to a model root that accepts block-level content.
 * Inline roots (e.g. roots restricted to `$inlineObject` content) are excluded.
 */
function isBlockRoot( editor: Editor, root: ViewRootEditableElement ): boolean {
	const modelRoot = editor.model.document.getRoot( root.rootName )!;

	return editor.model.schema.checkChild( modelRoot, '$block' );
}

/**
 * Sets the CSS variables with the block labels as background images on the root element.
 */
function setBlockLabelStyles( writer: ViewDowncastWriter, root: ViewRootEditableElement ): void {
	if ( root.getStyle( '--ck-show-blocks-label-address' ) ) {
		return;
	}

	for ( const [ key, label ] of SHOW_BLOCKS_LABELS ) {
		// The image is as wide as the label, so it works for both directions.
		// The CSS aligns it to the left or to the right edge of the block.
		writer.setStyle( `--ck-show-blocks-label-${ key }`, getLabelUrl( label ), root );
	}
}

/**
 * Generates a data URL with an SVG image containing the label text on a rectangular background.
 */
function getLabelUrl( label: string ): string {
	// A whole-pixel width keeps the background edges sharp.
	const textWidth = Math.ceil( label.length * LABEL_CHARACTER_WIDTH );

	const svg =
		`<svg width="${ textWidth + 6 }" height="12" xmlns="http://www.w3.org/2000/svg">` +
			'<rect width="100%" height="100%" fill="%23EAEAEA"/>' +
			'<text ' +
				'x="3" ' +
				'y="7" ' +
				`textLength="${ textWidth }" ` +
				'lengthAdjust="spacingAndGlyphs" ' +
				'dominant-baseline="middle" ' +
				'fill="black" ' +
				'font-size="9px" ' +
				'font-family="' +
					'Consolas, %27Lucida Console%27, %27Lucida Sans Typewriter%27, %27DejaVu Sans Mono%27, ' +
					'%27Bitstream Vera Sans Mono%27, %27Liberation Mono%27, Monaco, %27Courier New%27, Courier, monospace' +
				'"' +
			`>${ label }</text>` +
		'</svg>';

	return `url('data:image/svg+xml;utf8,${ svg }')`;
}
