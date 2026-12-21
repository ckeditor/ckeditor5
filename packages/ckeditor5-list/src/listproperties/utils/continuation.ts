/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module list/listproperties/utils/continuation
 */

import type { DifferItem, DifferItemRemove, Model, ModelElement, ModelNode, ModelWriter } from '@ckeditor/ckeditor5-engine';
import {
	getListItems,
	isListItemBlock,
	type ListElement
} from '../../list/utils/model.js';
import {
	findPreviousList,
	findPreviousListBefore,
	type PreviousList,
	type SkippedLevelList
} from './previouslist.js';
import {
	getShallowestBlock,
	hasSkippedLevelItem,
	isContinuedList
} from './skippedlevellists.js';

/**
 * Returns the start index that the given list should have to continue the numbering of the previous list,
 * or `null` if the list cannot continue the numbering of any list.
 *
 * A list can continue the numbering of the previous list (see `getPreviousListBlock()`) going in the same direction:
 * a reversed list continues the numbering of a reversed list (counting down), and a list in the ascending order
 * continues the numbering of a list in the ascending order.
 *
 * @internal
 * @param listHead The first block of the list.
 * @param options.reversed Whether the list is reversed. By default, it is read from the list.
 */
export function getContinuedListStart(
	listHead: ListElement,
	{ reversed = !!listHead.getAttribute( 'listReversed' ) }: { reversed?: boolean } = {}
): number | null {
	const previousList = findPreviousList( listHead );

	return previousList && getStartAfterList( {
		previousList,
		reversed,
		itemsCount: () => countListItems( getListItems( listHead ) ),
		// The hidden item that holds the nested list of a list starting with a nested item (skip-level lists)
		// takes the start index, so the first visible item continues the numbering.
		skippedLevelItems: hasSkippedLevelItem( listHead ) ? 1 : 0
	} );
}

/**
 * Returns the start index of a list that continues the numbering of the given previous list (see `getContinuedListStart()`),
 * or `null` if the lists go in different directions.
 *
 * @param options.previousList The previous list (see `findPreviousList()`).
 * @param options.reversed Whether the list is reversed.
 * @param options.itemsCount Returns the number of the visible items of the list.
 * @param options.skippedLevelItems The number of hidden items that the list starts with (`0` or `1`).
 */
function getStartAfterList( { previousList, reversed, itemsCount, skippedLevelItems }: {
	previousList: PreviousList;
	reversed: boolean;
	itemsCount: () => number;
	skippedLevelItems: number;
} ): number | null {
	// The list starts a new nested list in the last item of the previous list, as if the content between them was not there.
	// A hidden item at the level of the list in that item takes the first number. The hidden item of the list stands for it.
	if ( previousList.isLowerLevel ) {
		return reversed ?
			itemsCount() + skippedLevelItems :
			1 + previousList.skippedLevelItems - Math.min( previousList.skippedLevelItems, skippedLevelItems );
	}

	const { lastNumber, reversed: previousReversed } = previousList.skippedLevelList ?
		getSkippedLevelListNumbering( previousList.skippedLevelList ) :
		getListNumbering( previousList.block );

	if ( previousReversed != reversed ) {
		return null;
	}

	return reversed ? lastNumber - 1 + skippedLevelItems : lastNumber + 1 - skippedLevelItems;
}

/**
 * Returns the start index of the given list that continues the numbering of the previous list. If the list cannot continue
 * the numbering of any list, it starts a new numbering sequence: from `1`, or, for a reversed list, from the number of its items,
 * so it ends at `1`.
 *
 * @internal
 * @param listBlocks All blocks of the list, as returned by `getListItems()`.
 */
export function getContinuedListStartOrDefault( listBlocks: Array<ListElement> ): number {
	const listHead = listBlocks[ 0 ];
	const continuedStart = getContinuedListStart( listHead );

	if ( continuedStart !== null ) {
		return continuedStart;
	}

	if ( !listHead.getAttribute( 'listReversed' ) ) {
		return 1;
	}

	return countListItems( listBlocks ) + ( hasSkippedLevelItem( listHead ) ? 1 : 0 );
}

