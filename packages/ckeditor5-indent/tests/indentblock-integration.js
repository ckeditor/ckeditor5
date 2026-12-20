/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { VirtualTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/virtualtesteditor.js';
import { _getModelData, _getViewData, _setModelData } from '@ckeditor/ckeditor5-engine';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { HeadingEditing } from '@ckeditor/ckeditor5-heading';
import { TableEditing } from '@ckeditor/ckeditor5-table';
import { ImageBlockEditing } from '@ckeditor/ckeditor5-image';
import { CodeBlockEditing } from '@ckeditor/ckeditor5-code-block';

import { IndentEditing } from '../src/indentediting.js';
import { IndentBlock } from '../src/indentblock.js';

describe( 'IndentBlock - integration', () => {
	let editor, doc;

	afterEach( () => {
		if ( editor ) {
			return editor.destroy();
		}
	} );

	describe( 'with paragraph', () => {
		beforeEach( () => {
			return createTestEditor( { indentBlock: { offset: 50, unit: 'px' } } )
				.then( newEditor => {
					editor = newEditor;
					doc = editor.model.document;
				} );
		} );

		it( 'should work with paragraph set', () => {
			editor.setData( '<p style="margin-left:50px">foo</p>' );

			const paragraph = doc.getRoot().getChild( 0 );

			expect( paragraph.hasAttribute( 'blockIndent' ) ).toBe( true );
			expect( paragraph.getAttribute( 'blockIndent' ) ).toEqual( '50px' );

			expect( editor.getData() ).toEqual( '<p style="margin-left:50px;">foo</p>' );
			expect( _getViewData( editor.editing.view, { withoutSelection: true } ) )
				.toEqual( '<p style="margin-left:50px">foo</p>' );
		} );
	} );

	describe( 'with heading', () => {
		beforeEach( () => {
			return createTestEditor( {
				plugins: [ Paragraph, HeadingEditing, IndentEditing, IndentBlock ],
				indentBlock: { offset: 50, unit: 'px' }
			} ).then( newEditor => {
				editor = newEditor;
				doc = editor.model.document;
			} );
		} );

		it( 'should work with default headings set', () => {
			editor.setData( '<p style="margin-left:50px">foo</p>' );

			const paragraph = doc.getRoot().getChild( 0 );

			expect( paragraph.hasAttribute( 'blockIndent' ) ).toBe( true );
			expect( paragraph.getAttribute( 'blockIndent' ) ).toEqual( '50px' );

			expect( editor.getData() ).toEqual( '<p style="margin-left:50px;">foo</p>' );
			expect( _getViewData( editor.editing.view, { withoutSelection: true } ) )
				.toEqual( '<p style="margin-left:50px">foo</p>' );
		} );
	} );

	// https://github.com/ckeditor/ckeditor5/issues/8177
	describe( 'with custom heading', () => {
		beforeEach( () => {
			return createTestEditor( {
				plugins: [ Paragraph, HeadingEditing, IndentEditing, IndentBlock ],
				indentBlock: { offset: 50, unit: 'px' },
				heading: {
					options: [
						{ model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
						{ model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
						{ model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
						{
							model: 'headingFancy',
							view: {
								name: 'h2',
								classes: 'fancy'
							},
							title: 'Heading 2 (fancy)',
							class: 'ck-heading_heading2_fancy',
							converterPriority: 'high'
						}
					]
				}
			} ).then( newEditor => {
				editor = newEditor;
				doc = editor.model.document;
			} );
		} );

		it( 'should work with custom (user defined) headings', () => {
			editor.setData( '<h2 class="fancy" style="margin-left:150px">foo</h2>' );

			const customHeading = doc.getRoot().getChild( 0 );

			expect( customHeading.hasAttribute( 'blockIndent' ) ).toBe( true );
			expect( customHeading.getAttribute( 'blockIndent' ) ).toEqual( '150px' );

			expect( editor.getData() ).toEqual( '<h2 class="fancy" style="margin-left:150px;">foo</h2>' );
			expect( _getViewData( editor.editing.view, { withoutSelection: true } ) )
				.toEqual( '<h2 class="fancy" style="margin-left:150px">foo</h2>' );
		} );
	} );

	// https://github.com/ckeditor/ckeditor5/issues/2359
	it( 'should work with paragraphs regardless of plugin order', () => {
		return createTestEditor( {
			plugins: [ IndentEditing, IndentBlock, Paragraph, HeadingEditing ],
			indentBlock: { offset: 50, unit: 'px' }
		} ).then( newEditor => {
			editor = newEditor;
			doc = editor.model.document;

			editor.setData( '<p style="margin-left:50px">foo</p>' );

			const paragraph = doc.getRoot().getChild( 0 );

			expect( paragraph.hasAttribute( 'blockIndent' ) ).toBe( true );
		} );
	} );

	describe( 'with block objects (table and imageBlock)', () => {
		let model;

		describe( 'using offset', () => {
			beforeEach( async () => {
				editor = await createTestEditor( {
					plugins: [ Paragraph, TableEditing, ImageBlockEditing, CodeBlockEditing, IndentEditing, IndentBlock ],
					indentBlock: { offset: 50, unit: 'px' }
				} );

				model = editor.model;
				doc = model.document;
			} );

			it( 'should allow blockIndent attribute on $blockObject, table, and imageBlock in schema', () => {
				expect( model.schema.checkAttribute( [ '$blockObject' ], 'blockIndent' ) ).toBe( true );
				expect( model.schema.checkAttribute( [ 'table' ], 'blockIndent' ) ).toBe( true );
				expect( model.schema.checkAttribute( [ 'imageBlock' ], 'blockIndent' ) ).toBe( true );
			} );

			it( 'should indent and outdent an entirely selected table and downcast to the outer figure wrapper', () => {
				_setModelData( model, '[<table><tableRow><tableCell><paragraph>foo</paragraph></tableCell></tableRow></table>]' );

				expect( editor.commands.get( 'indentBlock' ).isEnabled ).toBe( true );
				expect( editor.commands.get( 'outdentBlock' ).isEnabled ).toBe( false );

				editor.execute( 'indentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'[<table blockIndent="50px"><tableRow><tableCell><paragraph>foo</paragraph></tableCell></tableRow></table>]'
				);
				expect( editor.getData() ).toEqual(
					'<figure class="table" style="margin-left:50px;"><table><tbody><tr><td>foo</td></tr></tbody></table></figure>'
				);
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toMatch(
					/^<figure class="[^"]*table[^"]*"[^>]*style="margin-left:50px"[^>]*>/
				);

				expect( editor.commands.get( 'outdentBlock' ).isEnabled ).toBe( true );

				editor.execute( 'outdentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'[<table><tableRow><tableCell><paragraph>foo</paragraph></tableCell></tableRow></table>]'
				);
				expect( editor.getData() ).toEqual(
					'<figure class="table"><table><tbody><tr><td>foo</td></tr></tbody></table></figure>'
				);
			} );

			it( 'should upcast table indentation from figure.table to the model', () => {
				editor.setData(
					'<figure class="table" style="margin-left:50px;"><table><tbody><tr><td>foo</td></tr></tbody></table></figure>'
				);

				const table = doc.getRoot().getChild( 0 );

				expect( table.name ).toBe( 'table' );
				expect( table.getAttribute( 'blockIndent' ) ).toBe( '50px' );
				expect( editor.getData() ).toEqual(
					'<figure class="table" style="margin-left:50px;"><table><tbody><tr><td>foo</td></tr></tbody></table></figure>'
				);
			} );

			it( 'should indent a paragraph inside a table without indenting the table', () => {
				_setModelData( model, '<table><tableRow><tableCell><paragraph>f[]oo</paragraph></tableCell></tableRow></table>' );

				expect( editor.commands.get( 'indentBlock' ).isEnabled ).toBe( true );

				editor.execute( 'indentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'<table><tableRow><tableCell><paragraph blockIndent="50px">f[]oo</paragraph></tableCell></tableRow></table>'
				);
				expect( editor.getData() ).toEqual(
					'<figure class="table"><table><tbody><tr><td>' +
						'<p style="margin-left:50px;">foo</p>' +
					'</td></tr></tbody></table></figure>'
				);
			} );

			it( 'should indent and outdent an entirely selected block image', () => {
				_setModelData( model, '[<imageBlock src="/assets/sample.png"></imageBlock>]' );

				expect( editor.commands.get( 'indentBlock' ).isEnabled ).toBe( true );
				expect( editor.commands.get( 'outdentBlock' ).isEnabled ).toBe( false );

				editor.execute( 'indentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'[<imageBlock blockIndent="50px" src="/assets/sample.png"></imageBlock>]'
				);
				expect( editor.getData() ).toEqual(
					'<figure class="image" style="margin-left:50px;"><img src="/assets/sample.png"></figure>'
				);
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toMatch(
					/^<figure class="[^"]*image[^"]*"[^>]*style="margin-left:50px"[^>]*>/
				);

				expect( editor.commands.get( 'outdentBlock' ).isEnabled ).toBe( true );

				editor.execute( 'outdentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'[<imageBlock src="/assets/sample.png"></imageBlock>]'
				);
				expect( editor.getData() ).toEqual(
					'<figure class="image"><img src="/assets/sample.png"></figure>'
				);
			} );

			it( 'should round-trip block image indentation through upcast and downcast', () => {
				editor.setData(
					'<figure class="image" style="margin-left:100px;"><img src="/assets/sample.png" alt="alt"></figure>'
				);

				const imageBlock = doc.getRoot().getChild( 0 );

				expect( imageBlock.name ).toBe( 'imageBlock' );
				expect( imageBlock.getAttribute( 'blockIndent' ) ).toBe( '100px' );
				expect( editor.getData() ).toEqual(
					'<figure class="image" style="margin-left:100px;"><img src="/assets/sample.png" alt="alt"></figure>'
				);
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toMatch(
					/^<figure class="[^"]*image[^"]*"[^>]*style="margin-left:100px"[^>]*>/
				);
			} );

			it( 'should handle mixed selections including non-indentable blocks and update command enabled states', () => {
				_setModelData( model,
					'<codeBlock language="plaintext">f[oo</codeBlock>' +
					'<table><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>' +
					'<paragraph>b]az</paragraph>'
				);

				const indentCommand = editor.commands.get( 'indentBlock' );
				const outdentCommand = editor.commands.get( 'outdentBlock' );

				expect( indentCommand.isEnabled ).toBe( true );
				expect( outdentCommand.isEnabled ).toBe( false );

				editor.execute( 'indentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'<codeBlock language="plaintext">f[oo</codeBlock>' +
					'<table blockIndent="50px"><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>' +
					'<paragraph blockIndent="50px">b]az</paragraph>'
				);
				expect( outdentCommand.isEnabled ).toBe( true );

				// Mixed selection where first block is unindented and second is indented.
				_setModelData( model,
					'<paragraph>f[oo</paragraph>' +
					'<imageBlock blockIndent="50px" src="/assets/sample.png"></imageBlock>]'
				);

				expect( outdentCommand.isEnabled ).toBe( true );

				editor.execute( 'outdentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'<paragraph>f[oo</paragraph>' +
					'<imageBlock src="/assets/sample.png"></imageBlock>]'
				);
				expect( outdentCommand.isEnabled ).toBe( false );
			} );

			it( 'should outdent only indented blocks in a mixed selection of table and paragraph', () => {
				_setModelData( model,
					'[<table><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>' +
					'<paragraph blockIndent="50px">b]az</paragraph>'
				);

				const outdentCommand = editor.commands.get( 'outdentBlock' );

				expect( outdentCommand.isEnabled ).toBe( true );

				editor.execute( 'outdentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'[<table><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>' +
					'<paragraph>b]az</paragraph>'
				);
				expect( outdentCommand.isEnabled ).toBe( false );
			} );
		} );

		describe( 'using classes', () => {
			beforeEach( async () => {
				editor = await createTestEditor( {
					plugins: [ Paragraph, TableEditing, ImageBlockEditing, IndentEditing, IndentBlock ],
					indentBlock: {
						classes: [ 'indent-1', 'indent-2' ]
					}
				} );

				model = editor.model;
				doc = model.document;
			} );

			it( 'should indent, outdent, upcast, and downcast table and imageBlock using classes', () => {
				editor.setData(
					'<figure class="table indent-1"><table><tbody><tr><td>foo</td></tr></tbody></table></figure>' +
					'<figure class="image indent-1"><img src="/assets/sample.png"></figure>'
				);

				const table = doc.getRoot().getChild( 0 );
				const imageBlock = doc.getRoot().getChild( 1 );

				expect( table.getAttribute( 'blockIndent' ) ).toBe( 'indent-1' );
				expect( imageBlock.getAttribute( 'blockIndent' ) ).toBe( 'indent-1' );

				model.change( writer => {
					writer.setSelection( model.createRangeOn( table ).getJoined( model.createRangeOn( imageBlock ) ) );
				} );

				editor.execute( 'indentBlock' );

				expect( table.getAttribute( 'blockIndent' ) ).toBe( 'indent-2' );
				expect( imageBlock.getAttribute( 'blockIndent' ) ).toBe( 'indent-2' );
				expect( editor.commands.get( 'indentBlock' ).isEnabled ).toBe( false );
				expect( editor.getData() ).toEqual(
					'<figure class="table indent-2"><table><tbody><tr><td>foo</td></tr></tbody></table></figure>' +
					'<figure class="image indent-2"><img src="/assets/sample.png"></figure>'
				);

				editor.execute( 'outdentBlock' );

				expect( table.getAttribute( 'blockIndent' ) ).toBe( 'indent-1' );
				expect( imageBlock.getAttribute( 'blockIndent' ) ).toBe( 'indent-1' );
				expect( editor.commands.get( 'indentBlock' ).isEnabled ).toBe( true );
			} );

			it( 'should enable indentBlock in mixed selection when first block is at max class and second is not', () => {
				_setModelData( model,
					'<paragraph blockIndent="indent-2">f[oo</paragraph>' +
					'<table><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>]'
				);

				const indentCommand = editor.commands.get( 'indentBlock' );

				expect( indentCommand.isEnabled ).toBe( true );

				editor.execute( 'indentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'<paragraph blockIndent="indent-2">f[oo</paragraph>' +
					'<table blockIndent="indent-1"><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>]'
				);
			} );

			it( 'should outdent only indented blocks in a mixed selection of table and paragraph', () => {
				_setModelData( model,
					'[<table blockIndent="indent-2"><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>' +
					'<paragraph>b]az</paragraph>'
				);

				const outdentCommand = editor.commands.get( 'outdentBlock' );

				expect( outdentCommand.isEnabled ).toBe( true );

				editor.execute( 'outdentBlock' );

				expect( _getModelData( model ) ).toEqual(
					'[<table blockIndent="indent-1"><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>' +
					'<paragraph>b]az</paragraph>'
				);
			} );
		} );
	} );

	function createTestEditor( extraConfig = {} ) {
		return VirtualTestEditor
			.create( Object.assign( {
				plugins: [ Paragraph, IndentEditing, IndentBlock ]
			}, extraConfig ) );
	}
} );
