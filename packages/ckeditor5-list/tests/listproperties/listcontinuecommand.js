/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Editor } from '@ckeditor/ckeditor5-core';
import { Model, _setModelData, _getModelData } from '@ckeditor/ckeditor5-engine';

import { ListContinueCommand } from '../../src/listproperties/listcontinuecommand.js';

describe( 'ListContinueCommand', () => {
	let editor, model, listContinueCommand;

	beforeEach( async () => {
		editor = new Editor();

		await editor.initPlugins();

		editor.model = new Model();

		model = editor.model;
		model.document.createRoot();

		model.schema.register( 'paragraph', { inheritAllFrom: '$block' } );
		model.schema.extend( '$block', {
			allowAttributes: [ 'listType', 'listIndent', 'listItemId', 'listStart', 'listReversed', 'listContinue', 'listMarkerStyle' ]
		} );

		listContinueCommand = new ListContinueCommand( editor );

		editor.commands.add( 'listContinue', listContinueCommand );
	} );

	describe( '#isPreviousListInOppositeOrder', () => {
		it( 'should be true in a reversed list after a list in the ascending order', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listReversed="true" listType="numbered">Baz[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( false );
			expect( listContinueCommand.isPreviousListInOppositeOrder ).toBe( true );
		} );

		it( 'should be false in a list without a previous list', () => {
			_setModelData( model,
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listReversed="true" listType="numbered">Bar[]</paragraph>'
			);

			expect( listContinueCommand.isPreviousListInOppositeOrder ).toBe( false );
		} );

		it( 'should be false in a list that can continue the previous list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">Baz[]</paragraph>'
			);

			expect( listContinueCommand.isPreviousListInOppositeOrder ).toBe( false );
		} );

		it( 'should be false in a block outside lists', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listReversed="true" listType="numbered">Baz[]</paragraph>'
			);

			model.change( writer => writer.setSelection( model.document.getRoot().getChild( 1 ), 0 ) );

			expect( listContinueCommand.isPreviousListInOppositeOrder ).toBe( false );
		} );
	} );

	describe( '#isSelectedListContinued', () => {
		it( 'should be true in a continued list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listType="numbered">Baz[]</paragraph>'
			);

			expect( listContinueCommand.isSelectedListContinued ).toBe( true );
		} );

		it( 'should be false in a nested list of a continued list, which shows the link of the parent list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listType="numbered">Baz</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="numbered">Qux[]</paragraph>'
			);

			expect( listContinueCommand.value ).toBe( true );
			expect( listContinueCommand.isSelectedListContinued ).toBe( false );
		} );

		it( 'should be false in a list that does not continue the previous list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">Baz[]</paragraph>'
			);

			expect( listContinueCommand.isSelectedListContinued ).toBe( false );
		} );

		it( 'should be false in a block outside lists', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listType="numbered">Baz[]</paragraph>'
			);

			model.change( writer => writer.setSelection( model.document.getRoot().getChild( 1 ), 0 ) );

			expect( listContinueCommand.isSelectedListContinued ).toBe( false );
		} );
	} );

	describe( '#isEnabled', () => {
		it( 'should be false if selected a paragraph', () => {
			_setModelData( model, '<paragraph>Foo[]</paragraph>' );

			expect( listContinueCommand.isEnabled ).toBe( false );
		} );

		it( 'should be false if selection is inside a bulleted list item', () => {
			_setModelData( model, '<paragraph listIndent="0" listItemId="a" listType="bulleted">Foo[]</paragraph>' );

			expect( listContinueCommand.isEnabled ).toBe( false );
		} );

		it( 'should be false if selection is inside a numbered list without a previous list', () => {
			_setModelData( model,
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Bar[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( false );
		} );

		it( 'should be true if selection is inside a numbered list with a previous list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">Baz</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listType="numbered">Qux[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( true );
		} );

		it( 'should be true if selection is inside a custom numbered list with a previous list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="customNumbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="customNumbered">Baz[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( true );
		} );

		it( 'should be false if the previous list goes in the other direction', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listReversed="true" listType="numbered">Foo</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listReversed="false" listType="numbered">Baz[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( false );
		} );

		it( 'should be false if the list is linked with the previous list but there is no previous list', () => {
			_setModelData( model,
				'<paragraph listContinue="true" listIndent="0" listItemId="a" listType="numbered">Foo[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( false );
		} );
	} );

	describe( '#value', () => {
		it( 'should be null if selected a paragraph', () => {
			_setModelData( model, '<paragraph>Foo[]</paragraph>' );

			expect( listContinueCommand.value ).toBeNull();
		} );

		it( 'should be false if the list does not continue the previous list', () => {
			_setModelData( model,
				'<paragraph listContinue="false" listIndent="0" listItemId="a" listType="numbered">Foo[]</paragraph>'
			);

			expect( listContinueCommand.value ).toBe( false );
		} );

		it( 'should be false if the list item has no `listContinue` attribute', () => {
			_setModelData( model, '<paragraph listIndent="0" listItemId="a" listType="numbered">Foo[]</paragraph>' );

			expect( listContinueCommand.value ).toBe( false );
		} );

		it( 'should be true if the list continues the previous list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listType="numbered">X</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="a" listType="numbered">Foo[]</paragraph>'
			);

			expect( listContinueCommand.value ).toBe( true );
		} );

		it( 'should be false if the list is linked with the previous list but there is no list to continue', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listType="numbered">X</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="a" listReversed="true" listType="numbered">Foo[]</paragraph>'
			);

			expect( listContinueCommand.value ).toBe( false );
		} );
	} );

	describe( 'execute()', () => {
		it( 'should set the `listContinue` attribute on all items of the selected list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listStart="1" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listStart="1" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listStart="1" listType="numbered">B[]</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listStart="1" listType="numbered">C</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listStart="1" listType="numbered">D</paragraph>'
			);

			listContinueCommand.execute();

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="x" listStart="1" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="a" listStart="1" listType="numbered">A</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listStart="1" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listStart="1" listType="numbered">C</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listStart="1" listType="numbered">D</paragraph>'
			);
		} );

		it( 'should not link the selected lists that have no list to continue', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">[B</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listReversed="true" listStart="10" listType="numbered">C]</paragraph>'
			);

			listContinueCommand.execute();

			const root = model.document.getRoot();

			expect( root.getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( true );

			// The reversed list cannot continue the list before it, so it keeps its own numbering.
			expect( root.getChild( 4 ).hasAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 10 );
		} );

		it( 'should not change bulleted lists', () => {
			_setModelData( model, '<paragraph listIndent="0" listItemId="a" listType="bulleted">A[]</paragraph>' );

			listContinueCommand.execute();

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>'
			);
		} );

		it( 'should start a new numbering sequence from 1 when the numbering is not continued', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listStart="1" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="a" listStart="5" listType="numbered">A[]</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listStart="5" listType="numbered">B</paragraph>'
			);

			listContinueCommand.execute( { continued: false } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="x" listStart="1" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="false" listIndent="0" listItemId="a" listStart="1" listType="numbered">A</paragraph>' +
				'<paragraph listContinue="false" listIndent="0" listItemId="b" listStart="1" listType="numbered">B</paragraph>'
			);
		} );

		it( 'should not change the lists in the selection that do not continue the previous list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listStart="1" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="a" listStart="2" listType="numbered">[A</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listContinue="false" listIndent="0" listItemId="b" listStart="5" listType="numbered">B]</paragraph>'
			);

			listContinueCommand.execute( { continued: false } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="x" listStart="1" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="false" listIndent="0" listItemId="a" listStart="1" listType="numbered">A</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph listContinue="false" listIndent="0" listItemId="b" listStart="5" listType="numbered">B</paragraph>'
			);
		} );

		it( 'should not change the start index when the numbering is continued', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listStart="1" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="false" listIndent="0" listItemId="a" listStart="5" listType="numbered">A[]</paragraph>'
			);

			listContinueCommand.execute( { continued: true } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="x" listStart="1" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="a" listStart="5" listType="numbered">A</paragraph>'
			);
		} );
	} );

	describe( 'in a nested list', () => {
		it( 'should show the state of the list it is nested in if the nested list cannot continue another list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="numbered">B.1[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( true );
			expect( listContinueCommand.value ).toBe( true );
		} );

		it( 'should change the list it is nested in if the nested list cannot continue another list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listStart="2" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="numbered">B.1[]</paragraph>'
			);

			listContinueCommand.execute( { continued: false } );

			const root = model.document.getRoot();

			expect( root.getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 2 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( root.getChild( 3 ).hasAttribute( 'listContinue' ) ).toBe( false );
		} );

		it( 'should be disabled in a nested list that cannot continue another list if it is nested in a bulleted list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">P1</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="bulleted">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="numbered">B.1[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( false );
		} );

		it( 'should change the list it is nested in after a nested list of another type at the same level', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">X</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="bulleted">A.1</paragraph>' +
				'<paragraph listIndent="1" listItemId="d" listType="numbered">A.2[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( true );

			listContinueCommand.execute( { continued: true } );

			const root = model.document.getRoot();

			expect( root.getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( true );
			expect( root.getChild( 4 ).hasAttribute( 'listContinue' ) ).toBe( false );
		} );

		it( 'should show the state of the nested list if it can continue a list nested in the same list item', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">A.1</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A (second block)</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listType="numbered">A.2[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( true );
			expect( listContinueCommand.value ).toBe( true );
		} );

		it( 'should find the list item that the nested list is nested in after a deeper nested item', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="numbered">B.1.1</paragraph>' +
				'<paragraph listIndent="1" listItemId="d" listType="numbered">B.2[]</paragraph>'
			);

			expect( listContinueCommand.value ).toBe( true );
		} );

		it( 'should show a list that starts with a hidden item with a continued nested list as continued', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">A.1</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listType="numbered">A.2</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listType="numbered">B[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( true );
			expect( listContinueCommand.value ).toBe( true );
		} );

		it( 'should stop continuing the nested list in the hidden first item when the list stops continuing', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">A.1</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listType="numbered">A.2</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listType="numbered">B[]</paragraph>'
			);

			listContinueCommand.execute( { continued: false } );

			const root = model.document.getRoot();

			expect( root.getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( root.getChild( 4 ).hasAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( listContinueCommand.value ).toBe( false );
		} );

		it( 'should stop continuing the nested lists in the hidden first items at each skipped level when the list stops', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="2" listItemId="b" listType="numbered">A.1.1</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listType="numbered">A.2</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listType="numbered">B[]</paragraph>'
			);

			expect( listContinueCommand.value ).toBe( true );

			listContinueCommand.execute( { continued: false } );

			const root = model.document.getRoot();

			expect( root.getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( listContinueCommand.value ).toBe( false );
		} );

		it( 'should keep the start index of the nested list in the hidden first item that does not continue the numbering', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listStart="3" listType="numbered">B.3</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="c" listStart="1" listType="numbered">C[]</paragraph>'
			);

			listContinueCommand.execute( { continued: false } );

			const root = model.document.getRoot();

			expect( root.getChild( 2 ).hasAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 2 ).getAttribute( 'listStart' ) ).toBe( 3 );
			expect( root.getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 1 );
		} );

		it( 'should restart the numbering of a list continued by the nested list in its hidden first item when it stops', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="numbered">B.1</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="d" listStart="2" listType="numbered">B.2[]</paragraph>' +
				'<paragraph listIndent="0" listItemId="e" listStart="2" listType="numbered">C</paragraph>' +
				'<paragraph listIndent="0" listItemId="f" listStart="2" listType="numbered">D</paragraph>'
			);

			listContinueCommand.execute( { continued: false } );

			const root = model.document.getRoot();

			// The start index of "C" was calculated, as the hidden item stood for "B".
			expect( root.getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( root.getChild( 5 ).hasAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( root.getChild( 6 ).getAttribute( 'listStart' ) ).toBe( 1 );
		} );

		it( 'should not treat a list as continued by a nested list of another type in its hidden first item', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="b" listType="customNumbered">B.1</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listType="numbered">C[]</paragraph>'
			);

			expect( listContinueCommand.value ).toBe( false );
		} );

		it( 'should not treat a list as continued by a nested list that is nested in a visible list item', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="numbered">B.1</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listType="numbered">C[]</paragraph>'
			);

			expect( listContinueCommand.value ).toBe( false );
		} );

		it( 'should not show the state of a bulleted list that the nested list is nested in', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">A.1[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( false );
			expect( listContinueCommand.value ).toBe( false );
		} );
	} );

	describe( 'in a block outside lists', () => {
		beforeEach( () => {
			for ( const attributeName of [ 'listType', 'listReversed', 'listMarkerStyle' ] ) {
				model.schema.setAttributeProperties( attributeName, { copyOnListContinue: true } );
			}

			model.schema.register( 'blockWithoutList', { inheritAllFrom: '$block' } );
			model.schema.addAttributeCheck( ( context, attributeName ) => {
				if ( context.endsWith( 'blockWithoutList' ) && attributeName == 'listItemId' ) {
					return false;
				}
			} );
		} );

		it( 'should be enabled after a numbered list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph>B[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( true );
			expect( listContinueCommand.value ).toBeNull();
		} );

		it( 'should be disabled if there is no numbered list before the block', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph>B[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( false );
		} );

		it( 'should skip nested lists, lists of other types, and other content', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="customNumbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">A.1</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listType="bulleted">Bulleted</paragraph>' +
				'<paragraph>B[]</paragraph>'
			);

			listContinueCommand.execute();

			const block = model.document.getRoot().getChild( 4 );

			expect( block.getAttribute( 'listType' ) ).toBe( 'customNumbered' );
		} );

		it( 'should be enabled after a list that has only a hidden item', () => {
			_setModelData( model,
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="1" listItemId="a" listType="numbered">A.1</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph>B[]</paragraph>'
			);

			expect( listContinueCommand.isEnabled ).toBe( true );
			expect( listContinueCommand.continuableListTypes ).toEqual( [ 'numbered' ] );
		} );

		it( 'should be disabled after a hidden item of a list of another type at the first indentation level', () => {
			_setModelData( model,
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="1" listItemId="a" listType="numbered">A.1</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="bulleted">B</paragraph>' +
				'<paragraph>C[]</paragraph>'
			);

			// The hidden item that holds "A.1" belongs to the bulleted list of "B".
			expect( listContinueCommand.isEnabled ).toBe( false );
		} );

		it( 'should continue a list that has only a hidden item with its attributes', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listReversed="true" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listReversed="false" listType="numbered">A.1</paragraph>' +
				'<paragraph>Bar</paragraph>' +
				'<paragraph>B[]</paragraph>'
			);

			listContinueCommand.execute();

			// The closest list is the one with only the hidden item that holds "A.1", which is not reversed.
			expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listReversed' ) ).toBe( false );
		} );

		it( 'should be disabled in a block that cannot be a list item', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<blockWithoutList>B[]</blockWithoutList>'
			);

			expect( listContinueCommand.isEnabled ).toBe( false );
		} );

		it( 'should turn the selected blocks into items of a list that continues the previous list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listMarkerStyle="outline" listReversed="true" listStart="5" ' +
					'listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph>[B</paragraph>' +
				'<blockWithoutList>Bar</blockWithoutList>' +
				'<paragraph listIndent="0" listItemId="c" listType="numbered">C]</paragraph>'
			);

			listContinueCommand.execute();

			const [ , , first, blockWithoutList, listItem ] = model.document.getRoot().getChildren();

			expect( first.getAttribute( 'listType' ) ).toBe( 'numbered' );
			expect( first.getAttribute( 'listIndent' ) ).toBe( 0 );
			expect( first.getAttribute( 'listItemId' ) ).toBeTypeOf( 'string' );
			expect( first.getAttribute( 'listReversed' ) ).toBe( true );
			expect( first.getAttribute( 'listMarkerStyle' ) ).toBe( 'outline' );
			expect( first.hasAttribute( 'listStart' ) ).toBe( false );
			expect( first.getAttribute( 'listContinue' ) ).toBe( true );
			expect( blockWithoutList.hasAttribute( 'listType' ) ).toBe( false );
			expect( listItem.getAttribute( 'listItemId' ) ).toBe( 'c' );
			expect( listItem.hasAttribute( 'listContinue' ) ).toBe( false );
		} );

		it( 'should continue the closest preceding list of each selected block', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>[B</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listReversed="true" listType="numbered">C</paragraph>' +
				'<paragraph>D]</paragraph>'
			);

			listContinueCommand.execute();

			const [ , b, , d ] = model.document.getRoot().getChildren();

			expect( b.hasAttribute( 'listReversed' ) ).toBe( false );
			expect( d.getAttribute( 'listReversed' ) ).toBe( true );
		} );

		it( 'should skip selected blocks without a preceding numbered list', () => {
			model.schema.register( 'container', { allowIn: '$root', allowChildren: 'paragraph', isLimit: true } );

			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>[B</paragraph>' +
				'<container><paragraph>C]</paragraph></container>'
			);

			listContinueCommand.execute();

			const root = model.document.getRoot();

			expect( root.getChild( 1 ).getAttribute( 'listContinue' ) ).toBe( true );
			expect( root.getChild( 2 ).getChild( 0 ).hasAttribute( 'listType' ) ).toBe( false );
		} );

		it( 'should provide the types of the numbered lists that the block can continue', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="customNumbered">A</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="bulleted">B</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listType="numbered">C</paragraph>' +
				'<paragraph>D[]</paragraph>'
			);

			expect( listContinueCommand.continuableListTypes ).toEqual( [ 'numbered', 'customNumbered' ] );
		} );

		it( 'should not provide the list types in a list item or in a block that cannot be a list item', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A[]</paragraph>' +
				'<blockWithoutList>B</blockWithoutList>'
			);

			expect( listContinueCommand.continuableListTypes ).toBeNull();

			model.change( writer => writer.setSelection( model.document.getRoot().getChild( 1 ), 0 ) );

			expect( listContinueCommand.continuableListTypes ).toBeNull();
		} );

		it( 'should continue the closest preceding list of the given type', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="customNumbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph>C[]</paragraph>'
			);

			listContinueCommand.execute( { listType: 'customNumbered' } );

			expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listType' ) ).toBe( 'customNumbered' );
		} );

		it( 'should do nothing if there is no preceding list of the given type', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>B[]</paragraph>'
			);

			listContinueCommand.execute( { listType: 'customNumbered' } );

			expect( model.document.getRoot().getChild( 1 ).hasAttribute( 'listType' ) ).toBe( false );
		} );

		it( 'should do nothing when the numbering should not be continued', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>B[]</paragraph>'
			);

			listContinueCommand.execute( { continued: false } );

			expect( model.document.getRoot().getChild( 1 ).hasAttribute( 'listType' ) ).toBe( false );
		} );
	} );
} );