/**
 * Checks whether the given model changes may affect the numbering of lists: a change of a list attribute (including
 * the attributes that other features register for lists), or an inserted or removed element. Typing or formatting text
 * does not affect it.
 *
 * @internal
 * @param options.changes The changes from the model differ.
 * @param options.listAttributeNames The names of the list attributes (see `ListEditing#getListAttributeNames()`).
 */
export function mayAffectListNumbering( { changes, listAttributeNames }: {
	changes: Array<DifferItem>;
	listAttributeNames: Array<string>;
} ): boolean {
	return changes.some( change => change.type == 'attribute' ?
		listAttributeNames.includes( change.attributeKey ) :
		change.name != '$text'
	);
}

/**
 * Updates the `listStart` attribute of the numbered lists that continue the numbering of the previous list
 * (their `listContinue` attribute is `true`). See `getContinuedListStart()` for the rules. It also restarts the numbering
 * of the lists that continued it only through the nested list in their hidden first item and lost that link
 * (see `getListsUnlinkedFromHiddenItem()`).
 *
 * It runs only after the changes that may affect the numbering: a change of a list attribute (including the attributes
 * that other features register for lists), or an inserted or removed element.
 *
 * @internal
 * @param options.model The editor model.
 * @param options.writer The model writer.
 * @param options.listAttributeNames The names of the list attributes (see `ListEditing#getListAttributeNames()`).
 * @returns Whether the model was changed.
 */
export function fixContinuedListsStart( { model, writer, listAttributeNames }: {
	model: Model;
	writer: ModelWriter;
	listAttributeNames: Array<string>;
} ): boolean {
	const changes = model.document.differ.getChanges();

	if ( !mayAffectListNumbering( { changes, listAttributeNames } ) ) {
		return false;
	}

	const insertedBlocks = getInsertedElements( changes );
	let applied = false;

	for ( const listHead of getListsUnlinkedFromHiddenItem( { changes, insertedBlocks } ) ) {
		for ( const block of getListItems( listHead ) ) {
			// The start index loaded from the data can be a string (see below).
			if ( Number( block.getAttribute( 'listStart' ) ) !== 1 ) {
				writer.setAttribute( 'listStart', 1, block );
				applied = true;
			}
		}
	}

	for ( const root of model.document.getRoots() ) {
		applied = fixContinuedListsStartIn( { parent: root, model, writer, insertedBlocks } ) || applied;
	}

	return applied;
}

/**
 * Updates the `listStart` attribute of the continued lists among the children of the given element (and their descendants).
 *
 * The lists are processed in the document order, so a list that continues a continued list uses its updated start index.
 *
 * @returns Whether the model was changed.
 */
function fixContinuedListsStartIn( { parent, model, writer, insertedBlocks }: {
	parent: ModelElement;
	model: Model;
	writer: ModelWriter;
	insertedBlocks: Set<ModelElement>;
} ): boolean {
	const visitedBlocks = new Set<ModelElement>();
	let applied = false;

	for ( const node of parent.getChildren() ) {
		/* v8 ignore next -- Only elements that cannot contain text are visited, so there are no text nodes. */
		if ( !node.is( 'element' ) ) {
			continue;
		}

		// Lists can be nested in other elements, for example in table cells or block quotes.
		// Skip elements that contain text (paragraphs, headings), as they cannot contain lists.
		if ( !model.schema.checkChild( node, '$text' ) ) {
			applied = fixContinuedListsStartIn( { parent: node, model, writer, insertedBlocks } ) || applied;
		}

		if ( !isListItemBlock( node ) || visitedBlocks.has( node ) ) {
			continue;
		}

		if ( !isContinuedList( node ) ) {
			continue;
		}

		// A list that starts with a hidden item that holds a continued nested list (skip-level lists) continues
		// the numbering too, without its own `listContinue` attribute.
		const isContinuedByNestedList = !node.getAttribute( 'listContinue' );
		const listBlocks = getListItems( node );
		const joinsContinuedList = ( block: ListElement ) => !block.getAttribute( 'listContinue' ) &&
			( !block.hasAttribute( 'listContinue' ) || insertedBlocks.has( block ) );

		listBlocks.forEach( block => visitedBlocks.add( block ) );

		// A continued list merged into a list that does not continue the numbering (for example, after the content between
		// them was removed) becomes a part of that list. Its first item decides about the properties of the whole list.
		if ( !isContinuedByNestedList && !listBlocks[ 0 ].getAttribute( 'listContinue' ) && !joinsContinuedList( listBlocks[ 0 ] ) ) {
			continue;
		}

		const start = getContinuedListStartOrDefault( listBlocks );

		for ( const block of listBlocks ) {
			// A block that has just joined the list becomes a part of the continued list, so the list stays linked.
			// Such a block either does not have the attribute yet (for example, a paragraph before the list turned
			// into a list item), or it comes from another list (for example, a list item moved before the list).
			if ( !isContinuedByNestedList && joinsContinuedList( block ) ) {
				writer.setAttribute( 'listContinue', true, block );
				applied = true;
			}

			// The start index loaded from the data can be a string. The writer treats equal values of different types as
			// the same value and does not change the attribute, so compare them as numbers to avoid an endless post-fixer loop.
			if ( Number( block.getAttribute( 'listStart' ) ) !== start ) {
				writer.setAttribute( 'listStart', start, block );
				applied = true;
			}
		}
	}

	return applied;
}

