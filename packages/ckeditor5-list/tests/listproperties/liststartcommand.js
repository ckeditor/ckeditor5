/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Editor } from '@ckeditor/ckeditor5-core';
import { Model, _setModelData, _getModelData } from '@ckeditor/ckeditor5-engine';

import { ListStartCommand } from '../../src/listproperties/liststartcommand.js';
import { modelList } from '../list/_utils/utils.js';

describe( 'ListStartCommand', () => {
	let editor, model, listStartCommand;

	beforeEach( async () => {
		editor = new Editor();

		await editor.initPlugins();

		editor.model = new Model();

		model = editor.model;
		model.document.createRoot();

		model.schema.register( 'paragraph', { inheritAllFrom: '$block' } );
		model.schema.register( 'blockQuote', { inheritAllFrom: '$container' } );
		model.schema.extend( '$container', { allowAttributes: [ 'listType', 'listIndent', 'listItemId', 'listStart' ] } );
		model.schema.extend( '$block', { allowAttributes: [ 'listType', 'listIndent', 'listItemId', 'listStart' ] } );
		model.schema.extend( '$blockObject', { allowAttributes: [ 'listType', 'listIndent', 'listItemId', 'listStart' ] } );

		model.schema.register( 'blockWidget', {
			isObject: true,
			isBlock: true,
			allowIn: '$root',
			allowAttributesOf: '$container'
		} );

		listStartCommand = new ListStartCommand( editor );

		editor.commands.add( 'listStart', listStartCommand );
	} );

	describe( '#isEnabled', () => {
		it( 'should be false if selected a paragraph', () => {
			_setModelData( model, modelList( [ 'Foo[]' ] ) );

			expect( listStartCommand.isEnabled ).toBe( false );
		} );

		it( 'should be false if selection starts in a paragraph and ends in a list item', () => {
			_setModelData( model, modelList( `
				Fo[o
				# Bar] {start:1}
			` ) );

			expect( listStartCommand.isEnabled ).toBe( false );
		} );

		it( 'should be false if selection is inside a listItem (listType: bulleted)', () => {
			_setModelData( model, modelList( [ '* Foo[]' ] ) );

			expect( listStartCommand.isEnabled ).toBe( false );
		} );

		it( 'should be false if selection is inside a listItem (listType: todo)', () => {
			_setModelData( model, '<paragraph listType="todo" listItemId="a" listIndent="0">foo[]</paragraph>' );

			expect( listStartCommand.isEnabled ).toBe( false );
		} );

		it( 'should be false if selection is inside a listItem (listType: customBulleted)', () => {
			_setModelData( model, '<paragraph listType="customBulleted" listStart="1" listItemId="a" listIndent="0">foo[]</paragraph>' );

			expect( listStartCommand.isEnabled ).toBe( false );
		} );

		it( 'should be true if selection is inside a listItem (listType: customNumbered)', () => {
			_setModelData( model, '<paragraph listType="customNumbered" listStart="1" listItemId="a" listIndent="0">foo[]</paragraph>' );

			expect( listStartCommand.isEnabled ).toBe( true );
		} );

		it( 'should be true if selection is inside a listItem (collapsed selection)', () => {
			_setModelData( model, modelList( [ '# Foo[] {start:2}' ] ) );

			expect( listStartCommand.isEnabled ).toBe( true );
		} );

		it( 'should be true if selection is inside a listItem (non-collapsed selection)', () => {
			_setModelData( model, modelList( [ '# [Foo] {start:1}' ] ) );

			expect( listStartCommand.isEnabled ).toBe( true );
		} );

		it( 'should be true attribute if selected more elements in the same list', () => {
			_setModelData( model, modelList( `
				# [1. {start:3}
				# 2.]
				# 3.
			` ) );

			expect( listStartCommand.isEnabled ).toBe( true );
		} );
	} );

	describe( '#value', () => {
		it( 'should return null if selected a paragraph', () => {
			_setModelData( model, modelList( [ 'Foo' ] ) );

			expect( listStartCommand.value ).toBe( null );
		} );

		it( 'should return null if selection starts in a paragraph and ends in a list item', () => {
			_setModelData( model, modelList( `
				Fo[o
				* Bar]
			` ) );

			expect( listStartCommand.value ).toBe( null );
		} );

		it( 'should return null if selection is inside a listItem (listType: bulleted)', () => {
			_setModelData( model, modelList( [ '* Foo[]' ] ) );

			expect( listStartCommand.value ).toBeNull();
		} );

		it( 'should return null if selection is inside a listItem (listType: customBulleted)', () => {
			_setModelData( model, '<paragraph listType="customBulleted" listStart="1" listItemId="a" listIndent="0">foo[]</paragraph>' );

			expect( listStartCommand.value ).toBeNull();
		} );

		it( 'should return the value if selection is inside a listItem (listType: customNumbered)', () => {
			_setModelData( model,	'<paragraph listType="customNumbered" listStart="1" listItemId="a" listIndent="0">foo[]</paragraph>' );

			expect( listStartCommand.value ).toBe( 1 );
		} );

		it( 'should return the value of `listStart` attribute if selection is inside a list item (collapsed selection)', () => {
			_setModelData( model, modelList( [ '# Foo[] {start:2}' ] ) );

			expect( listStartCommand.value ).toBe( 2 );
		} );

		it( 'should return the value of `listStart` attribute if selection is inside a list item (non-collapsed selection)', () => {
			_setModelData( model, modelList( [ '# [Foo] {start:3}' ] ) );

			expect( listStartCommand.value ).toBe( 3 );
		} );

		it( 'should return the value of `listStart` attribute if selected more elements in the same list', () => {
			_setModelData( model, modelList( `
				# [1. {start:3}
				# 2.]
				# 3.
			` ) );

			expect( listStartCommand.value ).toBe( 3 );
		} );

		it( 'should return the value of `listStart` attribute for the selection inside a nested list', () => {
			_setModelData( model, modelList( `
				# 1. {start:2}
				  # 1.1.[] {start:3}
				# 2.
			` ) );

			expect( listStartCommand.value ).toBe( 3 );
		} );

		it( 'should return the value of `listStart` attribute from a list where the selection starts (selection over nested list)', () => {
			_setModelData( model, modelList( `
				# 1. First {start:2}
				  # 1.1. [Second {start:3}
				# 2. Third]
			` ) );

			expect( listStartCommand.value ).toBe( 3 );
		} );
	} );

	describe( 'execute()', () => {
		it( 'should break the link with the previous list (start a new numbering sequence)', () => {
			model.schema.extend( '$block', { allowAttributes: [ 'listContinue' ] } );

			_setModelData( model,
				'<paragraph listContinue="true" listIndent="0" listItemId="a" listStart="3" listType="numbered">A[]</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listStart="3" listType="numbered">B</paragraph>'
			);

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
				'<paragraph listContinue="false" listIndent="0" listItemId="a" listStart="5" listType="numbered">A</paragraph>' +
				'<paragraph listContinue="false" listIndent="0" listItemId="b" listStart="5" listType="numbered">B</paragraph>'
			);
		} );

		it( 'should also break the link of the nested list in the hidden first item of the list', () => {
			model.schema.extend( '$block', { allowAttributes: [ 'listContinue' ] } );

			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="b" listStart="2" listType="numbered">B.2</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listStart="1" listType="numbered">C[]</paragraph>'
			);

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="false" listIndent="1" listItemId="b" listStart="1" listType="numbered">B.2</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listStart="5" listType="numbered">C</paragraph>'
			);
		} );

		it( 'should also break the links of the nested lists in the hidden first items at each skipped level', () => {
			model.schema.extend( '$block', { allowAttributes: [ 'listContinue' ] } );

			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="2" listItemId="b" listStart="1" listType="numbered">A.1.1</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listStart="2" listType="numbered">A.2</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listStart="1" listType="numbered">B[]</paragraph>'
			);

			listStartCommand.execute( { startIndex: 5 } );

			const root = model.document.getRoot();

			expect( root.getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 5 );
		} );

		it( 'should restart a nested list in the hidden first item that continues the numbering only because of a deeper list', () => {
			model.schema.extend( '$block', { allowAttributes: [ 'listContinue' ] } );

			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="2" listItemId="b" listStart="1" listType="numbered">A.1.1</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listStart="3" listType="numbered">A.2</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listStart="1" listType="numbered">B[]</paragraph>'
			);

			listStartCommand.execute( { startIndex: 5 } );

			const root = model.document.getRoot();

			// Only the link of "A.1.1" makes the lists of "A.2" and "B" continue the numbering, so the calculated start index
			// of "A.2" is reset too.
			expect( root.getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 3 ).hasAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 5 );
		} );

		it( 'should restart the numbering of a list continued by a deeper nested list whose link the start index breaks', () => {
			model.schema.extend( '$block', { allowAttributes: [ 'listContinue' ] } );

			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">A.1</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="numbered">A.1.1</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="2" listItemId="d" listStart="2" listType="numbered">A.1.2</paragraph>' +
				'<paragraph listIndent="1" listItemId="e" listStart="1" listType="numbered">A.2[]</paragraph>' +
				'<paragraph listIndent="0" listItemId="f" listStart="2" listType="numbered">B</paragraph>'
			);

			listStartCommand.execute( { startIndex: 5 } );

			const root = model.document.getRoot();

			// The list of "B" continued the numbering only because of "A.1.2".
			expect( root.getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 5 );
			expect( root.getChild( 6 ).getAttribute( 'listStart' ) ).toBe( 1 );
		} );

		it( 'should restart the numbering of a list continued by the nested list in its hidden first item', () => {
			model.schema.extend( '$block', { allowAttributes: [ 'listContinue' ] } );

			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listStart="1" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listStart="1" listType="numbered">B</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listStart="1" listType="numbered">B.1[]</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listStart="2" listType="numbered">C</paragraph>'
			);

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="a" listStart="1" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listStart="1" listType="numbered">B</paragraph>' +
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="false" listIndent="1" listItemId="c" listStart="5" listType="numbered">B.1</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listStart="1" listType="numbered">C</paragraph>'
			);
		} );

		it( 'should keep the start index of a list with the nested list in its hidden first item if that nested list is not linked', () => {
			model.schema.extend( '$block', { allowAttributes: [ 'listContinue' ] } );

			_setModelData( model,
				'<paragraph>Foo</paragraph>' +
				'<paragraph listContinue="false" listIndent="1" listItemId="a" listStart="1" listType="numbered">A.1[]</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listStart="7" listType="numbered">B</paragraph>'
			);

			listStartCommand.execute( { startIndex: 5 } );

			expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listStart' ) ).toBe( 7 );
		} );

		it( 'should set the `listStart` attribute for collapsed selection', () => {
			_setModelData( model, modelList( [ '# 1.[] {start:1}' ] ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( [ '# 1.[] {start:5}' ] ) );
		} );

		it( 'should set the `listStart` attribute for non-collapsed selection', () => {
			_setModelData( model, modelList( [ '# [1.] {start:2}' ] ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( [ '# [1.] {start:5}' ] ) );
		} );

		it( 'should set the `listStart` attribute for all the same list items (collapsed selection)', () => {
			_setModelData( model, modelList( `
				# 1. {start:7}
				# 2.[]
				# 3.
			` ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				# 1. {start:5}
				# 2.[]
				# 3.
			` ) );
		} );

		it( 'should set the `listStart` attribute for all the same list items and ignores nested lists (collapsed selection)', () => {
			_setModelData( model, modelList( `
				# 1.[] {start:2}
				# 2.
				  # 2.1. {start:3}
				  # 2.2
				# 3.
				  # 3.1. {start:4}
			` ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				# 1.[] {start:5}
				# 2.
				  # 2.1. {start:3}
				  # 2.2
				# 3.
				  # 3.1. {start:4}
			` ) );
		} );

		it( 'should set the `listStart` attribute for all the same list items (block widget selected)', () => {
			_setModelData( model, modelList( `
				# Foo. {start:1}
				# [<blockWidget></blockWidget>]
				# Bar.
			` ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				# Foo. {start:5}
				# [<blockWidget></blockWidget>]
				# Bar.
			` ) );
		} );

		it( 'should set the `listStart` attribute for all the same list items and ignores "parent" list (selection in nested list)', () => {
			_setModelData( model, modelList( `
				# 1. {start:1}
				# 2.
				  # 2.1.[] {start:2}
				  # 2.2.
				# 3.
				  # 3.1. {start:3}
			` ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				# 1. {start:1}
				# 2.
				  # 2.1.[] {start:5}
				  # 2.2.
				# 3.
				  # 3.1. {start:3}
			` ) );
		} );

		it( 'should stop searching for the list items when spotted non-listItem element', () => {
			_setModelData( model, modelList( `
				Foo.
				# 1.[] {start:2}
				# 2.
				# 3.
			` ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				Foo.
				# 1.[] {start:5}
				# 2.
				# 3.
			` ) );
		} );

		it( 'should stop searching for the list items when spotted listItem with different listType attribute', () => {
			_setModelData( model, modelList( `
				Foo.
				# 1.[] {start:2}
				# 2.
				* 1.
			` ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				Foo.
				# 1.[] {start:5}
				# 2.
				* 1.
			` ) );
		} );

		it( 'should set the `listStart` attribute for selected items (non-collapsed selection)', () => {
			_setModelData( model, modelList( `
				# 1. {start:7}
				# 2a.
				  [2b.
				  2c.
				# 3a].
				  3b.
				# 4.
			` ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				# 1. {start:5}
				# 2a.
				  [2b.
				  2c.
				# 3a].
				  3b.
				# 4.
			` ) );
		} );

		it( 'should set the `listStart` attribute for all blocks in the list item (non-collapsed selection)', () => {
			_setModelData( model, modelList( `
				# 1. {start:2}
				# 2.
				  [3].
				# 4.
			` ) );

			listStartCommand.execute( { startIndex: 5 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				# 1. {start:5}
				# 2.
				  [3].
				# 4.
			` ) );
		} );

		it( 'should set the `listStart` attribute for selected items including nested lists (non-collapsed selection)', () => {
			// [x] = items that should be updated.
			// All list items that belong to the same lists that selected items should be updated.
			// "2." is the most outer list (listIndent=0)
			// "2.1" a child list of the "2." element (listIndent=1)
			// "2.1.1" a child list of the "2.1" element (listIndent=2)
			//
			// [x] ■ 1.
			// [x] ■ [2.
			// [x]     ○ 2.1.
			// [X]         ▶ 2.1.1.]
			// [x]         ▶ 2.1.2.
			// [x]     ○ 2.2.
			// [x] ■ 3.
			// [ ]     ○ 3.1.
			// [ ]         ▶ 3.1.1.
			//
			// "3.1" is not selected and this list should not be updated.
			_setModelData( model, modelList( `
				# 1. {start:1}
				# [2.
				  # 2.1. {start:2}
				    # 2.1.1.] {start:3}
					# 2.1.2.
				  # 2.2.
				# 3.
				  # 3.1. {start:4}
				    # 3.1.1. {start:5}
			` ) );

			listStartCommand.execute( { startIndex: 7 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( `
				# 1. {start:7}
				# [2.
				  # 2.1. {start:7}
				    # 2.1.1.] {start:7}
				    # 2.1.2.
				  # 2.2.
				# 3.
				  # 3.1. {start:4}
				    # 3.1.1. {start:5}
			` ) );
		} );

		it( 'should use `1` value if not specified (no options passed)', () => {
			_setModelData( model, modelList( [ '# 1.[] {start:2}' ] ) );

			listStartCommand.execute();

			expect( _getModelData( model ) ).toEqualMarkup( modelList( [ '# 1.[] {start:1}' ] ) );
		} );

		it( 'should use `1` value if not specified (passed an empty object)', () => {
			_setModelData( model, modelList( [ '# 1.[] {start:2}' ] ) );

			listStartCommand.execute( {} );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( [ '# 1.[] {start:1}' ] ) );
		} );

		it( 'should allow 0 as start index', () => {
			_setModelData( model, modelList( [ '# 1.[] {start:1}' ] ) );

			listStartCommand.execute( { startIndex: 0 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( [ '# 1.[] {start:0}' ] ) );
		} );

		it( 'should set start index to 1 if attempted to set a negative number', () => {
			_setModelData( model, modelList( [ '# 1.[] {start:1}' ] ) );

			listStartCommand.execute( { startIndex: -2 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelList( [ '# 1.[] {start:1}' ] ) );
		} );

		it( 'should set the `listStart` attribute for collapsed selection (listType: customNumbered)', () => {
			_setModelData( model, '<paragraph listType="customNumbered" listStart="1" listItemId="a" listIndent="0">foo[]</paragraph>' );

			listStartCommand.execute( { startIndex: 6 } );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="a" listStart="6" listType="customNumbered">foo[]</paragraph>'
			);
		} );
	} );
} );
