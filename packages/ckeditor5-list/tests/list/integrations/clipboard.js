/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { ListEditing } from '../../../src/list/listediting.js';
import { isListItemBlock } from '../../../src/list/utils/model.js';
import { modelList } from '../_utils/utils.js';

import { BoldEditing } from '@ckeditor/ckeditor5-basic-styles';
import { UndoEditing } from '@ckeditor/ckeditor5-undo';
import { ClipboardPipeline, PastePlainText } from '@ckeditor/ckeditor5-clipboard';
import { BlockQuoteEditing } from '@ckeditor/ckeditor5-block-quote';
import { HeadingEditing } from '@ckeditor/ckeditor5-heading';
import { HorizontalLineEditing } from '@ckeditor/ckeditor5-horizontal-line';
import { TableEditing } from '@ckeditor/ckeditor5-table';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { ImageBlockEditing, ImageInlineEditing } from '@ckeditor/ckeditor5-image';
import { Widget } from '@ckeditor/ckeditor5-widget';

import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import {
	_getModelData,
	_parseModel,
	_stringifyModel,
	_setModelData,
	_parseView,
	_stringifyView,
	ModelLiveRange
} from '@ckeditor/ckeditor5-engine';

import { stubUid } from '../_utils/uid.js';

describe( 'ListEditing integrations: clipboard copy & paste', () => {
	let element, editor, model, modelDoc, modelRoot, view, clipboard;

	beforeEach( async () => {
		element = document.createElement( 'div' );
		document.body.appendChild( element );

		editor = await ClassicTestEditor.create( element, {
			plugins: [
				Paragraph, ClipboardPipeline, PastePlainText, BoldEditing, ListEditing, UndoEditing,
				BlockQuoteEditing, TableEditing, HeadingEditing, HorizontalLineEditing, ImageBlockEditing, ImageInlineEditing, Widget
			]
		} );

		model = editor.model;
		modelDoc = model.document;
		modelRoot = modelDoc.getRoot();

		view = editor.editing.view;

		model.schema.extend( 'paragraph', {
			allowAttributes: 'foo'
		} );

		clipboard = editor.plugins.get( 'ClipboardPipeline' );

		// Stub `view.scrollToTheSelection` as it will fail on VirtualTestEditor without DOM.
		vi.spyOn( view, 'scrollToTheSelection' ).mockImplementation( () => {} );
		stubUid();
	} );

	afterEach( async () => {
		element.remove();

		await editor.destroy();
	} );

	describe( 'copy and getSelectedContent()', () => {
		it( 'should be able to downcast part of a nested list', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'[<paragraph listType="bulleted" listItemId="b" listIndent="1">B1</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B2</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C1</paragraph>]' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C2</paragraph>'
			);

			const modelFragment = model.getSelectedContent( model.document.selection );
			const viewFragment = editor.data.toView( modelFragment, { skipListItemIds: true } );
			const data = editor.data.htmlProcessor.toData( viewFragment );

			expect( data ).toBe(
				'<ul>' +
					'<li>' +
						'<p>B1</p>' +
						'<p>B2</p>' +
						'<ul>' +
							'<li>C1</li>' +
						'</ul>' +
					'</li>' +
				'</ul>'
			);
		} );

		it( 'should be able to downcast part of a deep nested list', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B1</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B2</paragraph>' +
				'[<paragraph listType="bulleted" listItemId="c" listIndent="2">C1</paragraph>' +
				'<paragraph listType="bulleted" listItemId="d" listIndent="2">C2</paragraph>]'
			);

			const modelFragment = model.getSelectedContent( model.document.selection );
			const viewFragment = editor.data.toView( modelFragment, { skipListItemIds: true } );
			const data = editor.data.htmlProcessor.toData( viewFragment );

			expect( data ).toBe(
				'<ul>' +
					'<li>C1</li>' +
					'<li>C2</li>' +
				'</ul>'
			);
		} );

		describe( 'UX enhancements', () => {
			it.each( [ 'copy', 'cut', 'dragstart' ] )( 'should preserve a list and a following horizontal line on %s', method => {
				const html = '<ul><li>Foo</li></ul><hr>';
				const dataTransfer = createDataTransfer();

				editor.setData( html );
				model.change( writer => writer.setSelection( modelRoot, 'in' ) );

				clipboard._fireOutputTransformationEvent( dataTransfer, model.document.selection, method );

				expect( dataTransfer.getData( 'text/html' ) ).toBe( html );
			} );

			it( 'should preserve a block image copied after multiple list items', () => {
				const html = '<ul><li>Foo</li><li>Bar</li></ul><figure class="image"><img src="foo.png"></figure>';
				const dataTransfer = createDataTransfer();

				editor.setData( html );
				model.change( writer => writer.setSelection( modelRoot, 'in' ) );

				clipboard._fireOutputTransformationEvent( dataTransfer, model.document.selection, 'copy' );

				expect( dataTransfer.getData( 'text/html' ) ).toBe( html );
			} );

			// https://github.com/ckeditor/ckeditor5/issues/11608.
			describe( 'stripping list when a content of a single block was selected', () => {
				// Note: this allows the heuristics in ImageInlineEditing to kick in.
				it( 'should return an object stripped of list attributes, if that object was selected as a first list item block', () => {
					_setModelData( model, modelList( [
						'* [<imageBlock src=""></imageBlock>]'
					] ) );

					view.document.on( 'clipboardOutput', ( evt, data ) => {
						expect( data.content.childCount ).toBe( 1 );
						expect( hasAnyListAttribute( data.content.getChild( 0 ) ) ).toBe( false );
					} );

					clipboard._fireOutputTransformationEvent( createDataTransfer(), model.document.selection, 'copy' );
				} );

				it( 'should return an object stripped of list attributes, if that object was selected as a middle list item block', () => {
					_setModelData( model, modelList( [
						'* foo',
						'  [<imageBlock src=""></imageBlock>]',
						'  bar'
					] ) );

					view.document.on( 'clipboardOutput', ( evt, data ) => {
						expect( data.content.childCount ).toBe( 1 );
						expect( hasAnyListAttribute( data.content.getChild( 0 ) ) ).toBe( false );
					} );

					clipboard._fireOutputTransformationEvent( createDataTransfer(), model.document.selection, 'copy' );
				} );

				it( 'should strip other list attributes', () => {
					_setModelData( model, modelList( [
						'* [<imageBlock listStyle="square" src=""></imageBlock>]'
					] ) );

					view.document.on( 'clipboardOutput', ( evt, data ) => {
						expect( data.content.childCount ).toBe( 1 );
						expect( hasAnyListAttribute( data.content.getChild( 0 ) ) ).toBe( false );
					} );

					clipboard._fireOutputTransformationEvent( createDataTransfer(), model.document.selection, 'copy' );
				} );

				it( 'should return nodes stripped of list attributes, if more than a single block of the same item was selected', () => {
					_setModelData( model, modelList( [
						'* Fo[o',
						'  Bar',
						'  B]az'
					] ) );

					view.document.on( 'clipboardOutput', ( evt, data ) => {
						expect( data.content.childCount ).toBe( 3 );
						expect( Array.from( data.content.getChildren() ).some( isListItemBlock ) ).toBe( false );
					} );

					clipboard._fireOutputTransformationEvent( createDataTransfer(), model.document.selection, 'copy' );
				} );

				it( 'should return just a text, if a list item block was partially selected', () => {
					_setModelData( model, modelList( [
						'* Fo[o b]ar.'
					] ) );

					const modelFragment = model.getSelectedContent( model.document.selection );

					expect( modelFragment.childCount ).toBe( 1 );
					expect( hasAnyListAttribute( modelFragment.getChild( 0 ) ) ).toBe( false );
				} );

				it( 'should return just a text, if a list item block was completely selected', () => {
					_setModelData( model, modelList( [
						'* [Foo bar.]'
					] ) );

					const modelFragment = model.getSelectedContent( model.document.selection );

					expect( modelFragment.childCount ).toBe( 1 );
					expect( hasAnyListAttribute( modelFragment.getChild( 0 ) ) ).toBe( false );
				} );

				it( 'should return just a text, if a list item block in the middle was completely selected', () => {
					_setModelData( model, modelList( [
						'* Foo',
						'  [Bar]',
						'  Baz'
					] ) );

					const modelFragment = model.getSelectedContent( model.document.selection );

					expect( modelFragment.childCount ).toBe( 1 );
					expect( hasAnyListAttribute( modelFragment.getChild( 0 ) ) ).toBe( false );
				} );

				it( 'should return an inline object stripped of list attributes, if that object was selected in a list item', () => {
					_setModelData( model, modelList( [
						'* Foo [<imageInline src=""></imageInline>] bar.'
					] ) );

					const modelFragment = model.getSelectedContent( model.document.selection );

					expect( modelFragment.childCount ).toBe( 1 );
					expect( hasAnyListAttribute( modelFragment.getChild( 0 ) ) ).toBe( false );
				} );

				it( 'should return nodes stripped of list attributes, if a single list item block was partially selected', () => {
					_setModelData( model, modelList( [
						'* Fo[o <imageInline src=""></imageInline> b]ar.'
					] ) );

					const modelFragment = model.getSelectedContent( model.document.selection );

					expect( modelFragment.childCount ).toBe( 3 );
					expect( Array.from( modelFragment.getChildren() ).some( hasAnyListAttribute ) ).toBe( false );
				} );

				// Note: This test also verifies support for arbitrary selection passed to getSelectedContent().
				it( 'should return a node stripped of list attributes, if a single item was selected from the outside', () => {
					_setModelData( model, modelList( [
						'* Foo'
					] ) );

					// [* Foo]
					//
					// Note: It is impossible to set a document selection like this because the postfixer will normalize it to * [Foo].

					view.document.on( 'outputTransformation', ( evt, data ) => {
						expect( data.content.childCount ).toBe( 1 );
						expect( Array.from( data.content.getChildren() ).some( hasAnyListAttribute ) ).toBe( false );
					} );

					clipboard._fireOutputTransformationEvent(
						createDataTransfer(), model.createSelection( model.document.getRoot(), 'in' ), 'copy' );
				} );

				it( 'should not strip attributes of wrapped list', () => {
					_setModelData( model, modelList( `
						* [<blockQuote>${ modelList( `
							* foo
						` ) }</blockQuote>]
					` ) );

					view.document.on( 'outputTransformation', ( evt, data ) => {
						expect( data.content.childCount ).toBe( 1 );
						expect( Array.from( data.content.getChildren() ).every( isListItemBlock ) ).toBe( false );
						expect( Array.from( data.content.getChild( 0 ).getChildren() ).every( isListItemBlock ) ).toBe( true );

						expect( _stringifyModel( data.content ) ).toBe(
							'<blockQuote>' +
								'<paragraph listIndent="0" listItemId="a00" listType="bulleted">foo</paragraph>' +
							'</blockQuote>'
						);
					} );

					clipboard._fireOutputTransformationEvent(
						createDataTransfer(), model.createSelection( model.document.getRoot(), 'in' ), 'copy' );
				} );
			} );

			describe( 'preserving list structure when a cross-list item selection existed', () => {
				it( 'should return a list structure, if more than a single list item was selected', () => {
					_setModelData( model, modelList( [
						'* Fo[o',
						'* Ba]r'
					] ) );

					const modelFragment = model.getSelectedContent( model.document.selection );

					expect( modelFragment.childCount ).toBe( 2 );
					expect( Array.from( modelFragment.getChildren() ).every( isListItemBlock ) ).toBe( true );
				} );

				it( 'should return a list structure, if a nested items were included in the selection', () => {
					_setModelData( model, modelList( [
						'* Fo[o',
						'  Bar',
						'  * B]az'
					] ) );

					const modelFragment = model.getSelectedContent( model.document.selection );

					expect( modelFragment.childCount ).toBe( 3 );
					expect( Array.from( modelFragment.getChildren() ).every( isListItemBlock ) ).toBe( true );
				} );

				// Note: This test also verifies support for arbitrary selection passed to getSelectedContent().
				it( 'should return a list structure, if multiple list items were selected from the outside', () => {
					_setModelData( model, modelList( [
						'* Foo',
						'* Bar'
					] ) );

					// [* Foo
					//  * Bar]
					//
					// Note: It is impossible to set a document selection like this because the postfixer will normalize it to
					// * [Foo
					// * Bar]
					const modelFragment = model.getSelectedContent( model.createSelection( model.document.getRoot(), 'in' ) );

					expect( modelFragment.childCount ).toBe( 2 );
					expect( Array.from( modelFragment.getChildren() ).every( isListItemBlock ) ).toBe( true );
				} );
			} );
		} );

		function hasAnyListAttribute( node ) {
			for ( const attributeKey of node.getAttributeKeys() ) {
				if ( attributeKey.startsWith( 'list' ) ) {
					return true;
				}
			}

			return false;
		}
	} );

	describe( 'paste and insertContent() integration', () => {
		it( 'should be triggered on DataController#insertContent()', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			editor.model.insertContent(
				_parseModel(
					'<paragraph listType="bulleted" listItemId="x" listIndent="0">X</paragraph>' +
					'<paragraph listType="bulleted" listItemId="y" listIndent="1">Y</paragraph>',
					model.schema
				)
			);

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">BX</paragraph>' +
				'<paragraph listIndent="2" listItemId="y" listType="bulleted">Y[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should be triggered when selectable is passed', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			model.insertContent(
				_parseModel(
					'<paragraph listType="bulleted" listItemId="x" listIndent="0">X</paragraph>' +
					'<paragraph listType="bulleted" listItemId="y" listIndent="1">Y</paragraph>',
					model.schema
				),
				model.createRange(
					model.createPositionFromPath( modelRoot, [ 1, 1 ] ),
					model.createPositionFromPath( modelRoot, [ 1, 1 ] )
				)
			);

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">B[]X</paragraph>' +
				'<paragraph listIndent="2" listItemId="y" listType="bulleted">Y</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		// Just checking that it doesn't crash. #69
		it( 'should work if an element is passed to DataController#insertContent()', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			model.change( writer => {
				const paragraph = writer.createElement( 'paragraph', { listType: 'bulleted', listItemId: 'x', listIndent: '0' } );
				writer.insertText( 'X', paragraph );

				model.insertContent( paragraph );
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">BX[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		// Just checking that it doesn't crash. #69
		it( 'should work if an element is passed to DataController#insertContent() - case #69', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			model.change( writer => {
				model.insertContent( writer.createText( 'X' ) );
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">BX[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		// https://github.com/ckeditor/ckeditor5/issues/19994
		it( 'should not apply list attributes to text nodes even if schema allows all attributes on $text', () => {
			model.schema.addAttributeCheck( context => {
				if ( context.endsWith( '$text' ) ) {
					return true;
				}
			} );

			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			model.change( writer => {
				model.insertContent( writer.createText( 'X' ) );
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">BX[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		// https://github.com/ckeditor/ckeditor5/issues/19994
		it( 'should not apply list attributes to an inline object even if schema allows all attributes on it', () => {
			model.schema.addAttributeCheck( context => {
				if ( context.endsWith( '$text' ) ) {
					return true;
				}
			} );

			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			model.change( writer => {
				model.insertContent( writer.createElement( 'imageInline', { src: '' } ) );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">' +
					'B<imageInline src=""></imageInline>' +
				'</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		// https://github.com/ckeditor/ckeditor5/issues/19994
		it( 'should not apply list attributes to text and inline nodes when schema allows all attributes', () => {
			model.schema.addAttributeCheck( () => true );

			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			model.change( writer => {
				const fragment = writer.createDocumentFragment();

				writer.appendText( 'X', fragment );
				writer.append( writer.createElement( 'imageInline', { src: '' } ), fragment );

				model.insertContent( fragment );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">' +
					'BX<imageInline src=""></imageInline>' +
				'</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should fix indents of pasted list items', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li>X<ul><li>Y</li></ul></li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">BX</paragraph>' +
				'<paragraph listIndent="2" listItemId="a00" listType="bulleted">Y[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should fix indents of list items that are separated by non-list element', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li>W<ul><li>X</li></ul></li></ul><p>Y</p><ul><li>Z</li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">BW</paragraph>' +
				'<paragraph listIndent="2" listItemId="a00" listType="bulleted">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="a03" listType="bulleted">Y</paragraph>' +
				'<paragraph listIndent="1" listItemId="a02" listType="bulleted">Z[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should co-work correctly with post fixer', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<p>X</p><ul><li>Y</li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">BX</paragraph>' +
				'<paragraph listIndent="1" listItemId="a00" listType="bulleted">Y[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should work if items are pasted between paragraph elements', () => {
			// Wrap all changes in one block to avoid post-fixing the selection
			// (which may be incorret) in the meantime.
			model.change( () => {
				_setModelData( model,
					'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
					'<paragraph listType="bulleted" listItemId="b" listIndent="1">B</paragraph>[]' +
					'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
				);

				clipboard.fire( 'inputTransformation', {
					content: _parseView( '<ul><li>X<ul><li>Y</li></ul></li></ul>' )
				} );
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="a01" listType="bulleted">X</paragraph>' +
				'<paragraph listIndent="2" listItemId="a00" listType="bulleted">Y[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should create correct model when list items are pasted in top-level list', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li>X<ul><li>Y</li></ul></li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">AX</paragraph>' +
				'<paragraph listIndent="1" listItemId="a00" listType="bulleted">Y[]</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">B</paragraph>'
			);
		} );

		it( 'should create correct model when list items are pasted in non-list context', () => {
			_setModelData( model,
				'<paragraph>A[]</paragraph>' +
				'<paragraph>B</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li>X<ul><li>Y</li></ul></li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>AX</paragraph>' +
				'<paragraph listIndent="0" listItemId="a00" listType="bulleted">Y[]</paragraph>' +
				'<paragraph>B</paragraph>'
			);
		} );

		it( 'should not crash when "empty content" is inserted', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );

			expect( () => {
				model.change( writer => {
					editor.model.insertContent( writer.createDocumentFragment() );
				} );
			} ).not.toThrow();
		} );

		it( 'should correctly handle item that is pasted between list items without its parent', () => {
			// Wrap all changes in one block to avoid post-fixing the selection
			// (which may be incorret) in the meantime.
			model.change( () => {
				_setModelData( model,
					'<paragraph>Foo</paragraph>' +
					'<paragraph listType="numbered" listItemId="a" listIndent="0">A</paragraph>' +
					'<paragraph listType="numbered" listItemId="b" listIndent="1">B</paragraph>' +
					'[]' +
					'<paragraph listType="numbered" listItemId="c" listIndent="1">C</paragraph>' +
					'<paragraph>Bar</paragraph>'
				);

				clipboard.fire( 'inputTransformation', {
					content: _parseView( '<li>X</li>' )
				} );
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="a00" listType="numbered">X[]</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="numbered">C</paragraph>' +
				'<paragraph>Bar</paragraph>'
			);
		} );

		it( 'should correctly handle item that is pasted between list items without its parent #2', () => {
			// Wrap all changes in one block to avoid post-fixing the selection
			// (which may be incorret) in the meantime.
			model.change( () => {
				_setModelData( model,
					'<paragraph>Foo</paragraph>' +
					'<paragraph listType="numbered" listItemId="a" listIndent="0">A</paragraph>' +
					'<paragraph listType="numbered" listItemId="b" listIndent="1">B</paragraph>' +
					'[]' +
					'<paragraph listType="numbered" listItemId="c" listIndent="1">C</paragraph>' +
					'<paragraph>Bar</paragraph>'
				);

				clipboard.fire( 'inputTransformation', {
					content: _parseView( '<li>X<ul><li>Y</li></ul></li>' )
				} );
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="1" listItemId="a01" listType="numbered">X</paragraph>' +
				'<paragraph listIndent="2" listItemId="a00" listType="numbered">Y[]</paragraph>' +
				'<paragraph listIndent="1" listItemId="c" listType="numbered">C</paragraph>' +
				'<paragraph>Bar</paragraph>'
			);
		} );

		it( 'should correctly handle item that is pasted after last list item without its parent', () => {
			// Wrap all changes in one block to avoid post-fixing the selection
			// (which may be incorret) in the meantime.
			model.change( () => {
				_setModelData( model,
					'<paragraph>Foo</paragraph>' +
					'<paragraph listType="numbered" listItemId="a" listIndent="0">A</paragraph>' +
					'<paragraph listType="numbered" listItemId="b" listIndent="1">B</paragraph>' +
					'[]' +
					'<paragraph>Bar</paragraph>'
				);

				clipboard.fire( 'inputTransformation', {
					content: _parseView( '<li>X</li>' )
				} );
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="0" listItemId="a00" listType="bulleted">X[]</paragraph>' +
				'<paragraph>Bar</paragraph>'
			);
		} );

		it( 'should correctly handle item that is pasted after last list item without its parent #2', () => {
			// Wrap all changes in one block to avoid post-fixing the selection
			// (which may be incorret) in the meantime.
			model.change( () => {
				_setModelData( model,
					'<paragraph>Foo</paragraph>' +
					'<paragraph listType="numbered" listItemId="a" listIndent="0">A</paragraph>' +
					'<paragraph listType="numbered" listItemId="b" listIndent="1">B</paragraph>' +
					'[]' +
					'<paragraph>Bar</paragraph>'
				);

				clipboard.fire( 'inputTransformation', {
					content: _parseView( '<li>X<ul><li>Y</li></ul></li>' )
				} );
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Foo</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="0" listItemId="a01" listType="bulleted">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="a00" listType="bulleted">Y[]</paragraph>' +
				'<paragraph>Bar</paragraph>'
			);
		} );

		it( 'should handle block elements inside pasted list #1', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li>W<ul><li>X<p>Y</p>Z</li></ul></li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">BW</paragraph>' +
				'<paragraph listIndent="2" listItemId="a00" listType="bulleted">X</paragraph>' +
				'<paragraph listIndent="2" listItemId="a00" listType="bulleted">Y</paragraph>' +
				'<paragraph listIndent="2" listItemId="a00" listType="bulleted">Z[]</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should handle block elements inside pasted list #2', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li>W<ul><li>X<p>Y</p>Z</li></ul></li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">AW</paragraph>' +
				'<paragraph listIndent="1" listItemId="a00" listType="bulleted">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="a00" listType="bulleted">Y</paragraph>' +
				'<paragraph listIndent="1" listItemId="a00" listType="bulleted">Z[]</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">B</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should handle block elements inside pasted list #3', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li><p>W</p><p>X</p><p>Y</p></li><li>Z</li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">AW</paragraph>' +
				'<paragraph listIndent="0" listItemId="a00" listType="bulleted">X</paragraph>' +
				'<paragraph listIndent="0" listItemId="a00" listType="bulleted">Y</paragraph>' +
				'<paragraph listIndent="0" listItemId="a01" listType="bulleted">Z[]</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">B</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should properly handle split of list items with non-standard converters', () => {
			_setModelData( model,
				'<paragraph listType="bulleted" listItemId="a" listIndent="0">A[]</paragraph>' +
				'<paragraph listType="bulleted" listItemId="b" listIndent="1">B</paragraph>' +
				'<paragraph listType="bulleted" listItemId="c" listIndent="2">C</paragraph>'
			);

			editor.model.schema.register( 'splitBlock', { allowWhere: '$block' } );

			editor.conversion.for( 'downcast' ).elementToElement( { model: 'splitBlock', view: 'splitBlock' } );
			editor.conversion.for( 'upcast' ).add( dispatcher => dispatcher.on( 'element:splitBlock', ( evt, data, conversionApi ) => {
				const splitBlock = conversionApi.writer.createElement( 'splitBlock' );

				conversionApi.consumable.consume( data.viewItem, { name: true } );
				conversionApi.safeInsert( splitBlock, data.modelCursor );
				conversionApi.updateConversionResult( splitBlock, data );
			} ) );

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li>a<splitBlock></splitBlock>b</li></ul>' )
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
				'<paragraph listIndent="0" listItemId="a" listType="bulleted">Aa</paragraph>' +
				'<splitBlock></splitBlock>' +
				'<paragraph listIndent="0" listItemId="a00" listType="bulleted">b</paragraph>' +
				'<paragraph listIndent="1" listItemId="b" listType="bulleted">B</paragraph>' +
				'<paragraph listIndent="2" listItemId="c" listType="bulleted">C</paragraph>'
			);
		} );

		it( 'should correctly handle pasting plain-text list into another list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listType="bulleted">[]X</paragraph>' +
				'<paragraph listIndent="1" listItemId="y" listType="bulleted">Y</paragraph>'
			);

			clipboard.fire( 'inputTransformation', {
				// Two plain-pasted list items are just paragraphs
				content: _parseView( '<p>A</p><p>B</p>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="a00" listType="bulleted">A</paragraph>' +
				'<paragraph listIndent="0" listItemId="a01" listType="bulleted">B[]X</paragraph>' +
				'<paragraph listIndent="1" listItemId="y" listType="bulleted">Y</paragraph>'
			);
		} );

		it( 'should change `listType` of the pasted list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listType="numbered">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="y" listType="numbered">Y[]</paragraph>'
			);

			const clipboard = editor.plugins.get( 'ClipboardPipeline' );

			clipboard.fire( 'inputTransformation', {
				// Bulleted list
				content: _parseView( '<ul><li>A</li><li>B</li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="x" listType="numbered">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="y" listType="numbered">YA</paragraph>' +
				'<paragraph listIndent="1" listItemId="a01" listType="numbered">B[]</paragraph>'
			);
		} );

		it( 'should change `listType` of the pasted list with nesting', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listType="numbered">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="y" listType="numbered">Y[]</paragraph>'
			);

			const clipboard = editor.plugins.get( 'ClipboardPipeline' );

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<ul><li>A<ul><li>B<ul><li>C</li></ul></li></ul></li></ul>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="x" listType="numbered">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="y" listType="numbered">YA</paragraph>' +
				'<paragraph listIndent="2" listItemId="a01" listType="numbered">B</paragraph>' +
				'<paragraph listIndent="3" listItemId="a00" listType="numbered">C[]</paragraph>'
			);
		} );

		it( 'should convert paragraphs to list items when pasting into a list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="x" listType="numbered">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="y" listType="numbered">Y[]</paragraph>'
			);

			const clipboard = editor.plugins.get( 'ClipboardPipeline' );

			clipboard.fire( 'inputTransformation', {
				content: _parseView( '<p>A</p><p>B</p>' )
			} );

			expect( _getModelData( model ) ).toBe(
				'<paragraph listIndent="0" listItemId="x" listType="numbered">X</paragraph>' +
				'<paragraph listIndent="1" listItemId="y" listType="numbered">YA</paragraph>' +
				'<paragraph listIndent="1" listItemId="a01" listType="numbered">B[]</paragraph>'
			);
		} );
	} );

	describe( 'drag integration', () => {
		it( 'should return a list item, when a whole list item was selected and dragged', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="000" listType="bulleted">[Foo bar.]</paragraph>'
			);

			const elements = Array.from( model.document.selection.getSelectedBlocks() );
			const firstElement = elements[ 0 ];
			const lastElement = elements[ elements.length - 1 ];
			const startPosition = model.createPositionBefore( firstElement );
			const endPosition = model.createPositionAfter( lastElement );
			const blockRange = model.createRange( startPosition, endPosition );
			const draggedRange = ModelLiveRange.fromRange( blockRange );

			const dataTransferMock = createDataTransfer();
			const draggedSelection = model.createSelection( draggedRange.toRange() );

			view.document.on( 'dragstart', evt => {
				evt.stop();
			} );

			view.document.on( 'clipboardOutput', ( evt, data ) => {
				expect( _stringifyView( data.content ) ).toBe(
					'<ul><li><p>Foo bar.</p></li></ul>'
				);
			} );

			clipboard._fireOutputTransformationEvent( dataTransferMock, draggedSelection, 'dragstart' );
		} );

		it( 'should return a list item, when a whole list item was selected and' +
			'end of selection is positioned in first place in next paragraph (triple click)', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="000" listType="bulleted">[Foo bar.</paragraph>' +
				'<paragraph>]</paragraph>'
			);

			const elements = Array.from( model.document.selection.getSelectedBlocks() );
			const firstElement = elements[ 0 ];
			const lastElement = elements[ elements.length - 1 ];
			const startPosition = model.createPositionBefore( firstElement );
			const endPosition = model.createPositionAfter( lastElement );
			const blockRange = model.createRange( startPosition, endPosition );
			const draggedRange = ModelLiveRange.fromRange( blockRange );

			const dataTransferMock = createDataTransfer();
			const draggedSelection = model.createSelection( draggedRange.toRange() );

			view.document.on( 'dragstart', evt => {
				evt.stop();
			} );

			view.document.on( 'clipboardOutput', ( evt, data ) => {
				expect( _stringifyView( data.content ) ).toBe(
					'<ul><li><p>Foo bar.</p></li></ul>'
				);
			} );

			clipboard._fireOutputTransformationEvent( dataTransferMock, draggedSelection, 'dragstart' );
		} );

		it( 'should return all selected content, even when end of selection is positioned in first place in next paragraph', () => {
			_setModelData( model,
				'<paragraph>[Foo bar.</paragraph>' +
				'<paragraph>]</paragraph>'
			);

			const elements = Array.from( model.document.selection.getSelectedBlocks() );
			const firstElement = elements[ 0 ];
			const lastElement = elements[ elements.length - 1 ];
			const startPosition = model.createPositionBefore( firstElement );
			const endPosition = model.createPositionAfter( lastElement );
			const blockRange = model.createRange( startPosition, endPosition );
			const draggedRange = ModelLiveRange.fromRange( blockRange );

			const dataTransferMock = createDataTransfer();
			const draggedSelection = model.createSelection( draggedRange.toRange() );

			view.document.on( 'dragstart', evt => {
				evt.stop();
			} );

			view.document.on( 'clipboardOutput', ( evt, data ) => {
				expect( _stringifyView( data.content ) ).toBe(
					'<p>Foo bar.</p><p></p>'
				);
			} );

			clipboard._fireOutputTransformationEvent( dataTransferMock, draggedSelection, 'dragstart' );
		} );
	} );

	function createDataTransfer() {
		const store = new Map();

		return {
			setData( type, data ) {
				store.set( type, data );
			},

			getData( type ) {
				return store.get( type );
			}
		};
	}
} );