/**
 * Returns the lists that continued the numbering through the nested list in their hidden first item (skip-level lists),
 * and stopped doing so in the given changes, because that nested list was removed (for example, merged into the paragraph
 * before it), lost its link with the list item (for example, became a paragraph or another type of list, took over
 * the attributes of the item after it, or joined a list without a link when an item was indented or outdented before it),
 * or stopped being in a hidden item (the content before it became a list item, or a list item was inserted before it).
 * It also returns the rest of such a list when the list is split, so that it does not start with the hidden item anymore
 * (one of its items stopped being a list item, or other content was inserted between its items). Such a list has
 * the calculated start index and no link of its own, so it starts a new numbering sequence, as after turning off the link
 * of the nested list. So does the nested list when it takes over the attributes of the first item of such a list, including
 * its calculated start index. A link turned off by a command is handled by the command (see `ListContinueCommand`).
 *
 * @param options.changes The changes of the document.
 * @param options.insertedBlocks The elements inserted by the changes (see `getInsertedElements()`).
 */
function getListsUnlinkedFromHiddenItem( { changes, insertedBlocks }: {
	changes: Array<DifferItem>;
	insertedBlocks: Set<ModelElement>;
} ): Set<ListElement> {
	// The attributes that the blocks had before the changes. A block that stops being a list item loses them.
	const oldAttributes = new Map<ModelElement, Map<string, unknown>>();
	// The blocks that became other list items (for example, a block that took over the attributes of the item merged into it),
	// or became list items.
	const blocksWithNewItemId = new Set<ModelElement>();
	// The blocks whose link was turned off or removed, and whether it was removed (the block is no longer a numbered list item).
	const blocksWithRemovedLink = new Map<ModelElement, boolean>();
	// The blocks that were not list items before the changes (for example, a paragraph that became a list item).
	const blocksTurnedIntoListItems = new Set<ModelElement>();
	// The blocks that stopped being list items (for example, a list item turned into a paragraph).
	const blocksTurnedIntoOtherBlocks = new Set<ModelElement>();
	// The places where a list could be split: the blocks that stopped being list items, and the blocks inserted between them.
	const splitPoints: Array<SplitPoint> = [];
	const unlinkedBlocks: Array<UnlinkedBlock> = [];
	const listHeads = new Set<ListElement>();

	// Adds the list of the given block to the restarted lists, unless it should keep its start index.
	const addListHead = ( listBlock: ModelElement ) => {
		const listHead = getListHead( listBlock );

		// A list that still continues the numbering (with its own link, or through the rest of the nested list)
		// is updated like other continued lists. Restarting it would make the post-fixers change it back and forth.
		// A block that joined a list started by an inserted block is a part of that list, and it has its start index.
		if ( !insertedBlocks.has( listHead ) && !isContinuedList( listHead ) ) {
			listHeads.add( listHead );
		}
	};

	for ( const [ index, change ] of changes.entries() ) {
		if ( change.type == 'remove' && change.attributes.get( 'listContinue' ) === true ) {
			const { nodeBefore, nodeAfter } = change.position;
			const isRemovedAtSamePosition = ( otherChange: DifferItem ) => (
				otherChange.type == 'remove' && otherChange.position.isEqual( change.position )
			);

			// The blocks removed together with this one have the same position, in the order they had in the document.
			const removedBlocksBefore = changes.slice( 0, index ).filter( isRemovedAtSamePosition )
				.map( otherChange => ( otherChange as DifferItemRemove ).attributes );
			const removedBlocksAfter = changes.slice( index + 1 ).filter( isRemovedAtSamePosition )
				.map( otherChange => ( otherChange as DifferItemRemove ).attributes );

			unlinkedBlocks.push( {
				block: null,
				nodeBefore,
				nodeAfter,
				removedBlocksBefore,
				removedBlocksAfter,
				getAttribute: key => change.attributes.get( key )
			} );
		}

		if ( change.type != 'attribute' ) {
			continue;
		}

		const blocks = Array.from( change.range.getItems( { shallow: true } ) ) as Array<ModelElement>;

		if ( change.attributeKey == 'listItemId' ) {
			blocks.forEach( block => blocksWithNewItemId.add( block ) );
		}

		if ( change.attributeKey == 'listItemId' && change.attributeOldValue == null && change.attributeNewValue != null ) {
			blocks.forEach( block => blocksTurnedIntoListItems.add( block ) );
		}

		if ( change.attributeKey == 'listItemId' && change.attributeOldValue != null && change.attributeNewValue == null ) {
			blocks.forEach( block => blocksTurnedIntoOtherBlocks.add( block ) );
		}

		if ( [ 'listIndent', 'listType' ].includes( change.attributeKey ) ) {
			for ( const block of blocks ) {
				const blockAttributes = oldAttributes.get( block ) || new Map();

				blockAttributes.set( change.attributeKey, change.attributeOldValue );
				oldAttributes.set( block, blockAttributes );
			}
		}

		if ( change.attributeKey == 'listContinue' && change.attributeOldValue === true && change.attributeNewValue !== true ) {
			blocks.forEach( block => blocksWithRemovedLink.set( block, change.attributeNewValue == null ) );
		}
	}

	// A link removed together with the list item (for example, when the nested list became a paragraph or a bulleted list),
	// with a change of the list type or indentation (for example, to a numbered list of another type, or when the nested list
	// was indented together with the item before it), by a block that took over the attributes of another item (for example,
	// the item merged into it), or because the block joined a list without a link (for example, an item was indented
	// or outdented before it), is a structural change. A link turned off in a list that stays (`false`) is not: the commands
	// restart the lists that continued the numbering through it themselves, as only they know which lists get a start index
	// on purpose, also when it equals the calculated one. For the post-fixer, an unchanged start index and a start index set
	// back to the same value look the same, for example, after redo or for other users in real-time collaboration.
	for ( const [ block, isRemoved ] of blocksWithRemovedLink ) {
		if (
			isRemoved ||
			blocksWithNewItemId.has( block ) ||
			oldAttributes.has( block ) ||
			!blocksWithRemovedLink.has( getListHead( block ) )
		) {
			unlinkedBlocks.push( createUnlinkedBlock( { block, oldAttributes, changes } ) );
		}
	}

	// A continued nested list stops being in a hidden item when a list item appears before it, after the content that
	// the hidden item followed. Then the nested list belongs to that list item. Of the blocks inserted one after another,
	// only the last one is checked, so that inserting a long list (for example, with `setData()`) does not check
	// the same blocks again for each inserted block.
	const newListBlocks = [ ...blocksTurnedIntoListItems, ...insertedBlocks ].filter( block => (
		isListItemBlock( block ) && !insertedBlocks.has( block.nextSibling as ModelElement )
	) );

	for ( const newListBlock of newListBlocks ) {
		for (
			let node = newListBlock.nextSibling;
			isListItemBlock( node ) && node.getAttribute( 'listIndent' ) > 0;
			node = node.nextSibling
		) {
			if ( node.getAttribute( 'listContinue' ) === true ) {
				unlinkedBlocks.push( createUnlinkedBlock( { block: node, oldAttributes, changes } ) );
			}
		}
	}

	for ( const { block, nodeBefore, nodeAfter, removedBlocksBefore, removedBlocksAfter, getAttribute } of unlinkedBlocks ) {
		const listType = getAttribute( 'listType' );
		let listIndent = getAttribute( 'listIndent' ) as number;

		// The unlinked list was nested in a visible item of the list before it, not in a hidden item.
		if ( !wasInHiddenItem( { removedBlocksBefore, nodeBefore, listIndent, insertedBlocks, blocksTurnedIntoListItems } ) ) {
			continue;
		}

		// Each next block at a lower indentation level starts a list whose hidden first item held the unlinked list
		// (or the list whose hidden first item held it). Like in `isContinuedList()`, it continued the numbering through
		// the unlinked list only if all these lists have the same type. The blocks that were removed together with
		// the unlinked list come first, as they followed it in the document.
		for ( const { node, attributes } of getBlocksAfter( { removedBlocksAfter, nodeAfter } ) ) {
			if ( listIndent == 0 ) {
				break;
			}

			// A block inserted in the same changes was not after the unlinked list before, so it did not continue
			// the numbering through it (for example, a list loaded with `setData()` in place of the previous content).
			if ( node && insertedBlocks.has( node ) ) {
				continue;
			}

			if ( !attributes.has( 'listItemId' ) ) {
				break;
			}

			const blockIndent = attributes.get( 'listIndent' ) as number;

			if ( blockIndent >= listIndent ) {
				continue;
			}

			if ( attributes.get( 'listType' ) != listType ) {
				break;
			}

			// When the first block of such a list was removed too, the next block at its indentation level (if any)
			// starts the rest of that list. The unlinked block can take over the attributes of the removed block,
			// including its calculated start index (for example, when that block was merged into it).
			if ( !node ) {
				if ( block && attributes.get( 'listItemId' ) === block.getAttribute( 'listItemId' ) ) {
					addListHead( block );
				}

				listIndent = blockIndent + 1;

				continue;
			}

			// The block has the `listItemId` attribute, so it is a list item. Its list can start with a block before it,
			// for example, with the unlinked block that took over the attributes of the first item merged into it.
			addListHead( node );

			listIndent = blockIndent;
		}
	}

	// A list item that stopped being a list item can split its list, and so can a block inserted between list items
	// (also in place of a removed list item). Removing list items alone joins the lists around them. Of the blocks inserted
	// one after another, only the last one is checked (see above).
	for ( const block of blocksTurnedIntoOtherBlocks ) {
		splitPoints.push( { nodeBefore: block, nodeAfter: block.nextSibling } );
	}

	for ( const block of insertedBlocks ) {
		if ( !isListItemBlock( block ) && !insertedBlocks.has( block.nextSibling as ModelElement ) ) {
			splitPoints.push( { nodeBefore: block, nodeAfter: block.nextSibling } );
		}
	}

	// A list that continued the numbering through the nested list in its hidden first item is split when one of its items
	// stops being a list item (for example, after pressing Backspace at the start of its first item), or when other content
	// replaces it or is inserted between its items. The rest of the list starts a new list, which does not start with
	// that hidden item. It has the calculated start index and no link of its own, so it starts a new numbering sequence.
	for ( const splitPoint of splitPoints ) {
		const getBlocks = ( direction: 'forward' | 'backward' ) => getBlocksAtSplitPoint( {
			...splitPoint, direction, oldAttributes, insertedBlocks
		} );
		let minIndent = Infinity;

		// Each next block at a lower indentation level can start the rest of a split list. The blocks after the first block
		// at the first indentation level are not in the split lists.
		for ( const { block, listIndent, listType } of getBlocks( 'forward' ) ) {
			if ( listIndent === undefined || minIndent == 0 ) {
				break;
			}

			if ( listIndent >= minIndent ) {
				continue;
			}

			minIndent = listIndent;

			// A block from another list (for example, a nested item outdented together with the item before it) decides
			// about the start index of the list that it starts now.
			if (
				block && getListHead( block ) === block &&
				wasContinuedByNestedList( getBlocks( 'backward' ), { listIndent, listType } )
			) {
				addListHead( block );
			}
		}
	}

	return listHeads;
}

