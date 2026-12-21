/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module list/listproperties/utils/skippedlevellists
 */

import {
	isListItemBlock,
	type ListElement
} from '../../list/utils/model.js';
import type { ListType } from '../../list/listediting.js';

/**
 * Checks whether the given list continues the numbering of the previous list. It is a list with the `listContinue` attribute,
 * or a list that starts with a hidden item that holds a continued nested list (see `getSkippedLevelListHead()`). Such a hidden
 * item stands for the last item of the previous list, so the list continues the numbering after it, for example,
 * "3.2." and "4." after "3.1.".
 *
 * @internal
 * @param listHead The first block of the list.
 * @param options.getListType Returns the type of the given list block, if it should not be its current type (for example,
 * the types that the blocks had before a change).
 */
export function isContinuedList( listHead: ListElement, { getListType = getCurrentListType }: GetListTypeOptions = {} ): boolean {
	return !!listHead.getAttribute( 'listContinue' ) ||
		getSkippedLevelListHeads( listHead, { getListType } ).some( isExplicitlyContinued );
}

/**
 * Returns the first blocks of the nested lists in the hidden first items that the given list starts with (see
 * `getSkippedLevelListHead()`), from the shallowest one. With several skipped levels, a nested list in the hidden item
 * can start with a hidden item too.
 *
 * @internal
 * @param listHead The first block of the list.
 * @param options.getListType Returns the type of the given list block, if it should not be its current type.
 */
export function getSkippedLevelListHeads(
	listHead: ListElement,
	{ getListType = getCurrentListType }: GetListTypeOptions = {}
): Array<ListElement> {
	const listHeads: Array<ListElement> = [];

	for (
		let node = getSkippedLevelListHead( listHead, { getListType } );
		node;
		node = getSkippedLevelListHead( node, { getListType } )
	) {
		listHeads.push( node );
	}

	return listHeads;
}

/**
 * Returns the first block of the nested list in the hidden item that the given list starts with, if the list starts
 * with a nested item after other content (skip-level lists), and the nested list has the same type. Returns `null`
 * in other cases, also for a block that is not the first block of a list.
 *
 * @internal
 * @param listHead The first block of the list.
 * @param options.getListType Returns the type of the given list block, if it should not be its current type.
 */
export function getSkippedLevelListHead(
	listHead: ListElement,
	{ getListType = getCurrentListType }: GetListTypeOptions = {}
): ListElement | null {
	const firstBlock = getSkippedLevelItemBlock( listHead );

	// The hidden item starts after other content. Otherwise, it is nested in a list item (the parent of the list).
	if ( !firstBlock || isListItemBlock( firstBlock.previousSibling ) ) {
		return null;
	}

	const nestedListHead = getShallowestBlock( { firstBlock, isInHiddenItem: node => node !== listHead } );

	return getListType( nestedListHead ) == getListType( listHead ) ? nestedListHead : null;
}

/**
 * Returns the first block at the lowest indentation level among the blocks nested in a hidden item, starting from the given
 * block. It is the first block of the nested list in the hidden item. The blocks before it are nested in the hidden first
 * item of that list (several skipped levels).
 *
 * @param options.firstBlock The first block nested in the hidden item.
 * @param options.isInHiddenItem Checks whether the given block after the first block is nested in the hidden item too.
 *
 * @internal
 */
export function getShallowestBlock( { firstBlock, isInHiddenItem }: {
	firstBlock: ListElement;
	isInHiddenItem: ( node: ListElement ) => boolean;
} ): ListElement {
	let shallowestBlock = firstBlock;

	for ( let node = firstBlock.nextSibling; isListItemBlock( node ) && isInHiddenItem( node ); node = node.nextSibling ) {
		if ( node.getAttribute( 'listIndent' ) < shallowestBlock.getAttribute( 'listIndent' ) ) {
			shallowestBlock = node;
		}
	}

	return shallowestBlock;
}

/**
 * Checks whether the given list block has the `listContinue` attribute.
 */
