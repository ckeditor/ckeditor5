/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module list/listproperties/utils/previouslist
 */

import type { ModelElement, ModelNode } from '@ckeditor/ckeditor5-engine';
import {
	isListItemBlock,
	isNumberedListType,
	type ListElement
} from '../../list/utils/model.js';
import type { ListType } from '../../list/listediting.js';

/**
 * Returns a block of the numbered list whose numbering the given list can continue, or `null` if there is no such list.
 *
 * It is the closest preceding list of the same type at the same indentation level in the same parent element.
 * Content between both lists is skipped (other blocks, lists of other types, and nested lists). A nested list continues
 * only a list nested in the same parent list item, so the search stops at a block of another list item at a lower indentation
 * level, or at a block that is not a list item.
 *
 * A nested list that has no parent list item (it follows a block that is not a list item, which is allowed by
 * {@link module:list/listconfig~ListConfig#enableSkipLevelLists skip-level lists}) continues the numbering as if the content
 * before it was not there: it continues the last list at the same indentation level in the last item of the previous list.
 * If that item has no such list (the previous list ends at a lower indentation level), there is no list to continue, and
 * the list starts a new nested list in that item instead (see `getPreviousLowerLevelListBlock()`).
 *
 * @internal
 * @param listHead The first block of the list.
 */
export function getPreviousListBlock( listHead: ListElement ): ListElement | null {
	const previousList = findPreviousList( listHead );

	return previousList && !previousList.isLowerLevel ? previousList.block : null;
}

/**
 * Returns the block of the previous list after which a nested list without a parent list item (see `getPreviousListBlock()`)
 * starts a new nested list in the last item of the previous list. It applies if the previous list (of the same type) ends
 * at a lower indentation level than the given list. Returns `null` in other cases.
 *
 * Such a list continues the previous list as if there was no content between them, for example, with "2.1." after "2."
 * in a multi-level list. Usually, the returned block is the last block at the lower indentation level. If that item has
 * a hidden item at the level of the given list (its nested list skips this level, which is allowed by skip-level lists),
 * the returned block is the last block nested in that hidden item, so the hidden item is counted too, for example,
 * "1.2." after "1." and "1.1.1.".
 *
 * @internal
 * @param listHead The first block of the list.
 */
export function getPreviousLowerLevelListBlock( listHead: ListElement ): ListElement | null {
	const previousList = findPreviousList( listHead );

	return previousList && previousList.isLowerLevel ? previousList.block : null;
}

/**
 * Returns the last block of the numbered list that a block outside lists can continue (by becoming its first item),
 * or `null` if there is no such list.
 *
 * It is the closest preceding numbered list at the first indentation level in the same parent element. Content between
 * them is skipped (other blocks, lists of other types, and nested lists).
 *
 * @internal
 * @param block A block that is not a list item.
 * @param listType The type of the list to find. By default, it is a list of any numbered type.
 */
export function getPreviousNumberedListBlock( block: ModelElement, listType?: ListType ): ListElement | null {
	for ( let node = block.previousSibling; node; node = node.previousSibling ) {
		if ( !isFirstLevelListBlock( node ) ) {
			continue;
		}

		const nodeListType = node.getAttribute( 'listType' );

		if ( listType ? nodeListType == listType : isNumberedListType( nodeListType ) ) {
			return node;
		}
	}

	return null;
}

/**
 * Returns the types of the numbered lists that a block outside lists can continue (see `getPreviousNumberedListBlock()`).
 *
 * @internal
 * @param block A block that is not a list item.
 */
export function getPreviousNumberedListTypes( block: ModelElement ): Array<ListType> {
	const listTypes = new Set<ListType>();

	for ( let node = block.previousSibling; node; node = node.previousSibling ) {
		if ( isFirstLevelListBlock( node ) && isNumberedListType( node.getAttribute( 'listType' ) ) ) {
			listTypes.add( node.getAttribute( 'listType' ) );
		}
	}

	return Array.from( listTypes );
}

/**
 * Checks whether the given node is a block that stands for a list at the first indentation level: a block at that level,
 * or the first block of a list that has only a hidden item at that level (skip-level lists). Such a block holds
 * the attributes of the view list of the hidden item. If the list has a block at the first indentation level, that block
 * stands for the list.
 */
function isFirstLevelListBlock( node: ModelNode | null ): node is ListElement {
	if ( !isListItemBlock( node ) ) {
		return false;
	}

	if ( node.getAttribute( 'listIndent' ) == 0 ) {
		return true;
	}

	if ( isListItemBlock( node.previousSibling ) ) {
		return false;
	}

	for ( let nextNode = node.nextSibling; isListItemBlock( nextNode ); nextNode = nextNode.nextSibling ) {
		if ( nextNode.getAttribute( 'listIndent' ) == 0 ) {
			return false;
		}
	}

	return true;
}

/**
 * The previous list that a list continues (see `findPreviousList()`).
 *
 * @internal
 */
export interface PreviousList {

	/**
	 * A block of the previous list.
	 */
	block: ListElement;

	/**
	 * Whether the list starts a new nested list in the last item of the previous list.
	 */
	isLowerLevel: boolean;

	/**
	 * The number of hidden items at the level of the list in the last item of the previous list (`0` or `1`),
	 * or `1` for a previous list that has only a hidden item.
	 */
	skippedLevelItems: number;

	/**
	 * The hidden item of a previous list that has only a hidden item.
	 */
	skippedLevelList?: SkippedLevelList;
}

/**
 * The hidden item of a list that has only a hidden item (see `findPreviousList()`).
 *
 * @internal
 */