/**
 * Checks whether a list block at the given indentation level after a split point belonged to a list that continued
 * the numbering through the nested list in its hidden first item before the changes. The given blocks precede the split
 * point, from the closest one, with the attributes they had before the changes.
 *
 * @param blocksBefore The blocks before the split point (see `getBlocksAtSplitPoint()`).
 * @param options.listIndent The indentation level of the list block.
 * @param options.listType The type of the list block.
 */
function wasContinuedByNestedList( blocksBefore: Iterable<SplitPointBlock>, { listIndent, listType }: {
	listIndent: number;
	listType: unknown;
} ): boolean {
	let shallowestBlock: SplitPointBlock | null = null;

	for ( const blockBefore of blocksBefore ) {
		// The list started after other content, so it started with the hidden item if there are blocks nested in it.
		if ( blockBefore.listIndent === undefined ) {
			break;
		}

		// The list was nested in a visible item.
		if ( blockBefore.listIndent < listIndent ) {
			return false;
		}

		if ( blockBefore.listIndent > listIndent ) {
			if ( !shallowestBlock || blockBefore.listIndent <= shallowestBlock.listIndent! ) {
				shallowestBlock = blockBefore;
			}

			continue;
		}

		if ( blockBefore.listType != listType ) {
			return false;
		}

		// An item of the same list that is still in the document. The rest of that list keeps continuing the numbering.
		if ( blockBefore.block ) {
			return isContinuedList( getListHead( blockBefore.block ) );
		}

		// An item of the same list that stopped being a list item. Only the blocks before the first item of the list
		// are nested in its hidden item.
		shallowestBlock = null;
	}

	// The first block at the lowest indentation level in the hidden item starts the nested list.
	return !!shallowestBlock?.block && shallowestBlock.listType == listType && isContinuedList( shallowestBlock.block );
}

