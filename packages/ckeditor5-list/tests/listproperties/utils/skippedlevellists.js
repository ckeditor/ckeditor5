/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Model, _setModelData } from '@ckeditor/ckeditor5-engine';

import {
	getListsContinuedByNestedList,
	getListsContinuedOnlyThrough,
	getSkippedLevelListHeads,
	isContinuedList
} from '../../../src/listproperties/utils/skippedlevellists.js';

describe( 'ListProperties - utils - skippedlevellists', () => {
	let model, root;

	beforeEach( () => {
		model = new Model();
		root = model.document.createRoot();

		model.schema.register( 'paragraph', { inheritAllFrom: '$block' } );
		model.schema.extend( '$block', {
			allowAttributes: [ 'listType', 'listIndent', 'listItemId', 'listStart', 'listReversed', 'listContinue' ]
		} );
	} );

	describe( 'isContinuedList()', () => {
		it( 'should take into account the continued nested list in the hidden item at each skipped level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 2, 'numbered' ) +
				item( 'c', 1, 'numbered', { continued: true } ) +
				item( 'd', 0, 'numbered' )
			);

			// The hidden item of "d" holds the list of "c", which starts with the hidden item that holds "b".
			expect( getSkippedLevelListHeads( root.getChild( 4 ) ) ).toEqual( [ root.getChild( 3 ), root.getChild( 2 ) ] );
			expect( isContinuedList( root.getChild( 4 ) ) ).toBe( true );
		} );

		it( 'should take into account a continued nested list in the hidden item at a deeper skipped level', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 2, 'numbered', { continued: true } ) +
				item( 'c', 1, 'numbered' ) +
				item( 'd', 0, 'numbered' )
			);

			// The list of "c" continues the numbering because of "b", so the list of "d" does too.
			expect( isContinuedList( root.getChild( 4 ) ) ).toBe( true );
		} );

		it( 'should not take into account a list nested deeper in the last item of the shallowest nested list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 2, 'numbered', { continued: true } ) +
				item( 'd', 0, 'numbered' )
			);

			// "c" is nested in "b", not in a hidden item.
			expect( getSkippedLevelListHeads( root.getChild( 4 ) ) ).toEqual( [ root.getChild( 2 ) ] );
			expect( isContinuedList( root.getChild( 4 ) ) ).toBe( false );
		} );
	} );

	describe( 'getListsContinuedByNestedList()', () => {
		it( 'should return the lists that continue the numbering because of the given list at a deeper skipped level', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 2, 'numbered', { continued: true } ) +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered' )
			);

			expect( getListsContinuedByNestedList( root.getChild( 1 ) ) ).toEqual( [ root.getChild( 2 ), root.getChild( 3 ) ] );
		} );

		it( 'should skip the lists that continue the numbering because of a continued list at a lower skipped level', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 2, 'numbered', { continued: true } ) +
				item( 'b', 1, 'numbered', { continued: true } ) +
				item( 'c', 0, 'numbered' )
			);

			// "c" continues the numbering because of "b" too.
			expect( getListsContinuedByNestedList( root.getChild( 1 ) ) ).toEqual( [] );
		} );

		it( 'should return the lists whose hidden first item holds the given nested list', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 2, 'numbered', { continued: true } ) +
				item( 'c', 2, 'numbered', { continued: true } ) +
				item( 'd', 1, 'numbered' ) +
				item( 'e', 0, 'numbered' ) +
				'<paragraph>Bar</paragraph>' +
				item( 'f', 1, 'numbered' ) +
				item( 'g', 0, 'numbered' )
			);

			expect( getListsContinuedByNestedList( root.getChild( 2 ) ) ).toEqual( [ root.getChild( 4 ), root.getChild( 5 ) ] );
		} );

		it( 'should skip the lists that continue the numbering on their own', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered', { continued: true } ) +
				item( 'c', 0, 'numbered', { continued: true } )
			);

			expect( getListsContinuedByNestedList( root.getChild( 2 ) ) ).toEqual( [] );
		} );

		it( 'should skip the lists of another type', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				'<paragraph>Foo</paragraph>' +
				item( 'b', 1, 'numbered', { continued: true } ) +
				item( 'c', 0, 'customNumbered' )
			);

			expect( getListsContinuedByNestedList( root.getChild( 2 ) ) ).toEqual( [] );
		} );

		it( 'should return no lists for a list that is not nested in a hidden item', () => {
			setData(
				item( 'a', 0, 'numbered' ) +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered' )
			);

			expect( getListsContinuedByNestedList( root.getChild( 1 ) ) ).toEqual( [] );
			expect( getListsContinuedByNestedList( root.getChild( 2 ) ) ).toEqual( [] );
		} );
	} );

	describe( 'getListsContinuedOnlyThrough()', () => {
		it( 'should return the lists that continue the numbering because of the own link of the given list', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 1, 'numbered', { continued: true } ) +
				item( 'b', 0, 'numbered' )
			);

			expect( Array.from( getListsContinuedOnlyThrough( root.getChild( 1 ) ) ) ).toEqual( [ root.getChild( 2 ) ] );
		} );

		it( 'should return the lists between the given list and the continued nested list in its hidden first item', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 2, 'numbered', { continued: true } ) +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered' )
			);

			// "c" continues the numbering through "a" too, but it is the given list.
			expect( Array.from( getListsContinuedOnlyThrough( root.getChild( 3 ) ) ) ).toEqual( [ root.getChild( 2 ) ] );
		} );

		it( 'should skip the nested lists in the hidden first item that do not continue the numbering', () => {
			setData(
				'<paragraph>Foo</paragraph>' +
				item( 'a', 2, 'numbered' ) +
				item( 'b', 1, 'numbered' ) +
				item( 'c', 0, 'numbered' )
			);

			expect( Array.from( getListsContinuedOnlyThrough( root.getChild( 3 ) ) ) ).toEqual( [] );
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
