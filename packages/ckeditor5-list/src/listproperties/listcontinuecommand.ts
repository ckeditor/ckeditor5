/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module list/listproperties/listcontinuecommand
 */

import { Command, type Editor } from '@ckeditor/ckeditor5-core';
import { first } from '@ckeditor/ckeditor5-utils';
import type { ModelElement } from '@ckeditor/ckeditor5-engine';
import {
	ListItemUid,
	getListItems,
	isListItemBlock,
	isNumberedListType,
	type ListElement
} from '../list/utils/model.js';
import type { ListType } from '../list/listediting.js';
import {
	getContinuedListStart,
	getListHead
} from './utils/continuation.js';
import {
	getPreviousListBlock,
	getPreviousNumberedListBlock,
	getPreviousNumberedListTypes
} from './utils/previouslist.js';
import {
	getListsContinuedOnlyThrough,
	getSkippedLevelListHeads,
	isContinuedList
} from './utils/skippedlevellists.js';

/**
 * The list continue command. It changes the `listContinue` attribute of the selected numbered lists, letting the user
 * choose whether a list continues the numbering of the previous numbered list or starts a new numbering sequence.
 *
 * The previous list is the closest preceding list of the same type at the same indentation level. Other content between
 * both lists, like paragraphs, tables, or images, is skipped. A nested list continues only a list nested in the same
 * parent list item. A reversed list continues the numbering of a reversed list (counting down).
 *
 * In a nested list that cannot continue another list, the command changes the list it is nested in, so in a nested item
 * of a continued list, the command shows and changes the link of the whole list.
 *
 * In a block that is not a list item, the command continues the closest preceding numbered list: the selected blocks
 * become the items of a new list of the same type that continues its numbering.
 *
 * It is used by the {@link module:list/listproperties~ListProperties list properties feature}
 * when {@link module:list/listconfig~ListPropertiesConfig#continueNumbering} is enabled.
 */
export class ListContinueCommand extends Command {
	/**
	 * @inheritDoc
	 */
	declare public value: boolean | null;

	/**
	 * The types of the numbered lists that the selected block can continue when it is not a list item
	 * (it becomes the first item of a list that continues one of them, see the `listType` option of {@link #execute}).
	 * It is `null` if the selected block is a list item or cannot become one.
	 *
	 * @observable
	 * @readonly
	 */
	declare public continuableListTypes: Array<ListType> | null;

	/**
	 * Whether the selected list cannot continue the previous list only because they are numbered in the opposite order
	 * (one of them is reversed). The UI uses it to explain why the command is disabled.
	 *
	 * @observable
	 * @readonly
	 * @internal
	 */
	declare public isPreviousListInOppositeOrder: boolean;

	/**
	 * Whether the list of the selected block itself continues the previous list, so setting its start index starts a new
	 * numbering sequence (see `ListStartCommand`). Unlike {@link #value}, it is `false` in a nested list of a continued list,
	 * because the command shows the link of the parent list there. The UI uses it to explain the start index field.
	 *
	 * @observable
	 * @readonly
	 * @internal
	 */
	declare public isSelectedListContinued: boolean;

	/**
	 * @inheritDoc
	 */
	constructor( editor: Editor ) {
		super( editor );

		this.set( 'continuableListTypes', null );
		this.set( 'isPreviousListInOppositeOrder', false );
		this.set( 'isSelectedListContinued', false );
	}

	/**
	 * @inheritDoc
	 */
	public override refresh(): void {
		const block = first( this.editor.model.document.selection.getSelectedBlocks() );

		if ( isListItemBlock( block ) && isNumberedListType( block.getAttribute( 'listType' ) ) ) {
			const listHead = getTargetListHead( block );
			const canContinue = getContinuedListStart( listHead ) !== null;

			this.continuableListTypes = null;

			// A previous list that the list cannot continue goes in the other direction (see `getContinuedListStart()`).
			this.isPreviousListInOppositeOrder = !canContinue && !!getPreviousListBlock( listHead );

			// A list linked with the previous list continues its numbering only if there is a list to continue. Otherwise
			// (for example, after the previous list was removed, or when it counts in the other direction), the list starts
			// its own numbering, so its start index can be set. The link stays in the model and works again when there is
			// a list to continue (for example, after undo).
			this.value = isContinuedList( listHead ) && canContinue;
			this.isSelectedListContinued = this.value && listHead === getListHead( block );

			// The switch is useful only if there is a list to continue. Without it, the list already starts its own numbering,
			// and setting its start index removes the stored link (see `ListStartCommand`).
			this.isEnabled = canContinue;
		} else {
			// A block outside lists can become an item of a list that continues the previous list.
			const canBecomeListItem = !!block && !isListItemBlock( block ) && this._canBecomeListItem( block );

			this.value = null;
			this.isPreviousListInOppositeOrder = false;
			this.isSelectedListContinued = false;
			this.continuableListTypes = canBecomeListItem ? getPreviousNumberedListTypes( block ) : null;
			this.isEnabled = !!this.continuableListTypes && this.continuableListTypes.length > 0;
		}
	}

