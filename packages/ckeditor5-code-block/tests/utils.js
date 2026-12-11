/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Model, _setModelData, _getModelData } from '@ckeditor/ckeditor5-engine';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';

import { CodeBlockEditing } from '../src/codeblockediting.js';
import { canBeCodeBlock, getTextNodeAtLineStart, highlightSelectedCodeBlocks } from '../src/utils.js';

describe( 'CodeBlock - utils', () => {
	describe( 'canBecomeCodeBlock()', () => {
		it( 'should not allow a root element to become a code block', () => {
			const model = new Model();
			const root = model.document.createRoot();

			const testResult = canBeCodeBlock( model.schema, root );

			expect( root.is( 'rootElement' ) ).toBe( true );
			expect( testResult ).toBe( false );
		} );

		it( 'should not allow a limit element to become a code block', () => {
			const model = new Model();
			const root = model.document.createRoot();

			model.schema.register( 'limitElement', { isObject: true } );

			model.change( writer => {
				const limitElement = writer.createElement( 'limitElement' );

				writer.insert( limitElement, root, 0 );
			} );

			const limitElement = root.getChild( 0 );

			const testResult = canBeCodeBlock( model.schema, limitElement );

			expect( model.schema.isLimit( limitElement ) ).toBe( true );
			expect( testResult ).toBe( false );
		} );

		it( 'should not allow an element to become a code block if it isnt allowed in parent', () => {
			const model = new Model();
			const root = model.document.createRoot();

			model.schema.register( 'container', { allowIn: '$root' } );
			model.schema.register( 'fooElement', { allowIn: 'container' } );
			model.schema.register( 'codeBlock', { } );

			let fooElement;
			let containerElement;

			model.change( writer => {
				containerElement = writer.createElement( 'container' );
				fooElement = writer.createElement( 'codeBlock' );

				writer.insert( containerElement, root, 0 );
				writer.insert( fooElement, containerElement, 0 );
			} );

			const testResult = canBeCodeBlock( model.schema, fooElement );

			expect( testResult ).toBe( false );
		} );

		it( 'should allow an element to become a code block if it is allowed in parent', () => {
			const model = new Model();
			const root = model.document.createRoot();

			model.schema.register( 'container', { allowIn: '$root' } );
			model.schema.register( 'fooElement', { allowIn: 'container' } );
			model.schema.register( 'codeBlock', { allowIn: 'container' } );

			let fooElement;
			let containerElement;

			model.change( writer => {
				containerElement = writer.createElement( 'container' );
				fooElement = writer.createElement( 'codeBlock' );

				writer.insert( containerElement, root, 0 );
				writer.insert( fooElement, containerElement, 0 );
			} );

			const testResult = canBeCodeBlock( model.schema, fooElement );

			expect( testResult ).toBe( true );
		} );
	} );

	describe( 'getTextNodeAtLineStart()', () => {
		let model;

		beforeEach( () => {
			model = new Model();
			model.document.createRoot();

			// Simplified schema.
			model.schema.register( 'codeBlock', { inheritAllFrom: '$block' } );
			model.schema.register( 'element', { inheritAllFrom: '$inlineObject', allowIn: 'codeBlock' } );
			model.schema.register( 'softBreak', { inheritAllFrom: '$inlineObject', allowIn: 'codeBlock' } );
		} );

		// Tests examples taken from `getTextNodeAtLineStart()` API docs.
		test(
			'<codeBlock>[]</codeBlock>',
			null
		);

		test(
			'<codeBlock>[]foobar</codeBlock>',
			'<codeBlock>[foobar]</codeBlock>'
		);

		test(
			'<codeBlock>foobar[]</codeBlock>',
			'<codeBlock>[foobar]</codeBlock>'
		);

		test(
			'<codeBlock>foo[]bar</codeBlock>',
			'<codeBlock>[foobar]</codeBlock>'
		);

		test(
			'<codeBlock>foo[]<softBreak></softBreak>bar</codeBlock>',
			'<codeBlock>[foo]<softBreak></softBreak>bar</codeBlock>'
		);

		test(
			'<codeBlock>foo<softBreak></softBreak>bar[]</codeBlock>',
			'<codeBlock>foo<softBreak></softBreak>[bar]</codeBlock>'
		);

		test(
			'<codeBlock>foo<softBreak></softBreak>b[]ar</codeBlock>',
			'<codeBlock>foo<softBreak></softBreak>[bar]</codeBlock>'
		);

		test(
			'<codeBlock>foo<softBreak></softBreak>[]bar</codeBlock>',
			'<codeBlock>foo<softBreak></softBreak>[bar]</codeBlock>'
		);

		test(
			'<codeBlock>[]<element></element></codeBlock>',
			null
		);

		test(
			'<codeBlock><element></element>[]</codeBlock>',
			null
		);

		test(
			'<codeBlock>foo[]<element></element></codeBlock>',
			'<codeBlock>[foo]<element></element></codeBlock>'
		);

		test(
			'<codeBlock>foo<element></element>[]</codeBlock>',
			'<codeBlock>[foo]<element></element></codeBlock>'
		);

		test(
			'<codeBlock>foo<element></element>bar[]</codeBlock>',
			'<codeBlock>[foo]<element></element>bar</codeBlock>'
		);

		test(
			'<codeBlock><element></element>bar[]</codeBlock>',
			null
		);

		test(
			'<codeBlock>foo<softBreak></softBreak>[]<softBreak></softBreak></codeBlock>',
			null
		);

		test(
			'<codeBlock>foo<softBreak></softBreak>[]<element></element></codeBlock>',
			null
		);

		test(
			'<codeBlock>foo<softBreak></softBreak><element></element>[]</codeBlock>',
			null
		);

		test(
			'<codeBlock>foo<softBreak></softBreak>bar<element></element>[]</codeBlock>',
			'<codeBlock>foo<softBreak></softBreak>[bar]<element></element></codeBlock>'
		);

		test(
			'<codeBlock>foo<softBreak></softBreak><element></element>ba[]r</codeBlock>',
			null
		);

		function test( input, output ) {
			it( `gets the text node at the line start for "${ input }"`, () => {
				_setModelData( model, input );

				const textNode = getTextNodeAtLineStart( model.document.selection.getFirstPosition(), model );

				if ( textNode ) {
					model.change( writer => {
						writer.setSelection( textNode, 'on' );
					} );
				}

				// When no output is expected, the test checks that no text node was found instead.
				const actualResult = output ? _getModelData( model ) : textNode;

				expect( actualResult ).toBe( output || null );
			} );
		}
	} );

	describe( 'highlightSelectedCodeBlocks()', () => {
		let editor, model, root, element;

		beforeEach( async () => {
			element = document.createElement( 'div' );
			document.body.appendChild( element );

			editor = await ClassicTestEditor.create( element, {
				plugins: [ CodeBlockEditing, Paragraph ]
			} );

			model = editor.model;
			root = model.document.getRoot();

			highlightSelectedCodeBlocks( editor, 'ck-test-selected' );

			editor.editing.view.document.isFocused = true;
		} );

		afterEach( async () => {
			element.remove();
			await editor.destroy();
		} );

		function getViewPreElements() {
			return Array.from( editor.editing.view.document.getRoot().getChildren() ).filter( child => child.is( 'element', 'pre' ) );
		}

		function getSelectedFlags() {
			return getViewPreElements().map( viewPreElement => viewPreElement.hasClass( 'ck-test-selected' ) );
		}

		it( 'should not be added while the editing view is not focused', () => {
			editor.editing.view.document.isFocused = false;

			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			expect( getSelectedFlags() ).toEqual( [ false ] );
		} );

		it( 'should be removed when the editing view loses the focus and added again when it gets the focus', () => {
			const { view } = editor.editing;

			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			// The focus observer changes the view after it changes the focus.
			view.document.isFocused = false;
			view.change( () => {} );
			expect( getSelectedFlags() ).toEqual( [ false ] );

			view.document.isFocused = true;
			view.change( () => {} );
			expect( getSelectedFlags() ).toEqual( [ true ] );
		} );

		it( 'should not change the view when the focus changes, but wait for the change that the focus observer makes', () => {
			const { view } = editor.editing;

			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			const changeSpy = vi.spyOn( view, 'change' );

			view.document.isFocused = false;

			expect( changeSpy ).not.toHaveBeenCalled();
			expect( getSelectedFlags() ).toEqual( [ true ] );
		} );

		it( 'should not check the selection on a change of the view that follows no model change', () => {
			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			const getSelectedBlocksSpy = vi.spyOn( model.document.selection, 'getSelectedBlocks' );

			editor.editing.view.change( writer => {
				writer.setAttribute( 'data-foo', 'bar', editor.editing.view.document.getRoot() );
			} );

			expect( getSelectedBlocksSpy ).not.toHaveBeenCalled();
			expect( getSelectedFlags() ).toEqual( [ true ] );
		} );

		it( 'should be added to the code block with the selection', () => {
			_setModelData( model,
				'<codeBlock language="plaintext">foo</codeBlock><codeBlock language="plaintext">b[]ar</codeBlock>'
			);

			expect( getSelectedFlags() ).toEqual( [ false, true ] );
		} );

		it( 'should be added to all code blocks in the selection', () => {
			_setModelData( model,
				'<codeBlock language="plaintext">f[oo</codeBlock>' +
				'<paragraph>bar</paragraph>' +
				'<codeBlock language="plaintext">b]az</codeBlock>'
			);

			expect( getSelectedFlags() ).toEqual( [ true, true ] );
		} );

		it( 'should move with the selection', () => {
			_setModelData( model,
				'<codeBlock language="plaintext">f[]oo</codeBlock>' +
				'<paragraph>bar</paragraph>' +
				'<codeBlock language="plaintext">baz</codeBlock>'
			);

			model.change( writer => writer.setSelection( root.getChild( 2 ), 0 ) );
			expect( getSelectedFlags() ).toEqual( [ false, true ] );

			model.change( writer => writer.setSelection( root.getChild( 1 ), 0 ) );
			expect( getSelectedFlags() ).toEqual( [ false, false ] );
		} );

		it( 'should stay on the code block while typing in it', () => {
			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			model.change( writer => writer.insertText( 'x', model.document.selection.getFirstPosition() ) );

			expect( getSelectedFlags() ).toEqual( [ true ] );
		} );

		it( 'should not be added to the data', () => {
			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			expect( editor.getData() ).toBe( '<pre><code class="language-plaintext">foo</code></pre>' );
		} );

		it( 'should not be added when the code block was converted to a different view structure', () => {
			editor.editing.downcastDispatcher.on( 'insert:codeBlock', ( evt, data, conversionApi ) => {
				if ( !conversionApi.consumable.consume( data.item, 'insert' ) ) {
					return;
				}

				const div = conversionApi.writer.createContainerElement( 'div' );

				conversionApi.writer.insert( conversionApi.mapper.toViewPosition( model.createPositionBefore( data.item ) ), div );
				conversionApi.mapper.bindElements( data.item, div );
			}, { priority: 'high' } );

			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			expect( editor.editing.view.document.getRoot().getChild( 0 ).hasClass( 'ck-test-selected' ) ).toBe( false );
		} );
	} );
} );
