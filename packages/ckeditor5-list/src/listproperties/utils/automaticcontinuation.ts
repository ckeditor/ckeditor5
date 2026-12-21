/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module list/listproperties/utils/automaticcontinuation
 */

import type { ModelSchema } from '@ckeditor/ckeditor5-engine';
import {
	isListItemBlock,
	type ListElement
} from '../../list/utils/model.js';
import { findPreviousList } from './previouslist.js';
import { getContinuedListStart } from './continuation.js';

/**
 * Returns the attributes of the previous list that a new list does not set itself and should get to continue it
 * automatically (see `ListContinueCommand`), or `null` if the new list should start a new numbering sequence.
 *
 * A new list continues the previous list of the same type (see `getPreviousListBlock()`) if only objects (for example,
 * tables, images, or media) separate them, as if the list went on after them. The list attributes
 * that a continued list copies (see `ListContinueCommand`), for example the list style, must match, except for the attributes
 * that the new list does not set. An explicit start index (for example, typed as `5. ` with autoformat) must be
 * the next number of the previous list. Other content between both lists, like a paragraph or a heading, usually starts
 * a new part of the document, so the new list starts a new numbering sequence.
 *
 * @internal
 * @param options.listHead The first block of the new list.
 * @param options.schema The model schema.
 */
export function getAutomaticallyContinuedListAttributes( { listHead, schema }: {
	listHead: ListElement;
	schema: ModelSchema;
} ): Record<string, unknown> | null {
	const previousList = findPreviousList( listHead );
	const previousListBlock = previousList && !previousList.isLowerLevel ? previousList.block : null;
	const ownStart = listHead.getAttribute( 'listStart' );
	const attributes: Record<string, unknown> = {};
	let node = listHead.previousSibling;

	if ( !previousListBlock ) {
		return null;
	}

	// A previous list that has only a hidden item (skip-level lists) has the list attributes of the first block nested in it.
	// Its last block may belong to a deeper list.
	const attributesBlock = previousList!.skippedLevelList?.head || previousListBlock;

	// Without objects, the block right before the new list belongs to a list of another type, which the check below rejects.
	for ( ; node && !isListItemBlock( node ); node = node.previousSibling ) {
		if ( !schema.isObject( node ) ) {
			return null;
		}
	}

	// The objects must follow the previous list right away, so skip the nested items of its last item. The block of a list
	// that has only a hidden item (skip-level lists) is nested itself.
	while ( isListItemBlock( node ) && node !== previousListBlock && node.getAttribute( 'listIndent' ) > 0 ) {
		node = node.previousSibling;
	}

	if ( node !== previousListBlock ) {
		return null;
	}

	const copiedAttributes = schema.getAttributesWithProperty( attributesBlock, 'copyOnListContinue', true );

	for ( const [ attributeName, value ] of Object.entries( copiedAttributes ) ) {
		const ownValue = listHead.getAttribute( attributeName );

		if ( ownValue === undefined ) {
			attributes[ attributeName ] = value;
		} else if ( getComparedListAttributeValue( attributeName, ownValue ) !== getComparedListAttributeValue( attributeName, value ) ) {
			return null;
		}
	}

	// The new list counts in the order it gets from the previous list (see above), if it does not set its own.
	const reversed = !!( attributes.listReversed ?? listHead.getAttribute( 'listReversed' ) );
	const continuedStart = getContinuedListStart( listHead, { reversed } );

	if ( continuedStart === null || ( ownStart !== undefined && ownStart !== continuedStart ) ) {
		return null;
	}

	return attributes;
}

/**
 * Returns the value of a list attribute to compare with the value of another list. A numbered list with the default style
 * looks like a decimal list.
 */
function getComparedListAttributeValue( attributeName: string, value: unknown ): unknown {
	return attributeName == 'listStyle' && value == 'default' ? 'decimal' : value;
}