function isExplicitlyContinued( listBlock: ListElement ): boolean {
	return !!listBlock.getAttribute( 'listContinue' );
}

/**
 * Returns the first blocks of the lists that continue the numbering only because the given list is the nested list
 * in their hidden first item (see `isContinuedList()`). These lists do not have their own `listContinue` attribute,
 * so they stop continuing the numbering together with the given list.
 *
 * @internal
 * @param nestedListHead The first block of the nested list.
 */
export function getListsContinuedByNestedList( nestedListHead: ListElement ): Array<ListElement> {
	const listHeads: Array<ListElement> = [];

	// Such lists follow the nested list, up to the first block at the first indentation level.
	for ( let node = nestedListHead.nextSibling; isListItemBlock( node ); node = node.nextSibling ) {
		const skippedLevelListHeads = getSkippedLevelListHeads( node );
		const index = skippedLevelListHeads.indexOf( nestedListHead );

		// The lists between them do not continue the numbering on their own either.
		const isContinuedByNestedList = index >= 0 && !skippedLevelListHeads.slice( 0, index ).some( isExplicitlyContinued );

		if ( !node.getAttribute( 'listContinue' ) && isContinuedByNestedList ) {
			listHeads.push( node );
		}

		if ( node.getAttribute( 'listIndent' ) == 0 ) {
			break;
		}
	}

	return listHeads;
}

/**
 * Returns the first blocks of the lists that continue the numbering only because of the links of the given list: its own
 * link and the links of the nested lists in its hidden first item (skip-level lists). These are the lists with the given
 * list in their hidden first item, and the nested lists between the given list and its continued nested lists. They
 * start a new numbering sequence when these links are turned off. The given list is not included.
 *
 * @internal
 * @param listHead The first block of the list.
 */
export function getListsContinuedOnlyThrough( listHead: ListElement ): Set<ListElement> {
	const listHeads = new Set<ListElement>();
	const linkedListHeads = [ listHead, ...getSkippedLevelListHeads( listHead ) ]
		.filter( linkedListHead => linkedListHead.getAttribute( 'listContinue' ) );

	for ( const linkedListHead of linkedListHeads ) {
		for ( const continuedListHead of getListsContinuedByNestedList( linkedListHead ) ) {
			if ( continuedListHead !== listHead ) {
				listHeads.add( continuedListHead );
			}
		}
	}

	return listHeads;
}

/**
 * Checks whether the given list starts with a nested item (skip-level lists), so it has a hidden item that holds
 * the nested list. Such an item takes a number like other items.
 *
 * @internal
 * @param listHead The first block of the list.
 */
export function hasSkippedLevelItem( listHead: ListElement ): boolean {
	return !!getSkippedLevelItemBlock( listHead );
}

/**
 * Returns the first block of the hidden item that the given list starts with (see `hasSkippedLevelItem()`), or `null` if
 * the list does not start with a hidden item. The hidden item holds the blocks nested deeper than the list right before it,
 * if they do not belong to another list item: they follow other content, or the list item that the list is nested in.
 * For example, a numbered list after a bulleted list item with a nested list does not start with a hidden item.
 */
function getSkippedLevelItemBlock( listHead: ListElement ): ListElement | null {
	const listIndent = listHead.getAttribute( 'listIndent' );
	let firstBlock: ListElement | null = null;
	let node = listHead.previousSibling;

	for ( ; isListItemBlock( node ) && node.getAttribute( 'listIndent' ) > listIndent; node = node.previousSibling ) {
		firstBlock = node;
	}

	if ( isListItemBlock( node ) && node.getAttribute( 'listIndent' ) >= listIndent ) {
		return null;
	}

	return firstBlock;
}

/**
 * The options of the functions that can check the lists with other types than their current types.
 */
interface GetListTypeOptions {
	getListType?: ( listBlock: ListElement ) => ListType;
}

/**
 * Returns the current type of the given list block.
 */
function getCurrentListType( listBlock: ListElement ): ListType {
	return listBlock.getAttribute( 'listType' );
}