/**
 * Yields the blocks on one side of a split point (see `getListsUnlinkedFromHiddenItem()`), from the closest one, with
 * the list attributes they had before the changes. The blocks inserted in the same changes are skipped, as they were not
 * there before. A block that stopped being a list item has its old attributes, but it is not a list block anymore
 * (`block` is `null`).
 */
function* getBlocksAtSplitPoint( { nodeBefore, nodeAfter, direction, oldAttributes, insertedBlocks }: SplitPoint & {
	direction: 'forward' | 'backward';
	oldAttributes: Map<ModelElement, Map<string, unknown>>;
	insertedBlocks: Set<ModelElement>;
} ): Generator<SplitPointBlock> {
	const isForward = direction == 'forward';

	for (
		let node = isForward ? nodeAfter : nodeBefore;
		node;
		node = isForward ? node.nextSibling : node.previousSibling
	) {
		if ( insertedBlocks.has( node as ModelElement ) ) {
			continue;
		}

		const blockAttributes = oldAttributes.get( node as ModelElement );
		const getAttribute = ( key: string ) => blockAttributes?.has( key ) ? blockAttributes.get( key ) : node!.getAttribute( key );

		yield {
			block: isListItemBlock( node ) ? node : null,
			listIndent: getAttribute( 'listIndent' ) as number | undefined,
			listType: getAttribute( 'listType' )
		};
	}
}

