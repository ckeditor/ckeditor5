/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { _getModelData, _setModelData, _getViewData } from '@ckeditor/ckeditor5-engine';
import { getCode, env } from '@ckeditor/ckeditor5-utils';
import { VirtualTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/virtualtesteditor.js';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { BoldEditing, StrikethroughEditing, ItalicEditing } from '@ckeditor/ckeditor5-basic-styles';
import { LinkEditing } from '@ckeditor/ckeditor5-link';
import { Typing } from '@ckeditor/ckeditor5-typing';
import { SelectAllEditing } from '@ckeditor/ckeditor5-select-all';
import { ImageInlineEditing, InsertImageCommand } from '@ckeditor/ckeditor5-image';

import { ClipboardPipeline, DragDrop } from '@ckeditor/ckeditor5-clipboard';
import { Table, TableEditing } from '@ckeditor/ckeditor5-table';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';

import { RestrictedEditingModeEditing } from './../src/restrictededitingmodeediting.js';
import { RestrictedEditingModeNavigationCommand } from '../src/restrictededitingmodenavigationcommand.js';
import { BlockQuoteEditing } from '@ckeditor/ckeditor5-block-quote';
import { Command } from '@ckeditor/ckeditor5-core';

describe( 'RestrictedEditingModeEditing', () => {
	let editor, model;

	describe( 'plugin', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( { plugins: [ RestrictedEditingModeEditing, ClipboardPipeline, SelectAllEditing ] } );
		} );

		afterEach( async () => {
			await editor.destroy();
		} );

		it( 'should be named', () => {
			expect( RestrictedEditingModeEditing.pluginName ).toEqual( 'RestrictedEditingModeEditing' );
		} );

		it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
			expect( RestrictedEditingModeEditing.isOfficialPlugin ).toBe( true );
		} );

		it( 'should have `isPremiumPlugin` static flag set to `true`', () => {
			expect( RestrictedEditingModeEditing.isPremiumPlugin ).toBe( true );
		} );

		it( 'should have `licenseFeatureCode` static flag set to `RED`', () => {
			expect( RestrictedEditingModeEditing.licenseFeatureCode ).toEqual( 'RED' );
		} );

		it( 'should be loaded', () => {
			expect( editor.plugins.get( RestrictedEditingModeEditing ) ).to.be.instanceOf( RestrictedEditingModeEditing );
		} );

		it( 'root should have "ck-restricted-editing_mode_restricted" class', () => {
			for ( const root of editor.editing.view.document.roots ) {
				expect( root.hasClass( 'ck-restricted-editing_mode_restricted' ) ).toBe( true );
			}
		} );

		it( 'adds a "goToPreviousRestrictedEditingException" command', () => {
			expect( editor.commands.get( 'goToPreviousRestrictedEditingException' ) )
				.to.be.instanceOf( RestrictedEditingModeNavigationCommand );
		} );

		it( 'adds a "goToNextRestrictedEditingException" command', () => {
			expect(
				editor.commands.get( 'goToNextRestrictedEditingException' )
			).to.be.instanceOf( RestrictedEditingModeNavigationCommand );
		} );
	} );

	describe( 'enabling commands', () => {
		let plugin, firstParagraph;

		class FakeCommand extends Command {
			constructor( editor, affectsData = true ) {
				super( editor );
				this.affectsData = affectsData;
			}

			refresh() {
				this.isEnabled = true;
			}
		}

		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, RestrictedEditingModeEditing, ClipboardPipeline ],
				restrictedEditing: {
					allowedCommands: [ 'allowedCommand' ]
				}
			} );
			model = editor.model;

			plugin = editor.plugins.get( RestrictedEditingModeEditing );

			editor.commands.add( 'regularCommand', new FakeCommand( editor ) );
			editor.commands.add( 'allowedCommand', new FakeCommand( editor ) );
			editor.commands.add( 'commandNotAffectingData', new FakeCommand( editor, false ) );

			_setModelData( editor.model, '<paragraph>[]foo bar baz qux</paragraph>' );

			firstParagraph = model.document.getRoot().getChild( 0 );

			addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );
		} );

		it( 'command not allowed in exception marker should always be disabled', () => {
			const command = editor.commands.get( 'regularCommand' );

			expect( command.isEnabled ).toBe( false );

			moveIntoExceptionMarker();

			expect( command.isEnabled ).toBe( false );

			moveOutOfExceptionMarker();

			expect( command.isEnabled ).toBe( false );
		} );

		it( 'command allowed in exception marker should be enabled in it', () => {
			const command = editor.commands.get( 'allowedCommand' );

			expect( command.isEnabled ).toBe( false );

			moveIntoExceptionMarker();

			expect( command.isEnabled ).toBe( true );

			moveOutOfExceptionMarker();

			expect( command.isEnabled ).toBe( false );
		} );

		it( 'command not affecting data should always be enabled', () => {
			const command = editor.commands.get( 'commandNotAffectingData' );

			expect( command.isEnabled ).toBe( true );

			moveIntoExceptionMarker();

			expect( command.isEnabled ).toBe( true );

			moveOutOfExceptionMarker();

			expect( command.isEnabled ).toBe( true );
		} );

		it( 'command explicitly enabled should always be enabled', () => {
			const command = editor.commands.get( 'regularCommand' );

			expect( command.isEnabled ).toBe( false );

			plugin.enableCommand( 'regularCommand' );

			expect( command.isEnabled ).toBe( true );

			moveIntoExceptionMarker();

			expect( command.isEnabled ).toBe( true );

			moveOutOfExceptionMarker();

			expect( command.isEnabled ).toBe( true );
		} );

		function moveIntoExceptionMarker() {
			model.change( writer => {
				writer.setSelection( firstParagraph, 4 );
			} );
		}

		function moveOutOfExceptionMarker() {
			model.change( writer => {
				writer.setSelection( firstParagraph, 1 );
			} );
		}
	} );

	describe( 'conversion', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, TableEditing, RestrictedEditingModeEditing, ImageInlineEditing, ClipboardPipeline ]
			} );
			model = editor.model;
		} );

		afterEach( async () => {
			await editor.destroy();
		} );

		describe( 'upcast', () => {
			it( 'should convert <span class="restricted-editing-exception"> to marker', () => {
				editor.setData( '<p>foo <span class="restricted-editing-exception">bar</span> baz</p>' );

				expect( model.markers.has( 'restrictedEditingException:inline:1' ) ).toBe( true );

				assertMarkerRangePaths( [ 0, 4 ], [ 0, 7 ], 'inline:1' );
			} );

			it( 'should convert multiple <span class="restricted-editing-exception">', () => {
				editor.setData(
					'<p>foo <span class="restricted-editing-exception">bar</span> baz</p>' +
					'<p>ABCDEF<span class="restricted-editing-exception">GHIJK</span>LMNOPQRST</p>'
				);

				expect( model.markers.has( 'restrictedEditingException:inline:1' ) ).toBe( true );
				expect( model.markers.has( 'restrictedEditingException:inline:2' ) ).toBe( true );

				// Data for the first marker is the same as in previous tests so no need to test it again.
				assertMarkerRangePaths( [ 1, 6 ], [ 1, 11 ], 'inline:2' );
			} );

			it( 'should convert <span class="restricted-editing-exception"> inside table to marker', () => {
				editor.setData(
					'<figure class="table">' +
						'<table><tbody><tr><td><span class="restricted-editing-exception">bar</span></td></tr></tbody></table>' +
					'</figure>'
				);

				expect( model.markers.has( 'restrictedEditingException:inline:1' ) ).toBe( true );

				const marker = model.markers.get( 'restrictedEditingException:inline:1' );

				expect( marker.getStart().path ).toEqual( [ 0, 0, 0, 0, 0 ] );
				expect( marker.getEnd().path ).toEqual( [ 0, 0, 0, 0, 3 ] );
			} );

			it( 'should not convert other <span> elements', () => {
				editor.setData( '<p>foo <span class="foo bar">bar</span> baz</p>' );

				expect( model.markers.has( 'restrictedEditingException:inline:1' ) ).toBe( false );
			} );

			it( 'should remove previous `restrictedEditingException` markers before setting new ones', () => {
				editor.setData(
					'<figure class="table">' +
						'<table><tbody><tr><td><span class="restricted-editing-exception">bar</span></td></tr></tbody></table>' +
					'</figure>'
				);

				expect( model.markers.has( 'restrictedEditingException:inline:1' ) ).toBe( true );
				expect( model.markers.has( 'restrictedEditingException:inline:2' ) ).toBe( false );

				editor.setData(
					'<figure class="table">' +
						'<table><tbody><tr><td><span class="restricted-editing-exception">bar</span></td></tr></tbody></table>' +
					'</figure>'
				);

				expect( model.markers.has( 'restrictedEditingException:inline:1' ) ).toBe( false );
				expect( model.markers.has( 'restrictedEditingException:inline:2' ) ).toBe( true );
			} );
		} );

		describe( 'downcast', () => {
			it( 'should convert model marker to <span>', () => {
				_setModelData( model, '<paragraph>foo bar baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				const expectedView = '<p>foo <span class="restricted-editing-exception">bar</span> baz</p>';
				expect( editor.getData() ).toEqual( expectedView );
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toEqual( expectedView );
			} );

			it( 'should convert collapsed model marker to <span>', () => {
				_setModelData( model, '<paragraph>foo bar baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 4 ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				expect( editor.getData() ).toEqual( '<p>foo <span class="restricted-editing-exception"></span>bar baz</p>' );
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toEqual(
					'<p>foo <span class="restricted-editing-exception restricted-editing-exception_collapsed"></span>bar baz</p>'
				);
			} );

			it( 'converted <span> should be the outermost attribute element', () => {
				editor.conversion.for( 'downcast' ).attributeToElement( { model: 'bold', view: 'b' } );
				_setModelData( model, '<paragraph><$text bold="true">foo bar baz</$text></paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 0 ), writer.createPositionAt( paragraph, 'end' ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				expect( editor.getData() ).toEqual( '<p><span class="restricted-editing-exception"><b>foo bar baz</b></span></p>' );
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toEqual( '<p>' +
						'<span class="restricted-editing-exception restricted-editing-exception_selected"><b>foo bar baz</b></span>' +
					'</p>' );
			} );

			it( 'converted <span> should be the outermost attribute element (inside table)', () => {
				editor.conversion.for( 'downcast' ).attributeToElement( { model: 'bold', view: 'b' } );
				_setModelData( model,
					'<table><tableRow><tableCell>' +
					'<paragraph><$text bold="true">foo bar baz</$text></paragraph>' +
					'</tableCell></tableRow></table>'
				);

				const paragraph = model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ).getChild( 0 );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 0 ), writer.createPositionAt( paragraph, 'end' ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				expect( editor.getData() ).toEqual( '<figure class="table"><table><tbody><tr><td>' +
					'<span class="restricted-editing-exception"><b>foo bar baz</b></span>' +
					'</td></tr></tbody></table></figure>' );
				expect(
					_getViewData( editor.editing.view, { withoutSelection: true } )
				).toEqual( '<figure class="ck-widget ck-widget_with-selection-handle table" contenteditable="false">' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<table><tbody><tr><td class="ck-editor__editable ck-editor__nested-editable" contenteditable="true" ' +
					'tabindex="-1">' +
					'<span class="ck-table-bogus-paragraph"><span class="restricted-editing-exception"><b>foo bar baz</b></span></span>' +
					'</td></tr></tbody></table>' +
					'</figure>' );
			} );

			it( 'inline image should not split span between text nodes', () => {
				_setModelData( model, '<paragraph>foo <imageInline src="assets/sample.png"></imageInline> baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRangeIn( paragraph ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				expect( editor.getData() )
					.toEqual( '<p><span class="restricted-editing-exception">foo <img src="assets/sample.png">baz</span></p>' );
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toEqual( '<p>' +
						'<span class="restricted-editing-exception restricted-editing-exception_selected">' +
							'foo' +
								' <span class="ck-widget image-inline" contenteditable="false"><img src="assets/sample.png"></img></span>' +
							'baz' +
						'</span>' +
					'</p>' );
			} );

			it( 'inline image should not split span between text nodes (inline image at start)', () => {
				_setModelData( model, '<paragraph><imageInline src="assets/sample.png"></imageInline>foo baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRangeIn( paragraph ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				expect( editor.getData() )
					.toEqual( '<p><span class="restricted-editing-exception"><img src="assets/sample.png">foo baz</span></p>' );
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toEqual( '<p>' +
						'<span class="restricted-editing-exception restricted-editing-exception_selected">' +
							'<span class="ck-widget image-inline" contenteditable="false"><img src="assets/sample.png"></img></span>' +
							'foo ' +
							'baz' +
						'</span>' +
					'</p>' );
			} );

			it( 'inline image should not split span between text nodes (inline image at the end)', () => {
				_setModelData( model, '<paragraph>foo baz<imageInline src="assets/sample.png"></imageInline></paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRangeIn( paragraph ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				expect( editor.getData() )
					.toEqual( '<p><span class="restricted-editing-exception">foo baz<img src="assets/sample.png"></span></p>' );
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toEqual( '<p>' +
						'<span class="restricted-editing-exception restricted-editing-exception_selected">' +
							'foo ' +
							'baz' +
							'<span class="ck-widget image-inline" contenteditable="false"><img src="assets/sample.png"></img></span>' +
						'</span>' +
					'</p>' );
			} );

			it( 'should be possible to override marker conversion', () => {
				editor.conversion.for( 'downcast' ).add( dispatcher => {
					dispatcher.on( 'addMarker:restrictedEditingException', ( evt, data, conversionApi ) => {
						if ( !data.item || data.item.is( 'selection' ) || !conversionApi.schema.isInline( data.item ) ) {
							return;
						}

						if ( !conversionApi.consumable.consume( data.item, evt.name ) ) {
							return;
						}

						const viewWriter = conversionApi.writer;
						const viewElement = viewWriter.createAttributeElement(
							'span',
							{
								class: 'restricted-editing-custom-exception'
							},
							{
								id: data.markerName,
								priority: -10
							}
						);

						const viewRange = conversionApi.mapper.toViewRange( data.range );
						const rangeAfterWrap = viewWriter.wrap( viewRange, viewElement );

						for ( const element of rangeAfterWrap.getItems() ) {
							if ( element.is( 'attributeElement' ) && element.isSimilar( viewElement ) ) {
								conversionApi.mapper.bindElementToMarker( element, data.markerName );

								// One attribute element is enough, because all of them are bound together by the view writer.
								// Mapper uses this binding to get all the elements no matter how many of them are registered in the mapper.
								break;
							}
						}
					}, { priority: 'high' } );
				} );

				_setModelData( model, '<paragraph>foo bar baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRangeIn( paragraph ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				expect( editor.getData() ).toEqual( '<p><span class="restricted-editing-custom-exception">foo bar baz</span></p>' );
				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toEqual(
					'<p><span class="restricted-editing-custom-exception restricted-editing-exception_selected">foo bar baz</span></p>'
				);
			} );
		} );

		describe( 'flattening exception markers', () => {
			it( 'should fix non-flat marker range (start is higher in tree)', () => {
				_setModelData( model, '<table><tableRow><tableCell><paragraph>foo bar baz</paragraph></tableCell></tableRow></table>' );
				const tableCell = model.document.getRoot().getNodeByPath( [ 0, 0, 0 ] );
				const paragraph = model.document.getRoot().getNodeByPath( [ 0, 0, 0, 0 ] );

				model.change( writer => {
					writer.addMarker( `restrictedEditingException:inline:${ 1 }`, {
						range: writer.createRange(
							writer.createPositionAt( paragraph, 0 ),
							writer.createPositionAt( tableCell, 'end' )
						),
						usingOperation: true,
						affectsData: true
					} );
				} );

				const marker = model.markers.get( 'restrictedEditingException:inline:1' );

				expect( marker.getStart().parent ).toEqual( marker.getEnd().parent );
				expect( marker.getStart().path ).toEqual( [ 0, 0, 0, 0, 0 ] );
				expect( marker.getEnd().path ).toEqual( [ 0, 0, 0, 0, 11 ] );
			} );

			it( 'should fix non-flat marker range (end is higher in tree)', () => {
				_setModelData( model, '<table><tableRow><tableCell><paragraph>foo bar baz</paragraph></tableCell></tableRow></table>' );
				const tableCell = model.document.getRoot().getNodeByPath( [ 0, 0, 0 ] );
				const paragraph = model.document.getRoot().getNodeByPath( [ 0, 0, 0, 0 ] );

				model.change( writer => {
					writer.addMarker( `restrictedEditingException:inline:${ 1 }`, {
						range: writer.createRange(
							writer.createPositionAt( tableCell, 0 ),
							writer.createPositionAt( paragraph, 'end' )
						),
						usingOperation: true,
						affectsData: true
					} );
				} );

				const marker = model.markers.get( 'restrictedEditingException:inline:1' );

				expect( marker.getStart().parent ).toEqual( marker.getEnd().parent );
				expect( marker.getStart().path ).toEqual( [ 0, 0, 0, 0, 0 ] );
				expect( marker.getEnd().path ).toEqual( [ 0, 0, 0, 0, 11 ] );
			} );
		} );
	} );

	describe( 'editing behavior', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( { plugins: [
				Paragraph, Typing, RestrictedEditingModeEditing, ClipboardPipeline, ImageInlineEditing
			] } );
			model = editor.model;
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should keep markers in the view when editable region is edited', () => {
			_setModelData( model,
				'<paragraph>foo bar baz</paragraph>' +
				'<paragraph>xxx y[]yy zzz</paragraph>'
			);

			const firstParagraph = model.document.getRoot().getChild( 0 );
			const secondParagraph = model.document.getRoot().getChild( 1 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( firstParagraph, 4 ), writer.createPositionAt( firstParagraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
				writer.addMarker( 'restrictedEditingException:inline:2', {
					range: writer.createRange(
						writer.createPositionAt( secondParagraph, 4 ),
						writer.createPositionAt( secondParagraph, 7 )
					),
					usingOperation: true,
					affectsData: true
				} );
			} );

			model.change( writer => {
				model.insertContent( writer.createText( 'R', model.document.selection.getAttributes() ) );
			} );

			expect( editor.getData() ).toEqual( '<p>foo <span class="restricted-editing-exception">bar</span> baz</p>' +
				'<p>xxx <span class="restricted-editing-exception">yRyy</span> zzz</p>' );

			expect( _getViewData( editor.editing.view, { withoutSelection: true } ) )
				.toEqual( '<p>foo <span class="restricted-editing-exception">bar</span> baz</p>' +
				'<p>xxx <span class="restricted-editing-exception restricted-editing-exception_selected">yRyy</span> zzz</p>' );
		} );

		it( 'should block user typing outside exception markers', () => {
			_setModelData( model, '<paragraph>foo []bar baz</paragraph>' );

			editor.execute( 'insertText', { text: 'X' } );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo []bar baz</paragraph>' );
		} );

		it( 'should not block user typing inside exception marker', () => {
			_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( firstParagraph, 4 ), writer.createPositionAt( firstParagraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			model.change( writer => {
				writer.setSelection( firstParagraph, 5 );
			} );
			editor.execute( 'insertText', { text: 'X' } );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo bX[]ar baz</paragraph>' );
		} );

		it( 'should extend marker when typing on the marker boundary (end)', () => {
			_setModelData( model, '<paragraph>foo bar[] baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( firstParagraph, 4 ), writer.createPositionAt( firstParagraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			editor.execute( 'insertText', { text: 'X' } );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo barX[] baz</paragraph>' );
			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();
			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 8 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );

		it( 'should extend marker when inserting inline image on the marker boundary (end)', () => {
			_setModelData( model, '<paragraph>foo bar[] baz</paragraph>' );
			const imgSrc = 'assets/sample.png';
			const firstParagraph = model.document.getRoot().getChild( 0 );
			// We don't use `editor.execute( ... )` because it requires adding Image plugin into VirtualTestEditor,
			// so it's impossible because it doesn't has 'ui' which Image package requires. So we are simply using
			// `new InsertImageCommand()` command.
			const command = new InsertImageCommand( editor );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( firstParagraph, 4 ), writer.createPositionAt( firstParagraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			command.execute( { source: imgSrc } );

			expect( _getModelData( model ) )
				.toEqual( '<paragraph>foo bar[<imageInline src="assets/sample.png"></imageInline>] baz</paragraph>' );
			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();
			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 8 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );

		it( 'should extend marker when inserting inline image on the marker boundary (start)', () => {
			_setModelData( model, '<paragraph>foo []bar baz</paragraph>' );
			const imgSrc = 'assets/sample.png';
			const firstParagraph = model.document.getRoot().getChild( 0 );
			// We don't use `editor.execute( ... )` because it requires adding Image plugin into VirtualTestEditor,
			// so it's impossible because it doesn't has 'ui' which Image package requires. So we are simply using
			// `new InsertImageCommand()` command.
			const command = new InsertImageCommand( editor );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( firstParagraph, 4 ), writer.createPositionAt( firstParagraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			command.execute( { source: imgSrc } );

			expect( _getModelData( model ) )
				.toEqual( '<paragraph>foo [<imageInline src="assets/sample.png"></imageInline>]bar baz</paragraph>' );
			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();
			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 8 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );

		it( 'should extend marker when typing on the marker boundary (start)', () => {
			_setModelData( model, '<paragraph>foo []bar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( firstParagraph, 4 ), writer.createPositionAt( firstParagraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			editor.execute( 'insertText', { text: 'X' } );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo X[]bar baz</paragraph>' );
			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();

			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 8 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );

		it( 'should extend marker when typing on the marker boundary (collapsed marker)', () => {
			_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( firstParagraph, 4 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			model.change( writer => {
				writer.setSelection( writer.createPositionAt( firstParagraph, 4 ) );
			} );

			editor.execute( 'insertText', { text: 'X' } );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo X[]bar baz</paragraph>' );
			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();

			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 5 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );

		it( 'should retain marker on non-typing change at the marker boundary (start)', () => {
			_setModelData( model, '<paragraph>foo bar[] baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );
			addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

			model.change( writer => {
				editor.execute( 'delete', {
					selection: writer.createSelection( writer.createRange(
						writer.createPositionAt( firstParagraph, 4 ),
						writer.createPositionAt( firstParagraph, 6 )
					) )
				} );
				editor.execute( 'insertText', {
					text: 'XX',
					range: writer.createRange( writer.createPositionAt( firstParagraph, 4 ) )
				} );
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo XX[]r baz</paragraph>' );

			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();
			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 7 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );

		it( 'should retain marker on non-typing change at marker boundary (end)', () => {
			_setModelData( model, '<paragraph>foo bar[] baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );
			addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

			model.change( writer => {
				editor.execute( 'delete', {
					selection: writer.createSelection( writer.createRange(
						writer.createPositionAt( firstParagraph, 5 ),
						writer.createPositionAt( firstParagraph, 7 )
					) )
				} );
				editor.execute( 'insertText', {
					text: 'XX',
					range: writer.createRange( writer.createPositionAt( firstParagraph, 5 ) )
				} );
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo bXX[] baz</paragraph>' );

			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();
			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 7 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );

		it( 'should not move collapsed marker to $graveyard', () => {
			_setModelData( model, '<paragraph>foo b[]ar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange(
						writer.createPositionAt( firstParagraph, 4 ),
						writer.createPositionAt( firstParagraph, 5 )
					),
					usingOperation: true,
					affectsData: true
				} );
			} );

			editor.execute( 'delete' );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo []ar baz</paragraph>' );
			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();

			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 4 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );

		// https://github.com/ckeditor/ckeditor5/issues/9650
		it( 'should not try to fix the marker if it was removed from markers collection', () => {
			_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange(
						writer.createPositionAt( firstParagraph, 4 ),
						writer.createPositionAt( firstParagraph, 5 )
					),
					usingOperation: true,
					affectsData: true
				} );
			} );

			expect( () => {
				model.change( writer => {
					writer.removeMarker( 'restrictedEditingException:inline:1' );
				} );
			} ).not.to.throw();

			expect( _getModelData( model ) ).toEqual( '<paragraph>[]foo bar baz</paragraph>' );
		} );

		it( 'should not move collapsed marker to $graveyard if it was removed by dragging', () => {
			_setModelData( model, '<paragraph>foo bar b[]az</paragraph>' );

			const firstParagraph = model.document.getRoot().getChild( 0 );
			const range = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 5 )
			);

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range,
					usingOperation: true,
					affectsData: true
				} );
			} );

			model.deleteContent( model.createSelection( range ) );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo ar b[]az</paragraph>' );
			const markerRange = editor.model.markers.get( 'restrictedEditingException:inline:1' ).getRange();

			const expectedRange = model.createRange(
				model.createPositionAt( firstParagraph, 4 ),
				model.createPositionAt( firstParagraph, 4 )
			);

			expect( markerRange.isEqual( expectedRange ) ).toBe( true );
		} );
	} );

	describe( 'enforcing restrictions on deleteContent', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( { plugins: [ Paragraph, Typing, RestrictedEditingModeEditing, ClipboardPipeline ] } );
			model = editor.model;
		} );

		afterEach( async () => {
			await editor.destroy();
		} );

		it( 'should not allow to delete content outside restricted area', () => {
			_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			addExceptionMarker( 3, 9, firstParagraph, 'inline:1' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 2 );
			} );

			model.deleteContent( model.document.selection );

			expect( _getModelData( model ) ).toEqual( '<paragraph>fo[]o bar baz</paragraph>' );
		} );

		it( 'should trim deleted content to a exception marker (focus in marker)', () => {
			_setModelData( model, '<paragraph>[]foofoo bar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			addExceptionMarker( 3, 9, firstParagraph, 'inline:1' );

			model.change( writer => {
				const selection = writer.createSelection( writer.createRange(
					writer.createPositionAt( firstParagraph, 0 ),
					writer.createPositionAt( firstParagraph, 6 )
				) );
				model.deleteContent( selection );
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>[]foo bar baz</paragraph>' );
		} );

		it( 'should trim deleted content to a exception marker (anchor in marker)', () => {
			_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

			model.change( writer => {
				const selection = writer.createSelection( writer.createRange(
					writer.createPositionAt( firstParagraph, 5 ),
					writer.createPositionAt( firstParagraph, 8 )
				) );
				model.deleteContent( selection );
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>[]foo b baz</paragraph>' );
		} );

		it( 'should trim deleted content to a exception marker and alter the selection argument (delete command integration)', () => {
			_setModelData( model, '<paragraph>[]foofoo bar baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			addExceptionMarker( 3, 9, firstParagraph, 'inline:1' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 6 );
			} );
			editor.execute( 'delete', { unit: 'word' } );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo[] bar baz</paragraph>' );
		} );

		it( 'should work with document selection', () => {
			_setModelData( model, '<paragraph>f[oo bar] baz</paragraph>' );
			const firstParagraph = model.document.getRoot().getChild( 0 );

			addExceptionMarker( 2, 'end', firstParagraph, 'inline:1' );

			model.change( () => {
				model.deleteContent( model.document.selection );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqual( '<paragraph>fo baz</paragraph>' );
		} );
	} );

	describe( 'enforcing restrictions on input command', () => {
		let firstParagraph;

		beforeEach( async () => {
			editor = await VirtualTestEditor.create( { plugins: [ Paragraph, Typing, RestrictedEditingModeEditing, ClipboardPipeline ] } );
			model = editor.model;

			_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );

			firstParagraph = model.document.getRoot().getChild( 0 );
		} );

		afterEach( async () => {
			await editor.destroy();
		} );

		it( 'should prevent changing text before exception marker', () => {
			addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 5 );
			} );

			// Simulate native spell-check action.
			editor.execute( 'input', {
				text: 'xxxxxxx',
				range: model.createRange(
					model.createPositionAt( firstParagraph, 0 ),
					model.createPositionAt( firstParagraph, 7 )
				)
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo b[]ar baz</paragraph>' );
		} );

		it( 'should prevent changing text before exception marker (native spell-check simulation)', () => {
			addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 5 );
			} );

			// Simulate native spell-check action.
			editor.execute( 'input', {
				text: 'xxxxxxx',
				range: model.createRange(
					model.createPositionAt( firstParagraph, 4 ),
					model.createPositionAt( firstParagraph, 9 )
				)
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo b[]ar baz</paragraph>' );
		} );

		it( 'should prevent changing text before (change crossing different markers)', () => {
			addExceptionMarker( 0, 4, firstParagraph, 'inline:1' );
			addExceptionMarker( 7, 9, firstParagraph, 'inline:2' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 2 );
			} );

			// Simulate native spell-check action.
			editor.execute( 'input', {
				text: 'xxxxxxx',
				range: model.createRange(
					model.createPositionAt( firstParagraph, 2 ),
					model.createPositionAt( firstParagraph, 8 )
				)
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>fo[]o bar baz</paragraph>' );
		} );

		it( 'should allow changing text inside single marker', () => {
			addExceptionMarker( 0, 9, firstParagraph, 'inline:1' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 2 );
			} );

			// Simulate native spell-check action.
			editor.execute( 'input', {
				text: 'xxxxxxx',
				range: model.createRange(
					model.createPositionAt( firstParagraph, 2 ),
					model.createPositionAt( firstParagraph, 8 )
				)
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foxxxxxxx[]baz</paragraph>' );
		} );
	} );

	describe( 'enforcing restrictions on insertText command', () => {
		let firstParagraph;

		beforeEach( async () => {
			editor = await VirtualTestEditor.create( { plugins: [ Paragraph, Typing, RestrictedEditingModeEditing, ClipboardPipeline ] } );
			model = editor.model;

			_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );

			firstParagraph = model.document.getRoot().getChild( 0 );
		} );

		afterEach( async () => {
			await editor.destroy();
		} );

		it( 'should prevent changing text before exception marker', () => {
			addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 5 );
			} );

			// Simulate native spell-check action.
			editor.execute( 'insertText', {
				text: 'xxxxxxx',
				range: model.createRange(
					model.createPositionAt( firstParagraph, 0 ),
					model.createPositionAt( firstParagraph, 7 )
				)
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo b[]ar baz</paragraph>' );
		} );

		it( 'should prevent changing text before exception marker (native spell-check simulation)', () => {
			addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 5 );
			} );

			// Simulate native spell-check action.
			editor.execute( 'insertText', {
				text: 'xxxxxxx',
				range: model.createRange(
					model.createPositionAt( firstParagraph, 4 ),
					model.createPositionAt( firstParagraph, 9 )
				)
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foo b[]ar baz</paragraph>' );
		} );

		it( 'should prevent changing text before (change crossing different markers)', () => {
			addExceptionMarker( 0, 4, firstParagraph, 'inline:1' );
			addExceptionMarker( 7, 9, firstParagraph, 'inline:2' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 2 );
			} );

			// Simulate native spell-check action.
			editor.execute( 'insertText', {
				text: 'xxxxxxx',
				range: model.createRange(
					model.createPositionAt( firstParagraph, 2 ),
					model.createPositionAt( firstParagraph, 8 )
				)
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>fo[]o bar baz</paragraph>' );
		} );

		it( 'should allow changing text inside single marker', () => {
			addExceptionMarker( 0, 9, firstParagraph, 'inline:1' );

			model.change( writer => {
				writer.setSelection( firstParagraph, 2 );
			} );

			// Simulate native spell-check action.
			editor.execute( 'insertText', {
				text: 'xxxxxxx',
				range: model.createRange(
					model.createPositionAt( firstParagraph, 2 ),
					model.createPositionAt( firstParagraph, 8 )
				)
			} );

			expect( _getModelData( model ) ).toEqual( '<paragraph>foxxxxxxx[]baz</paragraph>' );
		} );
	} );

	describe( 'clipboard', () => {
		let viewDoc;

		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, BoldEditing, ItalicEditing, StrikethroughEditing, BlockQuoteEditing, LinkEditing, Typing,
					ClipboardPipeline, RestrictedEditingModeEditing
				]
			} );
			model = editor.model;
			viewDoc = editor.editing.view.document;
		} );

		afterEach( async () => {
			await editor.destroy();
		} );

		describe( 'cut', () => {
			it( 'should be blocked outside exception markers', () => {
				_setModelData( model, '<paragraph>foo []bar baz</paragraph>' );
				const spy = vi.fn();
				viewDoc.on( 'clipboardOutput', spy, { priority: 'high' } );

				viewDoc.fire( 'clipboardOutput', {
					content: {
						isEmpty: true
					},
					method: 'cut'
				} );

				expect( spy ).not.toHaveBeenCalled();
				expect( _getModelData( model ) ).toEqual( '<paragraph>foo []bar baz</paragraph>' );
			} );

			it( 'should cut selected content inside exception marker (selection inside marker)', () => {
				_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );
				const firstParagraph = model.document.getRoot().getChild( 0 );
				addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

				viewDoc.fire( 'clipboardOutput', {
					content: {
						isEmpty: true
					},
					method: 'cut'
				} );

				expect( _getModelData( model ) ).toEqual( '<paragraph>foo b[]r baz</paragraph>' );
			} );

			it( 'should cut selected content inside exception marker (selection touching marker start)', () => {
				_setModelData( model, '<paragraph>foo [ba]r baz</paragraph>' );
				const firstParagraph = model.document.getRoot().getChild( 0 );
				addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

				viewDoc.fire( 'clipboardOutput', {
					content: {
						isEmpty: true
					},
					method: 'cut'
				} );

				expect( _getModelData( model ) ).toEqual( '<paragraph>foo []r baz</paragraph>' );
			} );

			it( 'should cut selected content inside exception marker (selection touching marker end)', () => {
				_setModelData( model, '<paragraph>foo b[ar] baz</paragraph>' );
				const firstParagraph = model.document.getRoot().getChild( 0 );
				addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

				viewDoc.fire( 'clipboardOutput', {
					content: {
						isEmpty: true
					},
					method: 'cut'
				} );

				expect( _getModelData( model ) ).toEqual( '<paragraph>foo b[] baz</paragraph>' );
			} );
		} );

		describe( 'copy', () => {
			it( 'should not be blocked outside exception markers', () => {
				_setModelData( model, '<paragraph>foo []bar baz</paragraph>' );
				const spy = vi.fn();
				viewDoc.on( 'clipboardOutput', spy, { priority: 'high' } );

				viewDoc.fire( 'clipboardOutput', {
					content: {
						isEmpty: true
					},
					method: 'copy'
				} );

				expect( spy ).toHaveBeenCalledOnce();
				expect( _getModelData( model ) ).toEqual( '<paragraph>foo []bar baz</paragraph>' );
			} );

			it( 'should not be blocked inside exception marker', () => {
				_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );
				const firstParagraph = model.document.getRoot().getChild( 0 );
				const spy = vi.fn();
				viewDoc.on( 'clipboardOutput', spy, { priority: 'high' } );

				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange(
							writer.createPositionAt( firstParagraph, 4 ),
							writer.createPositionAt( firstParagraph, 7 )
						),
						usingOperation: true,
						affectsData: true
					} );
				} );

				model.change( writer => {
					writer.setSelection( firstParagraph, 5 );
				} );

				viewDoc.fire( 'clipboardOutput', {
					content: {
						isEmpty: true
					},
					method: 'copy'
				} );

				expect( spy ).toHaveBeenCalledOnce();
				expect( _getModelData( model ) ).toEqual( '<paragraph>foo b[]ar baz</paragraph>' );
			} );
		} );

		describe( 'paste', () => {
			beforeEach( () => {
				// Required when testing without DOM using VirtualTestEditor - Clipboard feature scrolls after paste event.
				vi.spyOn( editor.editing.view, 'scrollToTheSelection' ).mockImplementation( () => {} );
			} );

			it( 'should be blocked outside exception markers (collapsed selection)', () => {
				_setModelData( model, '<paragraph>foo []bar baz</paragraph>' );
				const spy = vi.fn();

				editor.plugins.get( 'ClipboardPipeline' ).on( 'contentInsertion', spy );

				const dataTransfer = createDataTransfer( { 'text/html': '<p>XXX</p>', 'text/plain': 'XXX' } );

				viewDoc.fire( 'clipboardInput', {
					dataTransfer,
					content: dataTransfer.getData( 'text/html' )
				} );

				expect( spy ).not.toHaveBeenCalled();
				expect( _getModelData( model ) ).toEqual( '<paragraph>foo []bar baz</paragraph>' );
			} );

			it( 'should be blocked outside exception markers (non-collapsed selection)', () => {
				_setModelData( model, '<paragraph>[foo bar baz]</paragraph>' );
				const spy = vi.fn();

				editor.plugins.get( 'ClipboardPipeline' ).on( 'contentInsertion', spy );

				const dataTransfer = createDataTransfer( { 'text/html': '<p>XXX</p>', 'text/plain': 'XXX' } );

				viewDoc.fire( 'clipboardInput', {
					content: dataTransfer.getData( 'text/html' ),
					dataTransfer
				} );

				expect( spy ).not.toHaveBeenCalled();
				expect( _getModelData( model ) ).toEqual( '<paragraph>[foo bar baz]</paragraph>' );
			} );

			it( 'should be blocked outside exception markers (non-collapsed selection, starts inside exception marker)', () => {
				_setModelData( model, '<paragraph>foo b[ar baz]</paragraph>' );
				addExceptionMarker( 4, 7, model.document.getRoot().getChild( 0 ), 'inline:1' );

				const spy = vi.fn();

				editor.plugins.get( 'ClipboardPipeline' ).on( 'contentInsertion', spy );

				const dataTransfer = createDataTransfer( { 'text/html': '<p>XXX</p>', 'text/plain': 'XXX' } );

				viewDoc.fire( 'clipboardInput', {
					content: dataTransfer.getData( 'text/html' ),
					dataTransfer
				} );

				expect( spy ).not.toHaveBeenCalled();
				expect( _getModelData( model ) ).toEqual( '<paragraph>foo b[ar baz]</paragraph>' );
			} );

			it( 'should be blocked outside exception markers (non-collapsed selection, ends inside exception marker)', () => {
				_setModelData( model, '<paragraph>[foo ba]r baz</paragraph>' );
				addExceptionMarker( 4, 7, model.document.getRoot().getChild( 0 ), 'inline:1' );

				const spy = vi.fn();

				editor.plugins.get( 'ClipboardPipeline' ).on( 'contentInsertion', spy );

				const dataTransfer = createDataTransfer( { 'text/html': '<p>XXX</p>', 'text/plain': 'XXX' } );

				viewDoc.fire( 'clipboardInput', {
					content: dataTransfer.getData( 'text/html' ),
					dataTransfer
				} );

				expect( spy ).not.toHaveBeenCalled();
				expect( _getModelData( model ) ).toEqual( '<paragraph>[foo ba]r baz</paragraph>' );
			} );

			describe( 'collapsed selection', () => {
				it( 'should paste text inside exception marker', () => {
					_setModelData( model, '<paragraph>foo b[]ar baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( { 'text/html': '<p>XXX</p>', 'text/plain': 'XXX' } );

					viewDoc.fire( 'clipboardInput', {
						content: dataTransfer.getData( 'text/html' ),
						dataTransfer
					} );

					expect( _getModelData( model ) ).toEqual( '<paragraph>foo bXXX[]ar baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 10 ], 'inline:1' );
				} );

				it( 'should paste allowed text attributes inside exception marker', () => {
					_setModelData( model, '<paragraph>foo b[]ar baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( {
						'text/html': '<p><a href="foo"><b><i>XXX</i></b></a></p>',
						'text/plain': 'XXX'
					} );

					viewDoc.fire( 'clipboardInput', {
						dataTransfer,
						content: dataTransfer.getData( 'text/html' )
					} );

					expect( _getModelData( model ) )
						.toEqual( '<paragraph>foo b<$text bold="true" italic="true" linkHref="foo">XXX</$text>' +
						// The link attribute is removed from selection after pasting.
						// See https://github.com/ckeditor/ckeditor5/issues/6053.
						'<$text bold="true" italic="true">[]</$text>ar baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 10 ], 'inline:1' );
				} );

				it( 'should not allow to paste disallowed text attributes inside exception marker', () => {
					_setModelData( model, '<paragraph>foo b[]ar baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( { 'text/html': '<p><s>XXX</s></p>', 'text/plain': 'XXX' } );

					viewDoc.fire( 'clipboardInput', {
						content: dataTransfer.getData( 'text/html' ),
						dataTransfer
					} );

					expect( _getModelData( model ) ).toEqual( '<paragraph>foo bXXX[]ar baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 10 ], 'inline:1' );
				} );

				it( 'should filter out disallowed attributes from other text attributes when pasting inside exception marker', () => {
					_setModelData( model, '<paragraph>foo b[]ar baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( { 'text/html': '<p><b><s><i>XXX</i></s></b></p>', 'text/plain': 'XXX' } );

					viewDoc.fire( 'clipboardInput', {
						dataTransfer,
						content: dataTransfer.getData( 'text/html' )
					} );

					expect( _getModelData( model ) )
						.toEqual( '<paragraph>foo b<$text bold="true" italic="true">XXX[]</$text>ar baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 10 ], 'inline:1' );
				} );

				it( 'should not allow pasting block elements other then paragraph', () => {
					_setModelData( model, '<paragraph>foo b[]ar baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( { 'text/html': '<blockquote><p>XXX</p></blockquote>', 'text/plain': 'XXX' } );

					viewDoc.fire( 'clipboardInput', {
						dataTransfer,
						content: dataTransfer.getData( 'text/html' )
					} );

					expect( _getModelData( model ) ).toEqual( '<paragraph>foo bXXX[]ar baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 10 ], 'inline:1' );
				} );
			} );

			describe( 'non-collapsed selection', () => {
				it( 'should paste text inside exception marker', () => {
					_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( { 'text/html': '<p>XXX</p>', 'text/plain': 'XXX' } );

					viewDoc.fire( 'clipboardInput', {
						dataTransfer,
						content: dataTransfer.getData( 'text/html' )
					} );

					expect( _getModelData( model ) ).toEqual( '<paragraph>foo bXXX[]r baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 9 ], 'inline:1' );
				} );

				it( 'should paste allowed text attributes inside exception marker', () => {
					_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( { 'text/html': '<p><b>XXX</b></p>', 'text/plain': 'XXX' } );

					viewDoc.fire( 'clipboardInput', {
						dataTransfer,
						content: dataTransfer.getData( 'text/html' )
					} );

					expect( _getModelData( model ) ).toEqual( '<paragraph>foo b<$text bold="true">XXX[]</$text>r baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 9 ], 'inline:1' );
				} );

				it( 'should not allow to paste disallowed text attributes inside exception marker', () => {
					_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( { 'text/html': '<p><s>XXX</s></p>', 'text/plain': 'XXX' } );

					viewDoc.fire( 'clipboardInput', {
						dataTransfer,
						content: dataTransfer.getData( 'text/html' )
					} );

					expect( _getModelData( model ) ).toEqual( '<paragraph>foo bXXX[]r baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 9 ], 'inline:1' );
				} );

				it( 'should filter out disallowed attributes from other text attributes when pasting inside exception marker', () => {
					_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );
					const firstParagraph = model.document.getRoot().getChild( 0 );
					addExceptionMarker( 4, 7, firstParagraph, 'inline:1' );

					const dataTransfer = createDataTransfer( { 'text/html': '<p><b><s><i>XXX</i></s></b></p>', 'text/plain': 'XXX' } );

					viewDoc.fire( 'clipboardInput', {
						dataTransfer,
						content: dataTransfer.getData( 'text/html' )
					} );

					expect( _getModelData( model ) )
						.toEqual( '<paragraph>foo b<$text bold="true" italic="true">XXX[]</$text>r baz</paragraph>' );
					assertMarkerRangePaths( [ 0, 4 ], [ 0, 9 ], 'inline:1' );
				} );
			} );
		} );
	} );

	describe( 'dropping content from outside the editor', () => {
		let element;

		beforeEach( async () => {
			element = document.createElement( 'div' );
			document.body.appendChild( element );

			editor = await ClassicTestEditor.create( element, {
				plugins: [ Paragraph, TableEditing, ClipboardPipeline, DragDrop, RestrictedEditingModeEditing ]
			} );
			model = editor.model;
		} );

		afterEach( async () => {
			await editor.destroy();
			element.remove();
		} );

		it( 'should insert the text of a table dropped into an inline exception', () => {
			editor.setData( '<p>foo <span class="restricted-editing-exception">bar</span> baz</p>' );

			dropTable( model.createPositionAt( model.document.getRoot().getChild( 0 ), 5 ) );

			expect( editor.getData() ).toBe( '<p>foo <span class="restricted-editing-exception">bcellar</span> baz</p>' );
		} );

		it( 'should not insert a table dropped into an inline exception when isExternalBlockDrag returns true', () => {
			editor.config.set( 'clipboard.dragDrop.isExternalBlockDrag', () => true );
			editor.setData( '<p>foo <span class="restricted-editing-exception">bar</span> baz</p>' );

			dropTable( model.createPositionAt( model.document.getRoot().getChild( 0 ), 5 ) );

			expect( editor.getData() ).toBe( '<p>foo <span class="restricted-editing-exception">bar</span> baz</p>' );
		} );

		it( 'should insert a table dropped into a block exception between blocks inside the exception', () => {
			editor.setData( '<div class="restricted-editing-exception"><p>foo</p><p>bar</p></div>' );

			dropTable( model.createPositionAt( model.document.getRoot().getNodeByPath( [ 0, 0 ] ), 1 ) );

			expect( editor.getData() ).toBe(
				'<div class="restricted-editing-exception">' +
					'<p>foo</p>' +
					'<figure class="table"><table><tbody><tr><td>cell</td></tr></tbody></table></figure>' +
					'<p>bar</p>' +
				'</div>'
			);
		} );

		function dropTable( modelPosition ) {
			const view = editor.editing.view;
			const viewPosition = editor.editing.mapper.toViewPosition( modelPosition );
			const viewElement = editor.editing.mapper.findMappedViewAncestor( viewPosition );
			const rect = view.domConverter.mapViewToDom( viewElement ).getBoundingClientRect();
			const html = '<table><tr><td>cell</td></tr></table>';

			view.document.fire( 'clipboardInput', {
				method: 'drop',
				target: viewElement,
				targetRanges: [ view.createRange( viewPosition ) ],
				domEvent: { clientX: rect.left + 1, clientY: rect.bottom - 1 },
				dataTransfer: createDataTransfer( { 'text/html': html } ),
				content: html,
				stopPropagation() {},
				preventDefault() {}
			} );
		}
	} );

	describe( 'exception highlighting', () => {
		let view;

		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, RestrictedEditingModeEditing, BoldEditing, ClipboardPipeline ]
			} );
			model = editor.model;
			view = editor.editing.view;
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should convert the highlight to a proper view classes', () => {
			_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );

			const paragraph = model.document.getRoot().getChild( 0 );

			// <paragraph>foo <$marker>b[a]r</$marker> baz</paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			expect( _getViewData( view ) )
				.toEqual( '<p>foo <span class="restricted-editing-exception restricted-editing-exception_selected">b{a}r</span> baz</p>' );
		} );

		it( 'should remove classes when selection is moved away from an exception', () => {
			_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );

			const paragraph = model.document.getRoot().getChild( 0 );

			// <paragraph>foo <$marker>b[a]r</$marker> baz</paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			expect( _getViewData( view ) )
				.toEqual( '<p>foo <span class="restricted-editing-exception restricted-editing-exception_selected">b{a}r</span> baz</p>' );

			model.change( writer => writer.setSelection( model.document.getRoot().getChild( 0 ), 0 ) );

			expect( _getViewData( view ) ).toEqual( '<p>{}foo <span class="restricted-editing-exception">bar</span> baz</p>' );
		} );

		it( 'should work correctly when selection is moved inside an exception', () => {
			_setModelData( model, '<paragraph>[]foo bar baz</paragraph>' );

			const paragraph = model.document.getRoot().getChild( 0 );

			// <paragraph>[]foo <$marker>bar</$marker> baz</paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			expect( _getViewData( view ) ).toEqual( '<p>{}foo <span class="restricted-editing-exception">bar</span> baz</p>' );

			model.change( writer => writer.setSelection( model.document.getRoot().getChild( 0 ), 6 ) );

			expect( _getViewData( view ) )
				.toEqual( '<p>foo <span class="restricted-editing-exception restricted-editing-exception_selected">ba{}r</span> baz</p>' );
		} );

		describe( 'editing downcast conversion integration', () => {
			it( 'works for the #insert event', () => {
				_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				// <paragraph>foo <$marker>b[a]r</$marker> baz</paragraph>
				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				model.change( writer => {
					writer.insertText( 'FOO', { linkHref: 'url' }, model.document.selection.getFirstPosition() );
				} );

				expect( _getViewData( view ) ).toEqual(
					'<p>foo <span class="restricted-editing-exception restricted-editing-exception_selected">bFOO{a}r</span> baz</p>'
				);
			} );

			it( 'works for the #remove event', () => {
				_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				// <paragraph>foo <$marker>b[a]r</$marker> baz</paragraph>
				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				model.change( writer => {
					writer.remove( writer.createRange(
						writer.createPositionAt( model.document.getRoot().getChild( 0 ), 5 ),
						writer.createPositionAt( model.document.getRoot().getChild( 0 ), 6 )
					) );
				} );

				expect( _getViewData( view ) ).toEqual(
					'<p>foo <span class="restricted-editing-exception restricted-editing-exception_selected">b{}r</span> baz</p>'
				);
			} );

			it( 'works for the #attribute event', () => {
				_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				// <paragraph>foo <$marker>b[a]r</$marker> baz</paragraph>
				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				model.change( writer => {
					writer.setAttribute( 'bold', true, writer.createRange(
						model.document.selection.getFirstPosition().getShiftedBy( -1 ),
						model.document.selection.getFirstPosition().getShiftedBy( 1 ) )
					);
				} );

				expect( _getViewData( view ) ).toEqual( '<p>foo ' +
						'<span class="restricted-editing-exception restricted-editing-exception_selected">' +
							'<strong>b{a</strong>' +
						'}r</span>' +
					' baz</p>' );
			} );

			it( 'works for the #selection event', () => {
				_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				// <paragraph>foo <$marker>b[a]r</$marker> baz</paragraph>
				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				model.change( writer => {
					writer.setSelection( writer.createRange(
						model.document.selection.getFirstPosition().getShiftedBy( -1 ),
						model.document.selection.getFirstPosition().getShiftedBy( 1 ) )
					);
				} );

				expect( _getViewData( view ) ).toEqual(
					'<p>foo {<span class="restricted-editing-exception restricted-editing-exception_selected">ba}r</span> baz</p>'
				);
			} );

			it( 'works for the addMarker and removeMarker events', () => {
				editor.conversion.for( 'editingDowncast' ).markerToHighlight( { model: 'fooMarker', view: {} } );

				_setModelData( model, '<paragraph>foo b[a]r baz</paragraph>' );

				const paragraph = model.document.getRoot().getChild( 0 );

				// <paragraph>foo <$marker>b[a]r</$marker> baz</paragraph>
				model.change( writer => {
					writer.addMarker( 'restrictedEditingException:inline:1', {
						range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
						usingOperation: true,
						affectsData: true
					} );
				} );

				model.change( writer => {
					const range = writer.createRange(
						writer.createPositionAt( model.document.getRoot().getChild( 0 ), 0 ),
						writer.createPositionAt( model.document.getRoot().getChild( 0 ), 5 )
					);

					writer.addMarker( 'fooMarker', { range, usingOperation: true } );
				} );

				expect( _getViewData( view ) ).toEqual( '<p>' +
						'<span>foo </span>' +
						'<span class="restricted-editing-exception restricted-editing-exception_selected">' +
							'<span>b</span>{a}r' +
						'</span>' +
					' baz</p>' );

				model.change( writer => writer.removeMarker( 'fooMarker' ) );

				expect( _getViewData( view ) ).toEqual(
					'<p>foo <span class="restricted-editing-exception restricted-editing-exception_selected">b{a}r</span> baz</p>'
				);
			} );
		} );
	} );

	describe( 'exception cycling with the keyboard', () => {
		let view, domEvtDataStub, element;

		beforeEach( async () => {
			element = document.createElement( 'div' );
			document.body.appendChild( element );

			editor = await ClassicTestEditor.create( element, {
				plugins: [ Paragraph, RestrictedEditingModeEditing, BoldEditing, ClipboardPipeline, Table ]
			} );

			model = editor.model;
			view = editor.editing.view;

			domEvtDataStub = {
				keyCode: getCode( 'Tab' ),
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			};

			vi.spyOn( editor, 'execute' );
		} );

		afterEach( () => {
			element.remove();

			return editor.destroy();
		} );

		it( 'should move to the closest next exception on tab key', () => {
			_setModelData( model, '<paragraph>[]foo bar baz qux</paragraph>' );

			const paragraph = model.document.getRoot().getChild( 0 );

			// <paragraph>[]foo <marker>bar</marker> baz qux</paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			// <paragraph>[]foo <marker>bar</marker> <marker>baz</marker≥ qux</paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:2', {
					range: writer.createRange( writer.createPositionAt( paragraph, 8 ), writer.createPositionAt( paragraph, 11 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			view.document.fire( 'keydown', domEvtDataStub );

			expect( editor.execute ).toHaveBeenCalledOnce();
			expect( editor.execute ).toHaveBeenCalledWith( 'goToNextRestrictedEditingException' );
			expect( domEvtDataStub.preventDefault ).toHaveBeenCalledOnce();
			expect( domEvtDataStub.stopPropagation ).toHaveBeenCalledOnce();
		} );

		it( 'should let the focus go outside the editor on tab key when in the last exception', () => {
			_setModelData( model, '<paragraph>foo qux[]</paragraph>' );

			const paragraph = model.document.getRoot().getChild( 0 );

			// <paragraph><marker>foo</marker> qux[]</paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( paragraph, 0 ), writer.createPositionAt( paragraph, 3 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			view.document.fire( 'keydown', domEvtDataStub );

			expect( editor.execute ).not.toHaveBeenCalled();
			expect( domEvtDataStub.preventDefault ).not.toHaveBeenCalled();
			expect( domEvtDataStub.stopPropagation ).not.toHaveBeenCalled();
		} );

		it( 'should move to the closest previous exception on shift+tab key', () => {
			_setModelData( model, '<paragraph>foo bar baz qux[]</paragraph>' );

			const paragraph = model.document.getRoot().getChild( 0 );

			// <paragraph>foo <marker>bar</marker> baz qux[]</paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			// <paragraph>foo <marker>bar</marker> <marker>baz</marker≥ qux[]</paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:2', {
					range: writer.createRange( writer.createPositionAt( paragraph, 8 ), writer.createPositionAt( paragraph, 11 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			domEvtDataStub.shiftKey = true;
			view.document.fire( 'keydown', domEvtDataStub );

			expect( editor.execute ).toHaveBeenCalledOnce();
			expect( editor.execute ).toHaveBeenCalledWith( 'goToPreviousRestrictedEditingException' );
			expect( domEvtDataStub.preventDefault ).toHaveBeenCalledOnce();
			expect( domEvtDataStub.stopPropagation ).toHaveBeenCalledOnce();
		} );

		it( 'should get into the table', () => {
			_setModelData( model, `
				<paragraph>foo[]</paragraph>
				<table><tableRow><tableCell><paragraph>bar</paragraph></tableCell></tableRow></table>
			` );

			const paragraph = model.document.getRoot().getChild( 0 );
			const paragraph2 = model.document.getRoot().getChild( 1 ).getChild( 0 ).getChild( 0 ).getChild( 0 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRangeIn( paragraph ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:2', {
					range: writer.createRangeIn( paragraph2 ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			view.document.fire( 'keydown', domEvtDataStub );

			expect( editor.execute ).toHaveBeenCalledOnce();
			expect( editor.execute ).toHaveBeenCalledWith( 'goToNextRestrictedEditingException' );
			expect( domEvtDataStub.preventDefault ).toHaveBeenCalledOnce();
			expect( domEvtDataStub.stopPropagation ).toHaveBeenCalledOnce();

			const position = model.document.selection.getFirstRange().start;

			expect( position.parent ).toEqual( paragraph2 );
		} );

		it( 'should escape from the table', () => {
			_setModelData( model, `
				<table><tableRow><tableCell><paragraph>bar[]</paragraph></tableCell></tableRow></table>
				<paragraph>foo</paragraph>
			` );

			const paragraph = model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ).getChild( 0 );
			const paragraph2 = model.document.getRoot().getChild( 1 );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRangeIn( paragraph ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:2', {
					range: writer.createRangeIn( paragraph2 ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			view.document.fire( 'keydown', domEvtDataStub );

			expect( editor.execute ).toHaveBeenCalledOnce();
			expect( editor.execute ).toHaveBeenCalledWith( 'goToNextRestrictedEditingException' );
			expect( domEvtDataStub.preventDefault ).toHaveBeenCalledOnce();
			expect( domEvtDataStub.stopPropagation ).toHaveBeenCalledOnce();

			const position = model.document.selection.getFirstRange().start;

			expect( position.parent ).toEqual( paragraph2 );
		} );

		it( 'should let the focus go outside the editor on shift+tab when in the first exception', () => {
			_setModelData( model, '<paragraph>[]foo qux</paragraph>' );

			const paragraph = model.document.getRoot().getChild( 0 );

			// <paragraph>[]foo <marker>qux</marker></paragraph>
			model.change( writer => {
				writer.addMarker( 'restrictedEditingException:inline:1', {
					range: writer.createRange( writer.createPositionAt( paragraph, 4 ), writer.createPositionAt( paragraph, 7 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			domEvtDataStub.keyCode += getCode( 'Shift' );
			view.document.fire( 'keydown', domEvtDataStub );

			expect( editor.execute ).not.toHaveBeenCalled();
			expect( domEvtDataStub.preventDefault ).not.toHaveBeenCalled();
			expect( domEvtDataStub.stopPropagation ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'custom keydown behaviour', () => {
		let view, evtData;

		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, RestrictedEditingModeEditing, BoldEditing, ClipboardPipeline ]
			} );

			model = editor.model;
			view = editor.editing.view;
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		describe( 'Ctrl+A handler', () => {
			beforeEach( async () => {
				evtData = {
					keyCode: getCode( 'A' ),
					ctrlKey: !env.isMac,
					metaKey: env.isMac,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				};
			} );

			describe( 'collapsed selection', () => {
				it( 'should select text only within an exception when selection is inside an exception', () => {
					_setModelData( model, '<paragraph>foo ba[]r baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph>foo <marker>ba[]r</marker> baz</paragraph>
					addExceptionMarker( 4, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).toHaveBeenCalledOnce();
					expect( evtData.stopPropagation ).toHaveBeenCalledOnce();
					expect( _getModelData( model ) ).toEqual( '<paragraph>foo [bar] baz</paragraph>' );
				} );

				it( 'should select text only within an exception when selection is at the begining of an exception', () => {
					_setModelData( model, '<paragraph>foo []bar baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph>foo <marker>[]bar</marker> baz</paragraph>
					addExceptionMarker( 4, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).toHaveBeenCalledOnce();
					expect( evtData.stopPropagation ).toHaveBeenCalledOnce();
					expect( _getModelData( model ) ).toEqual( '<paragraph>foo [bar] baz</paragraph>' );
				} );

				it( 'should select text only within an exception when selection is at the end of an exception', () => {
					_setModelData( model, '<paragraph>foo bar[] baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph>foo <marker>bar[]</marker> baz</paragraph>
					addExceptionMarker( 4, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).toHaveBeenCalledOnce();
					expect( evtData.stopPropagation ).toHaveBeenCalledOnce();
					expect( _getModelData( model ) ).toEqual( '<paragraph>foo [bar] baz</paragraph>' );
				} );

				it( 'should not change the selection if the caret is not inside an exception', () => {
					_setModelData( model, '<paragraph>foo ba[]r baz</paragraph>' );

					// no markers
					// <paragraph>foo ba[]r baz</paragraph>

					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).not.toHaveBeenCalled();
					expect( evtData.stopPropagation ).not.toHaveBeenCalled();
					expect( _getModelData( model ) ).toEqual( '<paragraph>foo ba[]r baz</paragraph>' );
				} );

				it( 'should not extend the selection outside an exception when press Ctrl+A second time', () => {
					_setModelData( model, '<paragraph>foo b[]ar baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph>foo <marker>b[]ar</marker> baz</paragraph>
					addExceptionMarker( 4, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );
					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).toHaveBeenCalledTimes( 2 );
					expect( evtData.stopPropagation ).toHaveBeenCalledTimes( 2 );
					expect( _getModelData( model ) ).toEqual( '<paragraph>foo [bar] baz</paragraph>' );
				} );
			} );

			describe( 'non-collapsed selection', () => {
				it( 'should select text within an exception when a whole selection range is inside an exception', () => {
					_setModelData( model, '<paragraph>fo[o ba]r baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph><marker>fo[o ba]r</marker> baz</paragraph>
					addExceptionMarker( 0, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).toHaveBeenCalledOnce();
					expect( evtData.stopPropagation ).toHaveBeenCalledOnce();
					expect( _getModelData( model ) ).toEqual( '<paragraph>[foo bar] baz</paragraph>' );
				} );

				it( 'should select text within an exception when end of selection range is equal exception end', () => {
					_setModelData( model, '<paragraph>foo b[ar] baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph>foo <marker>b[ar]</marker> baz</paragraph>
					addExceptionMarker( 4, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).toHaveBeenCalledOnce();
					expect( evtData.stopPropagation ).toHaveBeenCalledOnce();
					expect( _getModelData( model ) ).toEqual( '<paragraph>foo [bar] baz</paragraph>' );
				} );

				it( 'should select text within an exception when start of selection range is equal exception start', () => {
					_setModelData( model, '<paragraph>foo [ba]r baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph>foo <marker>[ba]r</marker> baz</paragraph>
					addExceptionMarker( 4, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).toHaveBeenCalledOnce();
					expect( evtData.stopPropagation ).toHaveBeenCalledOnce();
					expect( _getModelData( model ) ).toEqual( '<paragraph>foo [bar] baz</paragraph>' );
				} );

				it( 'should not select text within an exception when a part of the selection range is outside an exception', () => {
					_setModelData( model, '<paragraph>fo[o ba]r baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph>fo[o <marker>ba]r</marker> baz</paragraph>
					addExceptionMarker( 4, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).not.toHaveBeenCalled();
					expect( evtData.stopPropagation ).not.toHaveBeenCalled();
					expect( _getModelData( model ) ).toEqual( '<paragraph>fo[o ba]r baz</paragraph>' );
				} );

				it( 'should not extend the selection outside an exception when press Ctrl+A second time', () => {
					_setModelData( model, '<paragraph>foo [bar] baz</paragraph>' );

					const paragraph = model.document.getRoot().getChild( 0 );

					// <paragraph>foo <marker>[bar]</marker> baz</paragraph>
					addExceptionMarker( 4, 7, paragraph, 'inline:1' );

					view.document.fire( 'keydown', evtData );
					view.document.fire( 'keydown', evtData );

					expect( evtData.preventDefault ).toHaveBeenCalledTimes( 2 );
					expect( evtData.stopPropagation ).toHaveBeenCalledTimes( 2 );
					expect( _getModelData( model ) ).toEqual( '<paragraph>foo [bar] baz</paragraph>' );
				} );
			} );
		} );
	} );

	// Helper method that creates an exception marker inside given parent.
	// Marker range is set to given position offsets (start, end).
	function addExceptionMarker( startOffset, endOffset = startOffset, parent, id = 1 ) {
		model.change( writer => {
			writer.addMarker( `restrictedEditingException:${ id }`, {
				range: writer.createRange(
					writer.createPositionAt( parent, startOffset ),
					writer.createPositionAt( parent, endOffset )
				),
				usingOperation: true,
				affectsData: true
			} );
		} );
	}

	function createDataTransfer( data ) {
		return {
			getData( type ) {
				return data[ type ];
			}
		};
	}

	function assertMarkerRangePaths( startPath, endPath, markerId = 1 ) {
		const marker = model.markers.get( `restrictedEditingException:${ markerId }` );

		expect( marker.getStart().path ).toEqual( startPath );
		expect( marker.getEnd().path ).toEqual( endPath );
	}
} );