	/**
	 * Executes the command.
	 *
	 * When the numbering is not continued anymore, the list starts a new numbering sequence from `1`.
	 * The start index of a continued list is calculated automatically. The lists that have no list to continue
	 * are not changed.
	 *
	 * @fires execute
	 * @param options Execute options.
	 * @param options.continued Whether the list should continue the numbering of the previous list.
	 * @param options.listType The type of the list to continue when the selected blocks are not list items. By default,
	 * it is the closest preceding numbered list of any type.
	 */
	public override execute( { continued = true, listType }: { continued?: boolean; listType?: ListType } = {} ): void {
		const { model } = this.editor;
		const selectedBlocks = Array.from( model.document.selection.getSelectedBlocks() );
		const firstBlock = selectedBlocks[ 0 ];

		if ( !isListItemBlock( firstBlock ) ) {
			if ( continued ) {
				this._continueListInBlocks( { blocks: selectedBlocks, listType } );
			}

			return;
		}

		const listHeads = new Set( selectedBlocks
			.filter( block => isListItemBlock( block ) && isNumberedListType( block.getAttribute( 'listType' ) ) )
			.map( block => getTargetListHead( block as ListElement ) )
		);

		model.change( writer => {
			for ( const listHead of listHeads ) {
				// A list that has no list to continue keeps its own numbering, and so does a list that does not continue
				// the numbering when the numbering should not be continued.
				if ( continued ? getContinuedListStart( listHead ) === null : !isContinuedList( listHead ) ) {
					continue;
				}

				const changedBlocks = getListItems( listHead );

				if ( !continued ) {
					// A list that continues the numbering because of the nested lists in its hidden first item stops continuing it
					// only when those nested lists stop too. A nested list that does not continue the numbering keeps its start index.
					for ( const skippedLevelListHead of getSkippedLevelListHeads( listHead ) ) {
						if ( skippedLevelListHead.getAttribute( 'listContinue' ) ) {
							changedBlocks.push( ...getListItems( skippedLevelListHead ) );
						}
					}

					// The lists that continue the numbering only because of these links stop too: the lists with this list
					// in their hidden first item, and the lists between this list and its continued nested lists.
					// The command restarts them itself, like `ListStartCommand`, which needs to keep the start index set on purpose.
					// The post-fixer restarts them only after the structural changes (see `fixContinuedListsStart()`).
					for ( const outerListHead of getListsContinuedOnlyThrough( listHead ) ) {
						changedBlocks.push( ...getListItems( outerListHead ) );
					}
				}

				for ( const block of changedBlocks ) {
					if ( !!block.getAttribute( 'listContinue' ) != continued ) {
						writer.setAttribute( 'listContinue', continued, block );
					}

					// The start index of a continued list is calculated by the post-fixer. A list that stops continuing
					// the previous list starts a new numbering sequence. It applies also to the lists that have continued
					// the numbering because of the nested list in their hidden first item.
					if ( !continued ) {
						writer.setAttribute( 'listStart', 1, block );
					}
				}
			}
		} );
	}

	/**
	 * Turns the given blocks (those that are not list items) into the items of lists that continue the numbering
	 * of the closest preceding numbered list of each block. Such a list gets the attributes of the list it continues
	 * that have the `copyOnListContinue` {@link module:engine/model/schema~ModelAttributeProperties attribute property},
	 * for example, its type and style.
	 *
	 * @param options.blocks The blocks to turn into list items.
	 * @param options.listType The type of the list to continue. By default, it is a numbered list of any type.
	 */
	private _continueListInBlocks( { blocks, listType }: { blocks: Array<ModelElement>; listType?: ListType } ): void {
		const { model } = this.editor;

		model.change( writer => {
			for ( const block of blocks ) {
				// The blocks before are already list items, so the next selected block joins their list.
				const previousListBlock = !isListItemBlock( block ) && this._canBecomeListItem( block ) &&
					getPreviousNumberedListBlock( block, listType );

				if ( !previousListBlock ) {
					continue;
				}

				// The start index is calculated by the post-fixer.
				writer.setAttributes( {
					...model.schema.getAttributesWithProperty( previousListBlock, 'copyOnListContinue', true ),
					listIndent: 0,
					listItemId: ListItemUid.next(),
					listContinue: true
				}, block );
			}
		} );
	}

	/**
	 * Checks whether the given block can become a list item.
	 */
	private _canBecomeListItem( block: ModelElement ): boolean {
		return this.editor.model.schema.checkAttribute( block, 'listItemId' );
	}
}

/**
 * Returns the first block of the list that the command changes for the given list block. It is the list of the block,
 * or, if that list is nested and cannot continue another list, the numbered list it is nested in (and so on).
 * This way, in a nested item of a continued list, the command shows and changes the link of the whole list.
 */
function getTargetListHead( listBlock: ListElement ): ListElement {
	let listHead = getListHead( listBlock );

	while ( getContinuedListStart( listHead ) === null ) {
		const parentBlock = getParentListBlock( listHead );

		if ( !parentBlock || !isNumberedListType( parentBlock.getAttribute( 'listType' ) ) ) {
			break;
		}

		listHead = getListHead( parentBlock );
	}

	return listHead;
}

/**
 * Returns the block of the list item that the given nested list is nested in, or `null` if the list is not nested
 * in a list item.
 */
function getParentListBlock( listHead: ListElement ): ListElement | null {
	const listIndent = listHead.getAttribute( 'listIndent' );

	for ( let node = listHead.previousSibling; isListItemBlock( node ); node = node.previousSibling ) {
		if ( node.getAttribute( 'listIndent' ) < listIndent ) {
			return node;
		}
	}

	return null;
}