/**
 * Yields the blocks that follow a block that stopped continuing the numbering (see `getListsUnlinkedFromHiddenItem()`):
 * first the blocks removed right after it (with the attributes they had), then the blocks in the document.
 */
function* getBlocksAfter( { removedBlocksAfter, nodeAfter }: {
	removedBlocksAfter: Array<Map<string, unknown>>;
	nodeAfter: ModelNode | null;
} ): Generator<{ node: ModelElement | null; attributes: Map<string, unknown> }> {
	for ( const attributes of removedBlocksAfter ) {
		yield { node: null, attributes };
	}

	for ( let node = nodeAfter; node; node = node.nextSibling ) {
		yield { node: node as ModelElement, attributes: new Map( node.getAttributes() ) };
	}
}

/**
 * Checks whether a block that stopped continuing the numbering (see `getListsUnlinkedFromHiddenItem()`) was in a hidden item
 * before the changes: the closest block before it at a lower indentation level was not a list item. It checks the blocks
 * removed right before it first (with the attributes they had), then the blocks in the document, skipping the blocks
 * inserted in the same changes.
 */
function wasInHiddenItem( { removedBlocksBefore, nodeBefore, listIndent, insertedBlocks, blocksTurnedIntoListItems }: {
	removedBlocksBefore: Array<Map<string, unknown>>;
	nodeBefore: ModelNode | null;
	listIndent: number;
	insertedBlocks: Set<ModelElement>;
	blocksTurnedIntoListItems: Set<ModelElement>;
} ): boolean {
	for ( const { node, attributes } of getBlocksBefore( { removedBlocksBefore, nodeBefore } ) ) {
		if ( node && insertedBlocks.has( node ) ) {
			continue;
		}

		if ( node && blocksTurnedIntoListItems.has( node ) || !attributes.has( 'listItemId' ) ) {
			break;
		}

		if ( ( attributes.get( 'listIndent' ) as number ) < listIndent ) {
			return false;
		}
	}

	return true;
}