export interface SkippedLevelList {

	/**
	 * The first block nested in the hidden item.
	 */
	head: ListElement;

	/**
	 * The indentation level of the hidden item.
	 */
	listIndent: number;
}

/**
 * Finds the previous list that the given list continues (see `getPreviousListBlock()` and `getPreviousLowerLevelListBlock()`).
 * For a list that starts a new nested list in the last item of the previous list, it also returns the number of hidden items
 * at the level of the given list in that item (`0` or `1`).
 *
 * The previous list at the same indentation level can also have only a hidden item (skip-level lists): its only blocks are
 * nested deeper and follow other content. Then the returned block is the last block nested in that hidden item and the number
 * of hidden items is `1`.
 *
 * @internal
 */
export function findPreviousList( listHead: ListElement ): PreviousList | null {
	return findPreviousListBefore( {
		node: listHead.previousSibling,
		listIndent: listHead.getAttribute( 'listIndent' ),
		listType: listHead.getAttribute( 'listType' ),
		parentListItemId: getParentListItemId( listHead )
	} );
}

/**
 * Finds the previous list (see `findPreviousList()`) of a list at the given indentation level that starts after the given node.
 *
 * @param options.node The node right before the list.
 * @param options.listIndent The indentation level of the list.
 * @param options.listType The type of the list.
 * @param options.parentListItemId The ID of the list item that the list is nested in, or `null`.
 *
 * @internal
 */
export function findPreviousListBefore( { node: lastNode, listIndent, listType, parentListItemId }: {
	node: ModelNode | null;
	listIndent: number;
	listType: ListType;
	parentListItemId: string | null;
} ): PreviousList | null {
	const hasParentListItem = parentListItemId !== null;

	// The last block of the same type nested deeper than the list in the last item of the previous list, and whether a list
	// of another type at the level of the list comes after it. These are used only for a list without a parent list item.
	let lastDeeperBlock: ListElement | null = null;
	let hasOtherListAtLevel = false;

	// The first block nested deeper than the list after the last visited block outside lists, and whether the blocks
	// before the given list were checked already (the blocks right before it belong to its own hidden first item).
	let firstDeeperBlock: ListElement | null = null;
	let isOwnSkippedLevelItem = true;

	for ( let node = lastNode; ; node = node.previousSibling ) {
		if ( !isListItemBlock( node ) ) {
			// A block outside the list ends the parent list item of a nested list.
			if ( node && hasParentListItem ) {
				return null;
			}

			// The blocks between this block and the next block outside lists are a list that has only a hidden item at the level
			// of the given list.
			const isSkippedLevelList = !isOwnSkippedLevelItem && !!lastDeeperBlock && !hasOtherListAtLevel &&
				firstDeeperBlock!.getAttribute( 'listType' ) == listType;

			if ( isSkippedLevelList ) {
				return {
					block: lastDeeperBlock!,
					isLowerLevel: false,
					skippedLevelItems: 1,
					skippedLevelList: { head: firstDeeperBlock!, listIndent }
				};
			}

			if ( !node ) {
				return null;
			}

			// The blocks after it do not belong to the last item of the previous list (for example, they belong to the hidden
			// first item of the given list).
			lastDeeperBlock = null;
			firstDeeperBlock = null;
			hasOtherListAtLevel = false;
			isOwnSkippedLevelItem = false;

			continue;
		}

		const nodeIndent = node.getAttribute( 'listIndent' );
		const nodeListType = node.getAttribute( 'listType' );

		// A block of another list item at a lower indentation level ends the parent list item of a nested list.
		// A nested list without a parent list item would be nested in that list item if there was no content between them,
		// so it continues a list of the same type by starting a new nested list in it.
		if ( nodeIndent < listIndent && node.getAttribute( 'listItemId' ) != parentListItemId ) {
			if ( hasParentListItem || nodeListType != listType ) {
				return null;
			}

			// The nested list of that item skips the level of the list, so the item has a hidden item at this level.
			const nestedBlock = node.nextSibling;
			const hasSkippedLevelItem = !hasOtherListAtLevel && !!lastDeeperBlock && isListItemBlock( nestedBlock ) &&
				nestedBlock.getAttribute( 'listIndent' ) > listIndent && nestedBlock.getAttribute( 'listType' ) == listType;

			return hasSkippedLevelItem ?
				{ block: lastDeeperBlock!, isLowerLevel: true, skippedLevelItems: 1 } :
				{ block: node, isLowerLevel: true, skippedLevelItems: 0 };
		}

		if ( nodeIndent == listIndent ) {
			if ( nodeListType == listType ) {
				return !hasParentListItem || getParentListItemId( node ) == parentListItemId ?
					{ block: node, isLowerLevel: false, skippedLevelItems: 0 } :
					null;
			}

			hasOtherListAtLevel = true;
		} else if ( nodeIndent > listIndent ) {
			firstDeeperBlock = node;

			if ( nodeListType == listType && !lastDeeperBlock && !hasOtherListAtLevel ) {
				lastDeeperBlock = node;
			}
		}
	}
}

/**
 * Returns the ID of the list item that the given list block is nested in, or `null` for a block that is not nested.
 */
function getParentListItemId( listBlock: ListElement ): string | null {
	const listIndent = listBlock.getAttribute( 'listIndent' );

	if ( listIndent == 0 ) {
		return null;
	}

	for ( let node = listBlock.previousSibling; isListItemBlock( node ); node = node.previousSibling ) {
		if ( node.getAttribute( 'listIndent' ) < listIndent ) {
			return node.getAttribute( 'listItemId' );
		}
	}

	return null;
}
