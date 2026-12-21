/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Model, _setModelData } from '@ckeditor/ckeditor5-engine';

import { getContinuedListStart } from '../../../src/listproperties/utils/continuation.js';
import {
	getPreviousListBlock,
	getPreviousLowerLevelListBlock,
	getPreviousNumberedListBlock,
	getPreviousNumberedListTypes
} from '../../../src/listproperties/utils/previouslist.js';

describe( 'ListProperties - utils - previouslist', () => {
	let model, root;

	beforeEach( () => {
		model = new Model();
		root = model.document.createRoot();

		model.schema.register( 'paragraph', { inheritAllFrom: '$block' } );
		model.schema.extend( '$block', {
			allowAttributes: [ 'listType', 'listIndent', 'listItemId', 'listStart', 'listReversed', 'listContinue' ]
		} );
	} );

	describe( 'getPreviousListBlock()', () => {
		it( 'should return null if there is no previous list', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 0, 'numbered' )
			);

			expect( getPreviousListBlock( root.getChild( 1 ) ) ).toBeNull();
		} );

		it( 'should return the last block of the previous list of the same type at the same indent', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered' )
			);

			expect( getPreviousListBlock( root.getChild( 3 ) ) ).toBe( root.getChild( 1 ) );
		} );

		it( 'should skip other content, lists of other types, and nested lists at the top level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 1, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'bulleted' ) +
				item( 'd', 0, 'customNumbered' ) +
				item( 'e', 0, 'numbered' )
			);

			expect( getPreviousListBlock( root.getChild( 5 ) ) ).toBe( root.getChild( 0 ) );
		} );

		it( 'should find a nested list in the same parent list item', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 1, 'numbered' ) +
				item( 'a', 0, 'numbered' ) +
				item( 'c', 1, 'numbered' )
			);

			expect( getPreviousListBlock( root.getChild( 3 ) ) ).toBe( root.getChild( 1 ) );
		} );

		it( 'should not find a nested list in another parent list item', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered' ) +
				item( 'd', 1, 'numbered' )
			);

			expect( getPreviousListBlock( root.getChild( 3 ) ) ).toBeNull();
		} );

		it( 'should stop at a block of another list item at a lower indentation level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				item( 'c', 1, 'numbered' )
			);

			expect( getPreviousListBlock( root.getChild( 2 ) ) ).toBeNull();
		} );

		it( 'should not find a nested list separated by content outside the list from a nested list with a parent list item', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 1, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 0, 'numbered' ) +
				item( 'd', 1, 'numbered' )
			);

			expect( getPreviousListBlock( root.getChild( 4 ) ) ).toBeNull();
		} );

		it( 'should not look for a list before the parent list item of a nested list', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 2, 'numbered' ) +
				'<paragraph>Bar</paragraph>' +
				item( 'b', 0, 'numbered' ) +
				item( 'c', 1, 'numbered' )
			);

			expect( getPreviousListBlock( root.getChild( 4 ) ) ).toBeNull();
		} );

		describe( 'a nested list without a parent list item (skip-level lists)', () => {
			it( 'should find the last list at the same indentation level before content outside the list', () => {
				setData(
					item( 'a', 0, 'numbered' ) +
					item( 'b', 1, 'numbered' ) +
					item( 'c', 1, 'numbered' ) +
					'<paragraph>Foo</paragraph>' +
					item( 'd', 1, 'numbered' )
				);

				expect( getPreviousListBlock( root.getChild( 4 ) ) ).toBe( root.getChild( 2 ) );
			} );

			it( 'should skip lists nested deeper and lists of other types', () => {
				setData(
					item( 'a', 0, 'numbered' ) +
					item( 'b', 1, 'numbered' ) +
					item( 'c', 2, 'numbered' ) +
					item( 'd', 1, 'bulleted' ) +
					'<paragraph>Foo</paragraph>' +
					'<paragraph>Bar</paragraph>' +
					item( 'e', 1, 'numbered' )
				);

				expect( getPreviousListBlock( root.getChild( 6 ) ) ).toBe( root.getChild( 1 ) );
			} );

			it( 'should find a list without a parent list item', () => {
				setData(
					'<paragraph>Foo</paragraph>' +
					item( 'a', 1, 'numbered' ) +
					'<paragraph>Bar</paragraph>' +
					item( 'b', 1, 'numbered' )
				);

				expect( getPreviousListBlock( root.getChild( 3 ) ) ).toBe( root.getChild( 1 ) );
			} );

			it( 'should stop at a list block at a lower indentation level', () => {
				setData(
					item( 'a', 0, 'numbered' ) +
					item( 'b', 1, 'numbered' ) +
					item( 'c', 0, 'numbered' ) +
					'<paragraph>Foo</paragraph>' +
					item( 'd', 1, 'numbered' )
				);

				expect( getPreviousListBlock( root.getChild( 4 ) ) ).toBeNull();
			} );

			it( 'should find a list that has only a hidden item before a list of another type in the hidden item of the list', () => {
				setData(
					'<paragraph>Foo</paragraph>' +
					item( 'a', 1, 'numbered' ) +
					'<paragraph>Bar</paragraph>' +
					item( 'b', 0, 'bulleted' ) +
					item( 'c', 0, 'numbered' )
				);

				expect( getPreviousListBlock( root.getChild( 4 ) ) ).toBe( root.getChild( 1 ) );
			} );

			it( 'should continue the numbering of the last list at the same indentation level', () => {
				setData(
					item( 'a', 0, 'numbered' ) +
					item( 'b', 1, 'numbered' ) +
					item( 'c', 1, 'numbered' ) +
					'<paragraph>Foo</paragraph>' +
					item( 'd', 1, 'numbered' )
				);

				expect( getContinuedListStart( root.getChild( 4 ) ) ).toBe( 3 );
			} );
		} );
	} );

	describe( 'getPreviousLowerLevelListBlock()', () => {
		it( 'should return the last block of the previous list if it ends at a lower indentation level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered' )
			);

			expect( getPreviousLowerLevelListBlock( root.getChild( 2 ) ) ).toBe( root.getChild( 0 ) );
			expect( getPreviousListBlock( root.getChild( 2 ) ) ).toBeNull();
		} );

		it( 'should return null if there is a list to continue at the same indentation level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 1, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'c', 1, 'numbered' )
			);

			expect( getPreviousLowerLevelListBlock( root.getChild( 3 ) ) ).toBeNull();
		} );

		it( 'should return null if the previous list that ends at a lower indentation level has another type', () => {
			setData(
				item( 'a', 0, 'bulleted' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered' )
			);

			expect( getPreviousLowerLevelListBlock( root.getChild( 2 ) ) ).toBeNull();
			expect( getContinuedListStart( root.getChild( 2 ) ) ).toBeNull();
		} );

		it( 'should return null for a nested list in a list item', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 0, 'numbered' ) +
				item( 'c', 1, 'numbered' )
			);

			expect( getPreviousLowerLevelListBlock( root.getChild( 2 ) ) ).toBeNull();
		} );
	} );

	describe( 'getPreviousNumberedListBlock()', () => {
		it( 'should return the last block of the closest preceding numbered list of the given type', () => {
			setData(
				item( 'a', 0, 'customNumbered' ) +
				item( 'b', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>'
			);

			expect( getPreviousNumberedListBlock( root.getChild( 2 ), 'customNumbered' ) ).toBe( root.getChild( 0 ) );
			expect( getPreviousNumberedListBlock( root.getChild( 2 ) ) ).toBe( root.getChild( 1 ) );
		} );

		it( 'should return the first block of a list that has only a hidden item at the first indentation level', () => {
			setData(
				item( 'a', 0, 'numbered', { reversed: true } ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 1, 'numbered' ) +
				'<paragraph>Bar</paragraph>'
			);

			// "b" holds the attributes of the view list of the hidden item.
			expect( getPreviousNumberedListBlock( root.getChild( 4 ) ) ).toBe( root.getChild( 2 ) );
		} );
	} );

	describe( 'getPreviousNumberedListTypes()', () => {
		it( 'should return the types of the preceding numbered lists at the first indentation level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 1, 'customNumbered' ) +
				item( 'c', 0, 'bulleted' ) +
				'<paragraph>Foo</paragraph>'
			);

			expect( getPreviousNumberedListTypes( root.getChild( 3 ) ) ).toEqual( [ 'numbered' ] );
		} );

		it( 'should return the type of a list that has only a hidden item at the first indentation level', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 1, 'customNumbered' ) +
				item( 'b', 2, 'numbered' ) +
				'<paragraph>Bar</paragraph>'
			);

			expect( getPreviousNumberedListTypes( root.getChild( 3 ) ) ).toEqual( [ 'customNumbered' ] );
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