/**
 * Yields the blocks that precede a block that stopped continuing the numbering (see `getListsUnlinkedFromHiddenItem()`),
 * from the closest one: first the blocks removed right before it (with the attributes they had), then the blocks
 * in the document.
 */
function* getBlocksBefore( { removedBlocksBefore, nodeBefore }: {
	removedBlocksBefore: Array<Map<string, unknown>>;
	nodeBefore: ModelNode | null;
} ): Generator<{ node: ModelElement | null; attributes: Map<string, unknown> }> {
	for ( const attributes of removedBlocksBefore.toReversed() ) {
		yield { node: null, attributes };
	}

	for ( let node = nodeBefore; node; node = node.previousSibling ) {
		yield { node: node as ModelElement, attributes: new Map( node.getAttributes() ) };
	}
}

/**
 * Creates the description of a block in the document that stopped continuing the numbering
 * (see `getListsUnlinkedFromHiddenItem()`).
 */
function createUnlinkedBlock( { block, oldAttributes, changes }: {
	block: ModelElement;
	oldAttributes: Map<ModelElement, Map<string, unknown>>;
	changes: Array<DifferItem>;
} ): UnlinkedBlock {
	// The blocks removed right after the block (for example, the item merged into it), in the order they had in the document.
	const removedBlocksAfter = changes
		.filter( change => change.type == 'remove' && change.position.nodeBefore === block )
		.map( change => ( change as DifferItemRemove ).attributes );

	return {
		block,
		nodeBefore: block.previousSibling,
		nodeAfter: block.nextSibling,
		removedBlocksBefore: [],
		removedBlocksAfter,
		getAttribute: key => {
			const blockAttributes = oldAttributes.get( block );

			return blockAttributes?.has( key ) ? blockAttributes.get( key ) : block.getAttribute( key );
		}
	};
}

/**
 * A place where a list could be split (see `getListsUnlinkedFromHiddenItem()`).
 */
interface SplitPoint {

	/**
	 * The node before the split point.
	 */
	nodeBefore: ModelNode | null;

	/**
	 * The node after the split point.
	 */
	nodeAfter: ModelNode | null;
}

/**
 * A block next to a split point, with the list attributes it had before the changes (see `getBlocksAtSplitPoint()`).
 */
interface SplitPointBlock {

	/**
	 * The block, if it is a list item in the document, or `null`.
	 */
	block: ListElement | null;

	/**
	 * The indentation level of the block, or `undefined` if it was not a list item.
	 */
	listIndent: number | undefined;

	/**
	 * The type of the list of the block.
	 */
	listType: unknown;
}

/**
 * A block that stopped continuing the numbering (see `getListsUnlinkedFromHiddenItem()`).
 */
interface UnlinkedBlock {

	/**
	 * The block, or `null` for a removed block.
	 */
	block: ModelElement | null;

	/**
	 * The node before the block (or before the place of the removed block).
	 */
	nodeBefore: ModelNode | null;

	/**
	 * The node after the block (or after the place of the removed block).
	 */
	nodeAfter: ModelNode | null;

	/**
	 * The attributes of the blocks removed right before the block, in the order they had in the document.
	 */
	removedBlocksBefore: Array<Map<string, unknown>>;

	/**
	 * The attributes of the blocks removed right after the block, in the order they had in the document.
	 */
	removedBlocksAfter: Array<Map<string, unknown>>;

