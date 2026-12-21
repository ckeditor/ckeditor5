/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module list/listproperties/liststartcommand
 */

import { Command } from '@ckeditor/ckeditor5-core';
import { first } from '@ckeditor/ckeditor5-utils';
import {
	expandListBlocksToCompleteList,
	getListItems,
	isListItemBlock,
	isNumberedListType
} from '../list/utils/model.js';
import { getListsContinuedOnlyThrough, getSkippedLevelListHeads } from './utils/skippedlevellists.js';

/**
 * The list start index command. It changes the `listStart` attribute of the selected list items,
 * letting the user to choose the starting point of an ordered list.
 * It is used by the {@link module:list/listproperties~ListProperties list properties feature}.
 */
export class ListStartCommand extends Command {
	/**
	 * @inheritDoc
	 */
	declare public value: number | null;

	/**
	 * @inheritDoc
	 */
	public override refresh(): void {
		const value = this._getValue();

		this.value = value;
		this.isEnabled = value != null;
	}

	/**
	 * Executes the command.
	 *
	 * @fires execute
	 * @param options Execute options.
	 * @param options.startIndex The list start index.
	 */
	public override execute( { startIndex = 1 }: { startIndex?: number } = {} ): void {
		const model = this.editor.model;
		const document = model.document;

		const blocks = expandListBlocksToCompleteList( Array.from( document.selection.getSelectedBlocks() )
			.filter( block =>
				isListItemBlock( block ) &&
				isNumberedListType( block.getAttribute( 'listType' ) )
			)
		);

		model.change( writer => {
			for ( const block of blocks ) {
				const skippedLevelListHeads = getSkippedLevelListHeads( block );
				const outerListHeads = getListsContinuedOnlyThrough( block );

				writer.setAttribute( 'listStart', startIndex >= 0 ? startIndex : 1, block );

				// An explicit start index breaks the link with the previous list (it starts a new numbering sequence).
				if ( block.getAttribute( 'listContinue' ) ) {
					writer.setAttribute( 'listContinue', false, block );
				}

				// It also breaks the links of the nested lists in the hidden first item of the list (skip-level lists),
				// as these links make the whole list continue the numbering.
				for ( const skippedLevelListHead of skippedLevelListHeads ) {
					if ( !skippedLevelListHead.getAttribute( 'listContinue' ) ) {
						continue;
					}

					for ( const nestedBlock of getListItems( skippedLevelListHead ) ) {
						writer.setAttribute( 'listContinue', false, nestedBlock );
						writer.setAttribute( 'listStart', 1, nestedBlock );
					}
				}

				// The lists that continue the numbering only because of this list in their hidden first item start
				// a new numbering sequence too. The command restarts them itself, and not the post-fixer, as only the command
				// knows which lists get the start index on purpose, also when it equals the calculated one.
				for ( const outerListHead of outerListHeads ) {
					for ( const outerBlock of getListItems( outerListHead ) ) {
						writer.setAttribute( 'listStart', 1, outerBlock );
					}
				}
			}
		} );
	}

	/**
	 * Checks the command's {@link #value}.
	 *
	 * @returns The current value.
	 */
	private _getValue() {
		const model = this.editor.model;
		const document = model.document;

		const block = first( document.selection.getSelectedBlocks() );

		if (
			block &&
			isListItemBlock( block ) &&
			isNumberedListType( block.getAttribute( 'listType' ) )
		) {
			return block.getAttribute( 'listStart' ) as number;
		}

		return null;
	}
}
