/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Model, _setModelData } from '@ckeditor/ckeditor5-engine';

import {
	getContinuedListStart,
	getContinuedListStartOrDefault,
	getListHead,
	mayAffectListNumbering
} from '../../../src/listproperties/utils/continuation.js';
import {
	getPreviousListBlock,
	getPreviousLowerLevelListBlock
} from '../../../src/listproperties/utils/previouslist.js';
import { getListItems } from '../../../src/list/utils/model.js';

describe( 'ListProperties - utils - continuation', () => {
	let model, root;

	beforeEach( () => {
		model = new Model();
		root = model.document.createRoot();

		model.schema.register( 'paragraph', { inheritAllFrom: '$block' } );
		model.schema.extend( '$block', {
			allowAttributes: [ 'listType', 'listIndent', 'listItemId', 'listStart', 'listReversed', 'listContinue' ]
		} );
	} );

	describe( 'getContinuedListStart()', () => {
		it( 'should return null if there is no previous list', () => {
			setData( item( 'a', 0, 'numbered' ) );

			expect( getContinuedListStart( root.getChild( 0 ) ) ).toBeNull();
		} );

		it( 'should continue the previous list after its last item', () => {
			setData(
				item( 'a', 0, 'numbered', { start: 4 } ) +
				item( 'a', 0, 'numbered', { start: 4 } ) +
				item( 'b', 0, 'numbered', { start: 4 } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered' )
			);

			// 4. a (two blocks), 5. b, so the next list starts from 6.
			expect( getContinuedListStart( root.getChild( 4 ) ) ).toBe( 6 );
		} );

		it( 'should read the start index stored as a string', () => {
			setData(
				item( 'a', 0, 'numbered', { start: '3' } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBe( 4 );
		} );

		it( 'should count down after a reversed list with a start index', () => {
			setData(
				item( 'a', 0, 'numbered', { start: 5, reversed: true } ) +
				item( 'b', 0, 'numbered', { start: 5, reversed: true } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered', { reversed: true } )
			);

			// 5. a, 4. b, so the next list starts from 3.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 3 );
		} );

		it( 'should count down after a reversed list with the default start index (numbered from the number of items)', () => {
			setData(
				item( 'a', 0, 'numbered', { reversed: true } ) +
				item( 'b', 0, 'numbered', { reversed: true } ) +
				item( 'c', 0, 'numbered', { reversed: true } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'd', 0, 'numbered', { reversed: true } )
			);

			// 3. a, 2. b, 1. c, so the next list starts from 0.
			expect( getContinuedListStart( root.getChild( 4 ) ) ).toBe( 0 );
		} );

		it( 'should count down after a continued reversed list starting from 1 (its start index is not the default)', () => {
			setData(
				item( 'a', 0, 'numbered', { start: 1, reversed: true, continued: true } ) +
				item( 'b', 0, 'numbered', { start: 1, reversed: true, continued: true } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered', { reversed: true } )
			);

			// 1. a, 0. b, so the next list starts from -1.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( -1 );
		} );

		it( 'should return null if the previous list is reversed and the list is not', () => {
			setData(
				item( 'a', 0, 'numbered', { reversed: true } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBeNull();
		} );

		it( 'should return null if the list is reversed and the previous list is not', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered', { reversed: true } )
			);

			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBeNull();
		} );
	} );

	describe( 'getContinuedListStart() with skip-level lists', () => {
		it( 'should count the hidden item of a previous list that starts with a nested item', () => {
			setData(
				item( 'a', 1, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered' )
			);

			// The hidden item that holds "a" is 1, and "b" is 2.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 3 );
		} );

		it( 'should count the hidden item of a reversed previous list without a start index', () => {
			setData(
				item( 'a', 1, 'numbered' ) +
				item( 'b', 0, 'numbered', { reversed: true } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered', { reversed: true } )
			);

			// The hidden item is 2, and "b" is 1.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 0 );
		} );

		it( 'should not count a list nested in an item of another list as a hidden item of the list after it', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'x', 0, 'bulleted' ) +
				item( 'y', 1, 'numbered' ) +
				item( 'z', 0, 'numbered' )
			);

			// The browser does not render a hidden item in the list of "z", as "y" is nested in the bulleted item "x".
			expect( getContinuedListStart( root.getChild( 4 ) ) ).toBe( 2 );
		} );

		it( 'should not count a list nested in an item of another list as a hidden item of the previous list', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'x', 0, 'bulleted' ) +
				item( 'y', 1, 'numbered' ) +
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'z', 0, 'numbered' )
			);

			// "a" is 1 in the browser.
			expect( getContinuedListStart( root.getChild( 5 ) ) ).toBe( 2 );
		} );

		it( 'should count the hidden item of a nested list that starts with a deeper nested item in its parent item', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 2, 'numbered' ) +
				item( 'c', 1, 'numbered', { reversed: true } ) +
				item( 'd', 1, 'numbered', { reversed: true } )
			);

			// The nested list in "a" has a hidden item that holds "b", so it has 3 items.
			expect( getContinuedListStartOrDefault( getListItems( root.getChild( 2 ) ) ) ).toBe( 3 );
		} );

		it( 'should give the start index to the hidden item of a continued list that starts with a nested item', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered' )
			);

			// The hidden item that holds "b" is 1, so "c" is 2.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 1 );
		} );

		it( 'should give the start index to the hidden item of a continued reversed list that starts with a nested item', () => {
			setData(
				item( 'a', 0, 'numbered', { reversed: true, start: 5 } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered', { reversed: true } )
			);

			// The hidden item is 5, so "c" is 4.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 5 );
		} );

		it( 'should count the hidden item in the default start index of a reversed list that cannot continue', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 1, 'numbered' ) +
				item( 'b', 0, 'numbered', { reversed: true } ) +
				item( 'c', 0, 'numbered', { reversed: true } )
			);

			// The hidden item is 3, "b" is 2, and "c" is 1.
			expect( getContinuedListStartOrDefault( getListItems( root.getChild( 2 ) ) ) ).toBe( 3 );
		} );

		it( 'should start a new nested list if the previous list ends at a lower indentation level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 1, 'numbered' ) +
				item( 'd', 1, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 1 );
		} );

		it( 'should count the hidden item at the level of the list in the last item of the previous list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 2, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 1, 'numbered' )
			);

			// The nested list of "a" skips the second level, so "a" has a hidden item at this level that takes number 1.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 2 );
			expect( getPreviousLowerLevelListBlock( root.getChild( 3 ) ) ).toBe( root.getChild( 1 ) );
		} );

		it( 'should not take the blocks of the hidden first item of the list as the blocks of the previous list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 2, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 2, 'numbered' ) +
				item( 'd', 1, 'numbered' )
			);

			// "c" is in the hidden first item of the list of "d", so the hidden item of "a" holds "b".
			expect( getPreviousLowerLevelListBlock( root.getChild( 4 ) ) ).toBe( root.getChild( 1 ) );
		} );

		it( 'should give the number of the hidden item in the last item of the previous list to the hidden item of the list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 2, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 2, 'numbered' ) +
				item( 'd', 1, 'numbered' )
			);

			// Without the paragraph, "b" and "c" are in the same hidden item of "a" (number 1), so "d" is 2.
			expect( getContinuedListStart( root.getChild( 4 ) ) ).toBe( 1 );
		} );

		it( 'should continue a previous list that has only a hidden item', () => {
			setData(
				item( 'a', 1, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered' )
			);

			// The list of "a" has only the hidden item that holds "a" (number 1), so "b" is 2.
			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBe( 2 );
			expect( getPreviousListBlock( root.getChild( 2 ) ) ).toBe( root.getChild( 0 ) );
		} );

		it( 'should continue a previous nested list that has only a hidden item', () => {
			setData(
				item( 'a', 2, 'numbered' ) +
				item( 'b', 3, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 1, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 2 );
			expect( getPreviousListBlock( root.getChild( 3 ) ) ).toBe( root.getChild( 1 ) );
		} );

		it( 'should give the number of the only hidden item of the previous list to the hidden item of the list', () => {
			setData(
				item( 'a', 1, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered' )
			);

			// Without the paragraph, "a" and "b" are in the same hidden item (number 1), so "c" is 2.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 1 );
		} );

		it( 'should not continue a previous list that has only a hidden item of another type', () => {
			setData(
				item( 'a', 1, 'bulleted' ) +
				item( 'b', 1, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBeNull();
		} );

		it( 'should not take a list nested in an item of a list of another type as a list that has only a hidden item', () => {
			setData(
				item( 'a', 0, 'bulleted' ) +
				item( 'b', 1, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBeNull();
		} );

		it( 'should not take the hidden first item of the list as a previous list', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 1, 'numbered' ) +
				item( 'b', 0, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBeNull();
		} );

		it( 'should not continue a previous list that has only a hidden item in a reversed list', () => {
			setData(
				item( 'a', 1, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered', { reversed: true } )
			);

			// The hidden item is not reversed.
			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBeNull();
		} );

		it( 'should not continue a reversed previous list that has only a hidden item in a list in the ascending order', () => {
			setData(
				item( 'a', 1, 'numbered', { reversed: true } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered' )
			);

			// The view list of the hidden item takes the attributes of "a", so it is reversed.
			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBeNull();
		} );

		it( 'should continue a reversed previous list that has only a hidden item in a reversed list', () => {
			setData(
				item( 'a', 1, 'numbered', { reversed: true, start: 3 } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered', { reversed: true } )
			);

			// The hidden item is 1, so "b" is 0.
			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBe( 0 );
		} );

		it( 'should not use the start index of the first block nested in the only hidden item of the previous list', () => {
			setData(
				item( 'a', 1, 'numbered', { start: 5 } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered' )
			);

			// The start index of "a" belongs to its own level. Without the paragraph, the hidden item is 1, so "b" is 2.
			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBe( 2 );
		} );

		it( 'should continue after the only hidden item of the previous list that holds a continued nested list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 1, 'numbered', { continued: true } ) +
				'<paragraph>Bar</paragraph>' +
				item( 'd', 0, 'numbered' )
			);

			// The hidden item that holds "c" stands for "b", as if there was no content between the lists, so "d" is 3.
			expect( getContinuedListStart( root.getChild( 5 ) ) ).toBe( 3 );
		} );

		it( 'should continue after the only hidden item of the previous list that holds a list nested two levels deeper', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 2, 'numbered', { continued: true } ) +
				'<paragraph>Bar</paragraph>' +
				item( 'd', 0, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 5 ) ) ).toBe( 3 );
		} );

		it( 'should continue after the only reversed hidden item of the previous list that starts a new nested list', () => {
			setData(
				item( 'a', 0, 'numbered', { reversed: true, start: 3 } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 2, 'numbered', { reversed: true, continued: true } ) +
				'<paragraph>Bar</paragraph>' +
				item( 'c', 1, 'numbered', { reversed: true } )
			);

			// The hidden item that holds "b" starts a new reversed nested list in "a" with one item, so it is 1 and "c" is 0.
			expect( getContinuedListStart( root.getChild( 4 ) ) ).toBe( 0 );
		} );

		it( 'should continue after the only hidden item of the previous list whose shallowest nested list is continued', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 2, 'numbered' ) +
				item( 'd', 1, 'numbered', { continued: true } ) +
				'<paragraph>Bar</paragraph>' +
				item( 'e', 0, 'numbered' )
			);

			// The list of "d" holds the hidden item that holds "c". The hidden item that holds the list of "d" stands for "b".
			expect( getContinuedListStart( root.getChild( 6 ) ) ).toBe( 3 );
		} );

		it( 'should give the first number to the only hidden item of the previous list if its block has no list before it', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 1, 'numbered', { continued: true, start: 4 } ) +
				'<paragraph>Bar</paragraph>' +
				item( 'b', 0, 'numbered' )
			);

			// "a" has no list to continue, so the hidden item is 1.
			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 2 );
		} );

		it( 'should not continue the numbering in the only hidden item of the previous list if its nested list does not', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 1, 'numbered' ) +
				'<paragraph>Bar</paragraph>' +
				item( 'd', 0, 'numbered' )
			);

			// The hidden item that holds "c" does not stand for "b", so it is 1.
			expect( getContinuedListStart( root.getChild( 5 ) ) ).toBe( 2 );
		} );

		it( 'should not count the hidden item if a list of another type follows it at the level of the list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 2, 'numbered' ) +
				item( 'c', 1, 'bulleted' ) +
				item( 'd', 2, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'e', 1, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 5 ) ) ).toBe( 1 );
			expect( getPreviousLowerLevelListBlock( root.getChild( 5 ) ) ).toBe( root.getChild( 0 ) );
		} );

		it( 'should not count a hidden item of another type at the level of the list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 2, 'bulleted' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 1, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( 1 );
		} );

		it( 'should start a new reversed nested list if the previous list ends at a lower indentation level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 1, 'numbered', { reversed: true } ) +
				item( 'd', 1, 'numbered', { reversed: true } )
			);

			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBe( 2 );
		} );
	} );

	describe( 'getContinuedListStart() with start indexes read by browsers', () => {
		for ( const [ start, expected ] of [ [ '', 3 ], [ '1e1', 3 ], [ '0x10', 2 ], [ '2.5', 4 ], [ ' 7', 9 ], [ 'abc', 3 ] ] ) {
			it( `should read the start index "${ start }" like browsers do`, () => {
				setData(
					item( 'a', 0, 'numbered', { start } ) +
					item( 'b', 0, 'numbered', { start } ) +
					'<paragraph>Foo</paragraph>' +
					item( 'c', 0, 'numbered' )
				);

				expect( getContinuedListStart( root.getChild( 3 ) ) ).toBe( expected );
			} );
		}

		it( 'should read a non-integer start index stored as a number like browsers do', () => {
			setData(
				item( 'a', 0, 'numbered', { start: 2.5 } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered' )
			);

			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBe( 3 );
		} );
	} );

	describe( 'getContinuedListStartOrDefault()', () => {
		it( 'should return the start index that continues the previous list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 0, 'numbered' )
			);

			expect( getContinuedListStartOrDefault( getListItems( root.getChild( 2 ) ) ) ).toBe( 2 );
		} );

		it( 'should return 1 if the list cannot continue any list', () => {
			setData( item( 'a', 0, 'numbered' ) + item( 'b', 0, 'numbered' ) );

			expect( getContinuedListStartOrDefault( getListItems( root.getChild( 0 ) ) ) ).toBe( 1 );
		} );

		it( 'should return the number of items if a reversed list cannot continue any list', () => {
			setData(
				item( 'a', 0, 'numbered', { reversed: true } ) +
				item( 'a', 0, 'numbered', { reversed: true } ) +
				item( 'b', 0, 'numbered', { reversed: true } )
			);

			expect( getContinuedListStartOrDefault( getListItems( root.getChild( 0 ) ) ) ).toBe( 2 );
		} );
	} );

	describe( 'getListHead()', () => {
		it( 'should return the first block of the list', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 0, 'numbered' ) +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered' )
			);

			expect( getListHead( root.getChild( 3 ) ) ).toBe( root.getChild( 1 ) );
		} );
	} );

	describe( 'mayAffectListNumbering()', () => {
		const listAttributeNames = [ 'listType', 'listIndent', 'listItemId', 'listStart' ];

		it( 'should return true for a change of a list attribute', () => {
			const changes = [ { type: 'attribute', attributeKey: 'listStart' } ];

			expect( mayAffectListNumbering( { changes, listAttributeNames } ) ).toBe( true );
		} );

		it( 'should return true for an inserted or removed element', () => {
			expect( mayAffectListNumbering( { changes: [ { type: 'insert', name: 'paragraph' } ], listAttributeNames } ) ).toBe( true );
			expect( mayAffectListNumbering( { changes: [ { type: 'remove', name: 'table' } ], listAttributeNames } ) ).toBe( true );
		} );

		it( 'should return false for typed or removed text', () => {
			const changes = [ { type: 'insert', name: '$text' }, { type: 'remove', name: '$text' } ];

			expect( mayAffectListNumbering( { changes, listAttributeNames } ) ).toBe( false );
		} );

		it( 'should return false for a change of an attribute that is not a list attribute', () => {
			const changes = [ { type: 'attribute', attributeKey: 'bold' } ];

			expect( mayAffectListNumbering( { changes, listAttributeNames } ) ).toBe( false );
		} );

		it( 'should return false for no changes', () => {
			expect( mayAffectListNumbering( { changes: [], listAttributeNames } ) ).toBe( false );
		} );
	} );

	function setData( data ) {
		_setModelData( model, data );
	}

	function item( id, indent, type, { start = 1, reversed = false, continued = false } = {} ) {
		return `<paragraph listContinue="${ continued }" listIndent="${ indent }" listItemId="${ id }" ` +
			// A string start index is stored as a JSON string (as the upcast conversion does).
			`listReversed="${ reversed }" listStart=${ typeof start == 'string' ? `'"${ start }"'` : `"${ start }"` } ` +
			`listType="${ type }">${ id }</paragraph>`;
	}
} );