	/**
	 * Returns the value of the given attribute that the block had before the changes.
	 */
	getAttribute: ( key: string ) => unknown;
}

/**
 * Returns the elements inserted (or moved) by the given changes.
 */
function getInsertedElements( changes: Array<DifferItem> ): Set<ModelElement> {
	const insertedElements = new Set<ModelElement>();

	for ( const change of changes ) {
		if ( change.type != 'insert' || change.name == '$text' ) {
			continue;
		}

		let node = change.position.nodeAfter;

		for ( let i = 0; i < change.length && node; i++, node = node.nextSibling ) {
			insertedElements.add( node as ModelElement );
		}
	}

	return insertedElements;
}

/**
 * Returns the first block of the list that the given block belongs to.
 *
 * @internal
 */
export function getListHead( listBlock: ModelElement ): ListElement {
	return getListItems( listBlock )[ 0 ];
}

/**
 * Returns the number of the last item of the list that the given block belongs to, and whether the list is reversed.
 */
function getListNumbering( listBlock: ListElement ): { lastNumber: number; reversed: boolean } {
	const listBlocks = getListItems( listBlock );
	const listHead = listBlocks[ 0 ];

	// A list that starts with a nested item (skip-level lists) has a hidden item that holds the nested list.
	// The browser numbers it like other items.
	const itemsCount = countListItems( listBlocks ) + ( hasSkippedLevelItem( listHead ) ? 1 : 0 );
	const reversed = !!listHead.getAttribute( 'listReversed' );
	const start = parseListStart( listHead.getAttribute( 'listStart' ) );

	// The `start` attribute of a reversed list is omitted for the default start index, so the browser numbers it
	// from the number of its items. The `start` attribute of a continued list is always set.
	const firstNumber = reversed && start == 1 && !isContinuedList( listHead ) ? itemsCount : start;
	const lastNumber = reversed ? firstNumber - itemsCount + 1 : firstNumber + itemsCount - 1;

	return { lastNumber, reversed };
}

/**
 * Returns the number of the only item of a list that has only a hidden item (skip-level lists), and whether the list is reversed.
 * The view list of the hidden item takes the direction of the first block nested in it. The start index of that block belongs
 * to its own level, so the hidden item takes the first number, as it does without the content before it. If that block continues
 * the numbering, the hidden item stands for the last item at its level before it, as the hidden item of other lists does
 * (see `isContinuedList()`).
 *
 * @param options.head The first block nested in the hidden item.
 * @param options.listIndent The indentation level of the hidden item.
 */
function getSkippedLevelListNumbering( { head, listIndent }: SkippedLevelList ): { lastNumber: number; reversed: boolean } {
	const listType = head.getAttribute( 'listType' );
	const reversed = !!head.getAttribute( 'listReversed' );
	const nestedListHead = getShallowestBlock( {
		firstBlock: head,
		isInHiddenItem: node => node.getAttribute( 'listIndent' ) > listIndent
	} );
	const isContinued = nestedListHead.getAttribute( 'listType' ) == listType && isContinuedList( nestedListHead );
	const previousList = isContinued ? findPreviousListBefore( {
		node: head.previousSibling,
		listIndent,
		listType,
		parentListItemId: null
	} ) : null;
	const continuedNumber = previousList && getStartAfterList( { previousList, reversed, itemsCount: () => 0, skippedLevelItems: 1 } );

	return {
		lastNumber: continuedNumber ?? 1,
		reversed
	};
}

/**
 * Returns the start index of a list the same way as browsers read the `start` attribute: the integer at the beginning
 * of the value, or `1` if there is none. The upcast conversion can store the start index as a string.
 *
 * @internal
 * @param value The value of the `listStart` attribute.
 */
export function parseListStart( value: unknown ): number {
	const start = typeof value == 'number' ? Math.trunc( value ) : parseInt( String( value ), 10 );

	return Number.isNaN( start ) ? 1 : start;
}

/**
 * Returns the number of list items (not blocks) in the given list blocks.
 */
function countListItems( listBlocks: Array<ListElement> ): number {
	return new Set( listBlocks.map( block => block.getAttribute( 'listItemId' ) ) ).size;
}
