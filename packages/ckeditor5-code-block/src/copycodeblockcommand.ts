/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module code-block/copycodeblockcommand
 */

import { Command, type Editor } from '@ckeditor/ckeditor5-core';
import { first } from '@ckeditor/ckeditor5-utils';
import type { ModelElement } from '@ckeditor/ckeditor5-engine';

/**
 * The copy code block command. It copies the plain text of the code block with the selection to the clipboard.
 *
 * It is registered by the {@link module:code-block/codeblockediting~CodeBlockEditing code block editing feature}
 * as `'copyCodeBlock'`. Use it, for example, for a toolbar button or a keystroke that copies the current code block:
 *
 * ```ts
 * editor.execute( 'copyCodeBlock' );
 * ```
 *
 * The command is enabled when the selection starts in a code block. It does not change the content, so it stays
 * enabled in the read-only mode. It has no value.
 *
 * The command copies the code block with
 * {@link module:code-block/codeblockediting~CodeBlockEditing#copyCodeBlock `CodeBlockEditing#copyCodeBlock()`},
 * which the copy buttons in code blocks use, too.
 */
export class CopyCodeBlockCommand extends Command {
	/**
	 * @inheritDoc
	 */
	constructor( editor: Editor ) {
		super( editor );

		this.affectsData = false;
	}

	/**
	 * @inheritDoc
	 */
	public override refresh(): void {
		this.isEnabled = !!this._getSelectedCodeBlock();
	}

	/**
	 * Executes the command. Copies the plain text of the code block with the selection to the clipboard.
	 *
	 * @returns The result of {@link module:code-block/codeblockediting~CodeBlockEditing#copyCodeBlock
	 * `CodeBlockEditing#copyCodeBlock()`}: a promise resolved when the text has been written to the clipboard,
	 * and rejected when writing failed. `undefined` when nothing was copied: the command is disabled, or a
	 * {@link module:code-block/codeblockediting~CodeBlockEditing#event:copyCodeBlock `copyCodeBlock`} event listener
	 * stopped the event without setting `evt.return`.
	 */
	public override execute(): Promise<void> | undefined {
		return this.editor.plugins.get( 'CodeBlockEditing' ).copyCodeBlock( this._getSelectedCodeBlock()! );
	}

	/**
	 * Returns the code block in which the selection starts, if any.
	 */
	private _getSelectedCodeBlock(): ModelElement | null {
		const { selection } = this.editor.model.document;
		const firstBlock = first( selection.getSelectedBlocks() );

		return firstBlock && firstBlock.is( 'element', 'codeBlock' ) ? firstBlock : null;
	}
}
