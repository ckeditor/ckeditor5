/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { VirtualTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/virtualtesteditor.js';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { UndoEditing } from '@ckeditor/ckeditor5-undo';
import { Typing } from '@ckeditor/ckeditor5-typing';
import { Autoformat } from '@ckeditor/ckeditor5-autoformat';
import { BoldEditing } from '@ckeditor/ckeditor5-basic-styles';
import { _setModelData, _getModelData, _parseModel, OperationFactory } from '@ckeditor/ckeditor5-engine';
import { ListPropertiesEditing } from '../../src/listproperties/listpropertiesediting.js';
import { ListContinueCommand } from '../../src/listproperties/listcontinuecommand.js';
import { ListEditing } from '../../src/list/listediting.js';
import { ListCommand } from '../../src/list/listcommand.js';
import { GeneralHtmlSupport } from '@ckeditor/ckeditor5-html-support';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { modelList } from '../list/_utils/utils.js';
import { stubUid } from '../list/_utils/uid.js';

describe( 'ListPropertiesEditing', () => {
	let editor, model;

	it( 'should have pluginName', () => {
		expect( ListPropertiesEditing.pluginName ).toBe( 'ListPropertiesEditing' );
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( ListPropertiesEditing.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `true`', () => {
		expect( ListPropertiesEditing.isPremiumPlugin ).toBe( true );
	} );

	it( 'should have `licenseFeatureCode` static flag set to `LP`', () => {
		expect( ListPropertiesEditing.licenseFeatureCode ).toBe( 'LP' );
	} );

	describe( 'config', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ ListPropertiesEditing ]
			} );
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should have default values', () => {
			expect( editor.config.get( 'list.properties' ) ).toEqual( {
				styles: true,
				startIndex: false,
				reversed: false,
				continueNumbering: false
			} );
		} );

		it( 'should be loaded', () => {
			expect( editor.plugins.get( ListPropertiesEditing ) ).toBeInstanceOf( ListPropertiesEditing );
		} );
	} );

	describe( 'listStyle', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing, UndoEditing ],
				list: {
					properties: { styles: true, startIndex: false, reversed: false }
				}
			} );

			model = editor.model;

			stubUid();
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		describe( 'command', () => {
			it( 'should register `listStyle` command with support for all style types', () => {
				const command = editor.commands.get( 'listStyle' );

				expect( command.isStyleTypeSupported( 'disc' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'circle' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'square' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'decimal' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'decimal-leading-zero' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'lower-roman' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'upper-roman' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'lower-alpha' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'upper-alpha' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'lower-latin' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'upper-latin' ) ).toBe( true );
			} );
		} );

		describe( 'schema rules', () => {
			it( 'should allow set `listStyle` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listStyle' ) ).toBe( true );
			} );

			it( 'should not allow set `listReversed` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listReversed' ) ).toBe( false );
			} );

			it( 'should not allow set `listStart` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listStart' ) ).toBe( false );
			} );
		} );

		describe( 'post-fixer', () => {
			it( 'should ensure that all item in a single list have the same `listStyle` attribute', () => {
				_setModelData( model, modelList( `
					* 1. {style:circle}
					* 2.
					* 3. {style:square}
					* 4.
					  # 4.1. {style:default}
					  # 4.2. {style:upper-roman}
					  # 4.3. {style:decimal}
					    # 4.3.1. {style:decimal}
					    # 4.3.2. {style:upper-roman}
					* 5. {style:disc}
				` ) );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					* 1. {style:circle}
					* 2.
					* 3.
					* 4.
					  # 4.1. {style:default}
					  # 4.2.
					  # 4.3.
					    # 4.3.1. {style:decimal}
					    # 4.3.2.
					* 5.
				` ) );
			} );

			it( 'should ensure that all list item have the same `listStyle` after removing a block between them', () => {
				_setModelData( model,
					'<paragraph listItemId="01" listStyle="circle" listType="bulleted">1.</paragraph>' +
					'<paragraph listItemId="02" listStyle="circle" listType="bulleted">2.</paragraph>' +
					'<paragraph>Foo</paragraph>' +
					'<paragraph listItemId="03" listStyle="square" listType="bulleted">3.</paragraph>' +
					'<paragraph listItemId="04" listStyle="square" listType="bulleted">4.</paragraph>'
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 2 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
					'<paragraph listItemId="01" listStyle="circle" listType="bulleted">1.</paragraph>' +
					'<paragraph listItemId="02" listStyle="circle" listType="bulleted">2.</paragraph>' +
					'<paragraph listItemId="03" listStyle="circle" listType="bulleted">3.</paragraph>' +
					'<paragraph listItemId="04" listStyle="circle" listType="bulleted">4.</paragraph>'
				);
			} );

			it( 'should restore `listStyle` attribute after it\'s changed in one of the following items', () => {
				_setModelData( model, modelList( `
					# 1. {style:upper-roman}
					# 2.
					# 3.
				` ) );

				model.change( writer => {
					writer.setAttribute( 'listStyle', 'decimal', model.document.getRoot().getChild( 2 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					# 1. {style:upper-roman}
					# 2.
					# 3.
				` ) );
			} );

			it( 'should change `listStyle` attribute for all the following items after the first one is changed', () => {
				_setModelData( model, modelList( `
					# 1. {style:upper-roman}
					# 2.
					# 3.
				` ) );

				model.change( writer => {
					writer.setAttribute( 'listStyle', 'decimal', model.document.getRoot().getChild( 0 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					# 1. {style:decimal}
					# 2.
					# 3.
				` ) );
			} );
		} );

		describe( 'conversion', () => {
			describe( 'upcast', () => {
				it( 'should upcast to `listStyle` property (bulleted, default)', () => {
					editor.setData( '<ul><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						* Foo {id:a00} {style:default}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (numbered, default)', () => {
					editor.setData( '<ol><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:default}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (bulleted, listStyleType="circle")', () => {
					editor.setData( '<ul style="list-style-type:circle;"><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						* Foo {id:a00} {style:circle}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (numbered, listStyleType="decimal")', () => {
					editor.setData( '<ol style="list-style-type:decimal;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:decimal}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (bulleted, type="square")', () => {
					editor.setData( '<ul type="square"><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						* Foo {id:a00} {style:square}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (numbered, type="A")', () => {
					editor.setData( '<ol type="A"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:upper-latin}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (bulleted, list-style-type="circle" type="square")', () => {
					editor.setData( '<ul style="list-style-type:circle;" type="circle"><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						* Foo {id:a00} {style:circle}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (numbered, list-style-type="decimal" type="A")', () => {
					editor.setData( '<ol type="A" style="list-style-type:decimal"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:decimal}
					` ) );
				} );

				it( 'should upcast to `listStyle` property using CSS list style aliases (lower-latin -> lower-latin)', () => {
					editor.setData( '<ol style="list-style-type:lower-latin;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:lower-latin}
					` ) );
				} );

				it( 'should upcast to `listStyle` property using CSS list style aliases (lower-alpha -> lower-latin)', () => {
					editor.setData( '<ol style="list-style-type:lower-alpha;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:lower-latin}
					` ) );
				} );

				it( 'should upcast to `listStyle` property using CSS list style aliases (upper-latin -> upper-latin)', () => {
					editor.setData( '<ol style="list-style-type:upper-latin;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:upper-latin}
					` ) );
				} );

				it( 'should upcast to `listStyle` property using CSS list style aliases (upper-alpha -> upper-latin)', () => {
					editor.setData( '<ol style="list-style-type:upper-alpha;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:upper-latin}
					` ) );
				} );
			} );

			describe( 'downcast', () => {
				it( 'should downcast to `list-style-type` style (bulleted, default)', () => {
					_setModelData( model, modelList( `
						* Foo {style:default}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ul><li>Foo</li></ul>' );
				} );

				it( 'should downcast to `list-style-type` style (bulleted, circle)', () => {
					_setModelData( model, modelList( `
						* Foo {style:circle}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe(
						'<ul style="list-style-type:circle;"><li>Foo</li></ul>'
					);
				} );

				it( 'should downcast to `list-style-type` style (numbered, default)', () => {
					_setModelData( model, modelList( `
						# Foo {style:default}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ol><li>Foo</li></ol>' );
				} );

				it( 'should downcast to `list-style-type` style (numbered, decimal)', () => {
					_setModelData( model, modelList( `
						# Foo {style:decimal}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe(
						'<ol style="list-style-type:decimal;"><li>Foo</li></ol>'
					);
				} );
			} );
		} );

		describe( 'indenting lists', () => {
			it( 'should reset `listStyle` attribute after indenting a single item', () => {
				_setModelData( model, modelList( `
					* 1. {style:circle}
					  * 1a. {style:square}
					* 2.
					* 3.[]
					* 4.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					* 1. {style:circle}
					  * 1a. {style:square}
					* 2.
					  * 3.[] {style:default}
					* 4.
				` ) );
			} );

			it( 'should reset `listStyle` attribute after indenting a few items', () => {
				_setModelData( model, modelList( `
					# 1. {style:decimal}
					# [2.
					# 3.]
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {style:decimal}
					  # [2. {style:default}
					  # 3.]
				` ) );
			} );

			it( 'should copy `listStyle` attribute after indenting a single item into previously nested list', () => {
				_setModelData( model, modelList( `
					* 1. {style:circle}
					  * 1a. {style:square}
					  * 1b.
					* 2.[]
					* 3.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					* 1. {style:circle}
					  * 1a. {style:square}
					  * 1b.
					  * 2.[]
					* 3.
				` ) );
			} );

			it( 'should copy `listStyle` attribute after indenting a few items into previously nested list', () => {
				_setModelData( model, modelList( `
					* 1. {style:circle}
					  * 1a. {style:square}
					  * 1b.
					* [2.
					* 3.]
					* 4.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					* 1. {style:circle}
					  * 1a. {style:square}
					  * 1b.
					  * [2.
					  * 3.]
					* 4.
				` ) );
			} );
		} );
	} );

	describe( 'listStyle (type attribute)', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing, UndoEditing ],
				list: {
					properties: { styles: { useAttribute: true }, startIndex: false, reversed: false }
				}
			} );

			model = editor.model;

			stubUid();
		} );

		describe( 'command', () => {
			it( 'should register `listStyle` command with support for all style types except `decimal-leading-zero`', () => {
				const command = editor.commands.get( 'listStyle' );

				expect( command.isStyleTypeSupported( 'disc' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'circle' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'square' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'decimal' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'decimal-leading-zero' ) ).toBe( false );
				expect( command.isStyleTypeSupported( 'lower-roman' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'upper-roman' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'lower-alpha' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'upper-alpha' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'lower-latin' ) ).toBe( true );
				expect( command.isStyleTypeSupported( 'upper-latin' ) ).toBe( true );
			} );
		} );

		describe( 'conversion', () => {
			describe( 'upcast', () => {
				it( 'should upcast to `listStyle` property (bulleted, default)', () => {
					editor.setData( '<ul><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						* Foo {id:a00} {style:default}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (numbered, default)', () => {
					editor.setData( '<ol><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:default}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (bulleted, listStyleType="circle")', () => {
					editor.setData( '<ul style="list-style-type:circle;"><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						* Foo {id:a00} {style:circle}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (numbered, listStyleType="decimal")', () => {
					editor.setData( '<ol style="list-style-type:decimal;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:decimal}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (bulleted, type="square")', () => {
					editor.setData( '<ul type="square"><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						* Foo {id:a00} {style:square}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (numbered, type="A")', () => {
					editor.setData( '<ol type="A"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:upper-latin}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (bulleted, list-style-type="circle" type="square")', () => {
					editor.setData( '<ul style="list-style-type:circle;" type="circle"><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						* Foo {id:a00} {style:circle}
					` ) );
				} );

				it( 'should upcast to `listStyle` property (numbered, list-style-type="decimal" type="A")', () => {
					editor.setData( '<ol type="A" style="list-style-type:decimal"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:decimal}
					` ) );
				} );

				it( 'should upcast to `listStyle` property using CSS list style aliases (lower-latin -> lower-latin)', () => {
					editor.setData( '<ol style="list-style-type:lower-latin;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:lower-latin}
					` ) );
				} );

				it( 'should upcast to `listStyle` property using CSS list style aliases (lower-alpha -> lower-latin)', () => {
					editor.setData( '<ol style="list-style-type:lower-alpha;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:lower-latin}
					` ) );
				} );

				it( 'should upcast to `listStyle` property using CSS list style aliases (upper-latin -> upper-latin)', () => {
					editor.setData( '<ol style="list-style-type:upper-latin;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:upper-latin}
					` ) );
				} );

				it( 'should upcast to `listStyle` property using CSS list style aliases (upper-alpha -> upper-latin)', () => {
					editor.setData( '<ol style="list-style-type:upper-alpha;"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
						# Foo {id:a00} {style:upper-latin}
					` ) );
				} );
			} );

			describe( 'downcast', () => {
				it( 'should downcast to `type` attribute (bulleted, default)', () => {
					_setModelData( model, modelList( `
						* Foo {style:default}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ul><li>Foo</li></ul>' );
				} );

				it( 'should downcast to `type` attribute (bulleted, circle)', () => {
					_setModelData( model, modelList( `
						* Foo {style:circle}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ul type="circle"><li>Foo</li></ul>' );
				} );

				it( 'should downcast to `type` attribute (numbered, default)', () => {
					_setModelData( model, modelList( `
						# Foo {style:default}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ol><li>Foo</li></ol>' );
				} );

				it( 'should downcast to `type` attribute (numbered, decimal)', () => {
					_setModelData( model, modelList( `
						# Foo {style:decimal}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ol type="1"><li>Foo</li></ol>' );
				} );

				it( 'should downcast to `type` attribute (numbered, decimal-leading-zero)', () => {
					_setModelData( model, modelList( `
						# Foo {style:decimal-leading-zero}
					` ) );

					expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ol><li>Foo</li></ol>' );
				} );
			} );
		} );
	} );

	describe( 'listReversed', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing, UndoEditing ],
				list: {
					properties: { styles: false, startIndex: false, reversed: true }
				}
			} );

			model = editor.model;
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		describe( 'schema rules', () => {
			it( 'should not allow set `listStyle` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listStyle' ) ).toBe( false );
			} );

			it( 'should not allow set `listReversed` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listReversed' ) ).toBe( true );
			} );

			it( 'should allow set `listStart` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listStart' ) ).toBe( false );
			} );
		} );

		describe( 'post-fixer', () => {
			it( 'should ensure that all item in a single list have the same `listReversed` attribute', () => {
				_setModelData( model, modelList( `
					# 1. {reversed:true}
					# 2.
					# 3. {reversed:false}
					# 4.
					  # 4.1. {reversed:false}
					  # 4.2. {reversed:true}
					  # 4.3. {reversed:false}
					    # 4.3.1. {reversed:true}
						# 4.3.2. {reversed:false}
					# 5. {reversed:true}
				` ) );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					# 1. {reversed:true}
					# 2.
					# 3.
					# 4.
					  # 4.1. {reversed:false}
					  # 4.2.
					  # 4.3.
					    # 4.3.1. {reversed:true}
					    # 4.3.2.
					# 5.
				` ) );
			} );

			it( 'should ensure that all list item have the same `listReversed` after removing a block between them', () => {
				_setModelData( model,
					'<paragraph listItemId="01" listReversed="true" listType="numbered">1.</paragraph>' +
					'<paragraph listItemId="02" listReversed="true" listType="numbered">2.</paragraph>' +
					'<paragraph>Foo</paragraph>' +
					'<paragraph listItemId="03" listReversed="false" listType="numbered">3.</paragraph>' +
					'<paragraph listItemId="04" listReversed="false" listType="numbered">4.</paragraph>'
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 2 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
					'<paragraph listItemId="01" listReversed="true" listType="numbered">1.</paragraph>' +
					'<paragraph listItemId="02" listReversed="true" listType="numbered">2.</paragraph>' +
					'<paragraph listItemId="03" listReversed="true" listType="numbered">3.</paragraph>' +
					'<paragraph listItemId="04" listReversed="true" listType="numbered">4.</paragraph>'
				);
			} );

			it( 'should restore `listReversed` attribute after it\'s changed in one of the following items', () => {
				_setModelData( model, modelList( `
					# 1. {reversed:true}
					# 2.
					# 3.
				` ) );

				model.change( writer => {
					writer.setAttribute( 'listReversed', false, model.document.getRoot().getChild( 2 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					# 1. {reversed:true}
					# 2.
					# 3.
				` ) );
			} );

			it( 'should change `listReversed` attribute for all the following items after the first one is changed', () => {
				_setModelData( model, modelList( `
					# 1. {reversed:false}
					# 2.
					# 3.
				` ) );

				model.change( writer => {
					writer.setAttribute( 'listReversed', true, model.document.getRoot().getChild( 0 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					# 1. {reversed:true}
					# 2.
					# 3.
				` ) );
			} );
		} );

		describe( 'indenting lists', () => {
			it( 'should reset `listReversed` attribute after indenting a single item', () => {
				_setModelData( model, modelList( `
					# 1. {reversed:true}
					  # 1a. {reversed:true}
					# 2.
					# 3.[]
					# 4.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {reversed:true}
					  # 1a. {reversed:true}
					# 2.
					  # 3.[] {reversed:false}
					# 4.
				` ) );
			} );

			it( 'should reset `listReversed` attribute after indenting a few items', () => {
				_setModelData( model, modelList( `
					# 1. {reversed:true}
					# [2.
					# 3.]
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {reversed:true}
					  # [2. {reversed:false}
					  # 3.]
				` ) );
			} );

			it( 'should copy `listReversed` attribute after indenting a single item into previously nested list', () => {
				_setModelData( model, modelList( `
					# 1. {reversed:false}
					  # 1a. {reversed:true}
					  # 1b.
					# 2.[]
					# 3.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {reversed:false}
					  # 1a. {reversed:true}
					  # 1b.
					  # 2.[]
					# 3.
				` ) );
			} );

			it( 'should copy `listReversed` attribute after indenting a few items into previously nested list', () => {
				_setModelData( model, modelList( `
					# 1. {reversed:false}
					  # 1a. {reversed:true}
					  # 1b.
					# [2.
					# 3.]
					# 4.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {reversed:false}
					  # 1a. {reversed:true}
					  # 1b.
					  # [2.
					  # 3.]
					# 4.
				` ) );
			} );

			it( 'should not do anything with bulleted lists', () => {
				_setModelData( model, modelList( `
					* 1.
					* 2.[]
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					* 1.
					  * 2.[]
				` ) );
			} );
		} );
	} );

	describe( 'listStart', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing, UndoEditing ],
				list: {
					properties: { styles: false, startIndex: true, reversed: false }
				}
			} );

			model = editor.model;
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		describe( 'schema rules', () => {
			it( 'should allow set `listStyle` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listStyle' ) ).toBe( false );
			} );

			it( 'should not allow set `listReversed` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listReversed' ) ).toBe( false );
			} );

			it( 'should not allow set `listStart` on the `paragraph`', () => {
				expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listStart' ) ).toBe( true );
			} );
		} );

		describe( 'conversion', () => {
			describe( 'upcast', () => {
				beforeEach( () => {
					const newListTypeDefinitions = [
						{ listType: 'customNumbered', viewElementName: 'ol' },
						{ listType: 'customBulleted', viewElementName: 'ul' }
					];

					newListTypeDefinitions.forEach( listDef => {
						editor.conversion.for( 'upcast' ).add( dispatcher => {
							dispatcher.on(
								`element:${ listDef.viewElementName }`,
								( evt, data, conversionApi ) => {
									const viewItem = data.viewItem;

									if ( !data.modelRange ) {
										Object.assign( data, conversionApi.convertChildren( data.viewItem, data.modelCursor ) );
									}

									if ( !conversionApi.consumable.test( viewItem, { classes: 'foo' } ) ) {
										return;
									}

									const items = Array.from( data.modelRange.getItems( { shallow: true } ) )
										.filter( item => model.schema.checkAttribute( item, 'listItemId' ) );

									if ( !items.length ) {
										return;
									}

									conversionApi.consumable.consume( viewItem, { classes: 'foo' } );

									const referenceIndent = items[ 0 ].getAttribute( 'listIndent' );

									for ( const item of items ) {
										if ( item.getAttribute( 'listIndent' ) == referenceIndent ) {
											conversionApi.writer.setAttribute( 'listType', listDef.listType, item );
										}
									}
								},
								{ priority: 'low' }
							);
						} );
					} );

					stubUid();
				} );

				it( 'should upcast `start` attribute for customNumbered list', () => {
					editor.setData( '<ol class="foo" start="7"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						'<paragraph listIndent="0" listItemId="a00" listStart="7" listType="customNumbered">Foo</paragraph>'
					);
				} );

				it( 'should upcast `start` attribute for standard numbered list', () => {
					editor.setData( '<ol start="7"><li>Foo</li></ol>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						'<paragraph listIndent="0" listItemId="a00" listStart="7" listType="numbered">Foo</paragraph>'
					);
				} );

				it( 'should not upcast `start` attribute for customBulleted list', () => {
					editor.setData( '<ul class="foo" start="7"><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						'<paragraph listIndent="0" listItemId="a00" listType="customBulleted">Foo</paragraph>'
					);
				} );

				it( 'should not upcast `start` attribute for standard bulleted list', () => {
					editor.setData( '<ul start="7"><li>Foo</li></ul>' );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						'<paragraph listIndent="0" listItemId="a00" listType="bulleted">Foo</paragraph>'
					);
				} );
			} );
		} );

		describe( 'post-fixer', () => {
			it( 'should ensure that all item in a single list have the same `listStart` attribute', () => {
				_setModelData( model, modelList( `
					# 1. {start:2}
					# 2.
					# 3. {start:5}
					# 4.
					  # 4.1. {start:3}
					  # 4.2. {start:7}
					  # 4.3. {start:1}
					    # 4.3.1. {start:42}
					    # 4.3.2. {start:1}
					# 5. {start:8}
				` ) );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					# 1. {start:2}
					# 2.
					# 3.
					# 4.
					  # 4.1. {start:3}
					  # 4.2.
					  # 4.3.
					    # 4.3.1. {start:42}
					    # 4.3.2.
					# 5.
				` ) );
			} );

			it( 'should ensure that all list item have the same `listStart` after removing a block between them', () => {
				_setModelData( model,
					'<paragraph listItemId="01" listStart="2" listType="numbered">1.</paragraph>' +
					'<paragraph listItemId="02" listStart="2" listType="numbered">2.</paragraph>' +
					'<paragraph>Foo</paragraph>' +
					'<paragraph listItemId="03" listStart="7" listType="numbered">3.</paragraph>' +
					'<paragraph listItemId="04" listStart="7" listType="numbered">4.</paragraph>'
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 2 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
					'<paragraph listItemId="01" listStart="2" listType="numbered">1.</paragraph>' +
					'<paragraph listItemId="02" listStart="2" listType="numbered">2.</paragraph>' +
					'<paragraph listItemId="03" listStart="2" listType="numbered">3.</paragraph>' +
					'<paragraph listItemId="04" listStart="2" listType="numbered">4.</paragraph>'
				);
			} );

			it( 'should restore `listStart` attribute after it\'s changed in one of the following items', () => {
				_setModelData( model, modelList( `
					# 1. {start:2}
					# 2.
					# 3.
				` ) );

				model.change( writer => {
					writer.setAttribute( 'listStart', 5, model.document.getRoot().getChild( 2 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					# 1. {start:2}
					# 2.
					# 3.
				` ) );
			} );

			it( 'should change `listStart` attribute for all the following items after the first one is changed', () => {
				_setModelData( model, modelList( `
					# 1. {start:2}
					# 2.
					# 3.
				` ) );

				model.change( writer => {
					writer.setAttribute( 'listStart', 5, model.document.getRoot().getChild( 0 ) );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelList( `
					# 1. {start:5}
					# 2.
					# 3.
				` ) );
			} );
		} );

		describe( 'indenting lists', () => {
			it( 'should reset `listStart` attribute after indenting a single item', () => {
				_setModelData( model, modelList( `
					# 1. {start:5}
					  # 1a. {start:3}
					# 2.
					# 3.[]
					# 4.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {start:5}
					  # 1a. {start:3}
					# 2.
					  # 3.[] {start:1}
					# 4.
				` ) );
			} );

			it( 'should reset `listStart` attribute after indenting a few items', () => {
				_setModelData( model, modelList( `
					# 1. {start:2}
					# [2.
					# 3.]
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {start:2}
					  # [2. {start:1}
					  # 3.]
				` ) );
			} );

			it( 'should copy `listStart` attribute after indenting a single item into previously nested list', () => {
				_setModelData( model, modelList( `
					# 1. {start:3}
					  # 1a. {start:7}
					  # 1b.
					# 2.[]
					# 3.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {start:3}
					  # 1a. {start:7}
					  # 1b.
					  # 2.[]
					# 3.
				` ) );
			} );

			it( 'should copy `listStart` attribute after indenting a few items into previously nested list', () => {
				_setModelData( model, modelList( `
					# 1. {start:42}
					  # 1a. {start:2}
					  # 1b.
					# [2.
					# 3.]
					# 4.
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					# 1. {start:42}
					  # 1a. {start:2}
					  # 1b.
					  # [2.
					  # 3.]
					# 4.
				` ) );
			} );

			it( 'should not do anything with bulleted lists', () => {
				_setModelData( model, modelList( `
					* 1.
					* 2.[]
				` ) );

				editor.execute( 'indentList' );

				expect( _getModelData( model ) ).toEqualMarkup( modelList( `
					* 1.
					  * 2.[]
				` ) );
			} );
		} );
	} );

	describe( 'listContinue', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing, UndoEditing, BoldEditing ],
				list: {
					properties: { styles: false, startIndex: true, reversed: true, continueNumbering: true }
				}
			} );

			model = editor.model;
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should keep the link when a list item from another list is moved before the continued list', () => {
			_setModelData( model,
				numberedItem( 'a', 'A1' ) +
				numberedItem( 'b', 'A2' ) +
				'<paragraph>Separator</paragraph>' +
				numberedItem( 'c', 'B1', { continued: true, start: 3 } ) +
				'<paragraph>Other</paragraph>' +
				numberedItem( 'd', 'C1' )
			);

			const root = model.document.getRoot();

			model.change( writer => writer.move( writer.createRangeOn( root.getChild( 5 ) ), root, 3 ) );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li>A1</li><li>A2</li></ol><p>Separator</p><ol start="3" data-list-continue="true"><li>C1</li><li>B1</li></ol>' +
				'<p>Other</p>'
			);
		} );

		it( 'should not loop when a list with the same start index in the data joins a continued list', () => {
			editor.setData(
				'<ol><li>A</li></ol><p>Separator</p><ol start="2" data-list-continue="true"><li>B</li></ol><ol start="2"><li>C</li></ol>'
			);

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li>A</li></ol><p>Separator</p><ol start="2" data-list-continue="true"><li>B</li><li>C</li></ol>'
			);
		} );

		it( 'should not loop when a list with the same start index is pasted into a continued list', () => {
			editor.setData( '<ol><li>A1</li><li>A2</li></ol><p>Separator</p><ol start="3" data-list-continue="true"><li>B1</li></ol>' );

			const root = model.document.getRoot();

			model.change( writer => writer.setSelection( root.getChild( 3 ), 'end' ) );
			editor.execute( 'enter' );
			model.insertContent( editor.data.parse( '<ol start="3"><li>P1</li></ol>' ) );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li>A1</li><li>A2</li></ol><p>Separator</p><ol start="3" data-list-continue="true"><li>B1</li><li>P1</li></ol>'
			);
		} );

		it( 'should not link a list when the lists merge after the content between them is removed', () => {
			_setModelData( model,
				numberedItem( 'a', 'A1', { start: 5 } ) +
				'<paragraph>Separator</paragraph>' +
				numberedItem( 'c', 'B1', { continued: true, start: 6 } )
			);

			const root = model.document.getRoot();

			model.change( writer => writer.remove( root.getChild( 1 ) ) );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual( '<ol start="5"><li>A1</li><li>B1</li></ol>' );
		} );

		it( 'should mark the attributes that describe the whole list with the `copyOnListContinue` property', () => {
			for ( const attributeName of [ 'listType', 'listStyle', 'listReversed' ] ) {
				expect( model.schema.getAttributeProperties( attributeName ).copyOnListContinue ).toBe( true );
			}

			for ( const attributeName of [ 'listIndent', 'listItemId', 'listStart', 'listContinue' ] ) {
				expect( model.schema.getAttributeProperties( attributeName ).copyOnListContinue ).toBeUndefined();
			}
		} );

		it( 'should copy only the attributes with the `copyOnListContinue` property to a paragraph that continues a list', () => {
			model.schema.extend( '$listItem', { allowAttributes: [ 'customListAttribute', 'otherListAttribute' ] } );
			model.schema.setAttributeProperties( 'customListAttribute', { copyOnListContinue: true } );

			_setModelData( model,
				'<paragraph customListAttribute="foo" listIndent="0" listItemId="a" listType="numbered" ' +
					'otherListAttribute="bar">A1</paragraph>' +
				'<paragraph>Separator</paragraph>' +
				'<paragraph>[]B1</paragraph>'
			);

			editor.execute( 'listContinue', { continued: true } );

			const block = model.document.getRoot().getChild( 2 );

			expect( block.getAttribute( 'customListAttribute' ) ).toBe( 'foo' );
			expect( block.hasAttribute( 'otherListAttribute' ) ).toBe( false );
		} );

		it( 'should copy the list attributes of the previous list to a paragraph that continues it', () => {
			_setModelData( model,
				numberedItem( 'a', 'A1', { reversed: true, start: 5 } ) +
				'<paragraph>Separator</paragraph>' +
				'<paragraph>[]B1</paragraph>'
			);

			editor.execute( 'listContinue', { continued: true } );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol reversed="reversed" start="5"><li>A1</li></ol><p>Separator</p>' +
				'<ol reversed="reversed" start="4" data-list-continue="true"><li>B1</li></ol>'
			);
		} );

		it( 'should turn a paragraph after a list into a list that continues it', () => {
			_setModelData( model,
				numberedItem( 'a', 'A1' ) +
				numberedItem( 'b', 'A2' ) +
				'<paragraph>Separator</paragraph>' +
				'<paragraph>[]B1</paragraph>'
			);

			editor.execute( 'listContinue', { continued: true } );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li>A1</li><li>A2</li></ol><p>Separator</p><ol start="3" data-list-continue="true"><li>B1</li></ol>'
			);

			editor.execute( 'undo' );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li>A1</li><li>A2</li></ol><p>Separator</p><p>B1</p>'
			);
		} );

		it( 'should keep the link when a block before the continued list becomes its first item', () => {
			_setModelData( model,
				numberedItem( 'a', 'A1' ) +
				numberedItem( 'b', 'A2' ) +
				'<paragraph>Separator</paragraph>' +
				'<paragraph>[]B0</paragraph>' +
				numberedItem( 'c', 'B1', { continued: true, start: 3 } )
			);

			editor.execute( 'numberedList' );

			const root = model.document.getRoot();

			expect( root.getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( true );
			expect( root.getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( true );
			expect( root.getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 3 );

			// The list still follows the previous list.
			model.change( writer => {
				writer.insertElement( 'paragraph', { listType: 'numbered', listIndent: 0, listItemId: 'x' }, root, 0 );
			} );

			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 4 );
			expect( root.getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 4 );
		} );

		it( 'should register the `listContinue` command', () => {
			expect( editor.commands.get( 'listContinue' ) ).toBeInstanceOf( ListContinueCommand );
		} );

		it( 'should not register the `listContinue` command when `continueNumbering` is disabled', async () => {
			const editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing ],
				list: {
					properties: { styles: false, startIndex: true }
				}
			} );

			expect( editor.commands.get( 'listContinue' ) ).toBeUndefined();
			expect( editor.model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listContinue' ) ).toBe( false );
			expect( editor.model.schema.getAttributeProperties( 'listType' ).copyOnListContinue ).toBeUndefined();

			await editor.destroy();
		} );

		it( 'should upcast an invalid start index of a continued list as with no link when `continueNumbering` is disabled', async () => {
			const editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing ],
				list: {
					properties: { styles: false, startIndex: true }
				}
			} );

			editor.setData(
				'<ol start="abc" data-list-continue="true"><li>A1</li></ol>' +
				'<p>Separator</p>' +
				'<ol start="-2" data-list-continue="true"><li>B1</li></ol>'
			);

			expect( editor.model.document.getRoot().getChild( 0 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( editor.model.document.getRoot().getChild( 2 ).getAttribute( 'listStart' ) ).toBe( 1 );

			await editor.destroy();
		} );

		it( 'should not register the `listContinue` command when `startIndex` is disabled', async () => {
			const editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing ],
				list: {
					properties: { styles: false, continueNumbering: true }
				}
			} );

			expect( editor.commands.get( 'listContinue' ) ).toBeUndefined();

			await editor.destroy();
		} );

		it( 'should allow the `listContinue` attribute on the `paragraph`', () => {
			expect( model.schema.checkAttribute( [ '$root', 'paragraph' ], 'listContinue' ) ).toBe( true );
		} );

		describe( 'post-fixer', () => {
			it( 'should add the default `listContinue` attribute to numbered list items only', () => {
				_setModelData( model,
					'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
					'<paragraph listIndent="0" listItemId="b" listType="bulleted">B</paragraph>'
				);

				const [ numbered, bulleted ] = model.document.getRoot().getChildren();

				expect( numbered.getAttribute( 'listContinue' ) ).toBe( false );
				expect( bulleted.hasAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should continue the numbering of the previous list separated by other content', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true } ) +
					numberedItem( 'd', 'B2', { continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 1, 1, null, 3, 3 ] );
			} );

			it( 'should continue the numbering of the previous list with a custom start index', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1', { start: 5 } ) +
					numberedItem( 'b', 'A2', { start: 5 } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 5, 5, null, 7 ] );
			} );

			it( 'should continue the numbering through a chain of continued lists', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { continued: true } ) +
					numberedItem( 'c', 'B2', { continued: true } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'd', 'C1', { continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 1, null, 2, 2, null, 4 ] );
			} );

			it( 'should not change the start index of a list that does not continue the previous list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { start: 7 } )
				);

				expect( getListStarts() ).toEqual( [ 1, null, 7 ] );
			} );

			it( 'should start a continued list without a previous list from 1', () => {
				_setModelData( model,
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'a', 'A1', { start: 4, continued: true } )
				);

				expect( getListStarts() ).toEqual( [ null, 1 ] );
			} );

			it( 'should continue the previous list with the start index stored as a string', () => {
				editor.setData( '<ol start="3"><li>A1</li></ol><p>Separator</p><ol><li>B1</li></ol>' );

				model.change( writer => {
					writer.setSelection( model.document.getRoot().getChild( 2 ), 0 );
				} );

				editor.execute( 'listContinue', { continued: true } );

				expect( getListStarts() ).toEqual( [ '3', null, 4 ] );
			} );

			it( 'should count a multi-block list item once', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'a', 'A1 second block' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 3 ] );
			} );

			it( 'should not count nested list items of the previous list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A1.1', { indent: 1 } ) +
					numberedItem( 'c', 'A1.2', { indent: 1 } ) +
					numberedItem( 'd', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'e', 'B1', { continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, null, 3 ] );
			} );

			it( 'should continue the previous nested list at the same indentation level', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A1.1', { indent: 1 } ) +
					numberedItem( 'c', 'A1.2', { indent: 1 } ) +
					numberedItem( 'a', 'A1 second block' ) +
					numberedItem( 'd', 'A1.3', { indent: 1, continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, 3 ] );
			} );

			it( 'should skip lists of other types between the continued lists', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph listIndent="0" listItemId="c" listType="bulleted">Bulleted</paragraph>' +
					numberedItem( 'd', 'B1', { continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 1, 1, null, 3 ] );
			} );

			it( 'should continue only a previous list of the same type', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					'<paragraph listIndent="0" listItemId="b" listStart="1" listType="customNumbered">B1</paragraph>' +
					'<paragraph listIndent="0" listItemId="c" listStart="1" listType="customNumbered">B2</paragraph>' +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'd', 'C1', { continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 1, null, 1, 1, null, 2 ] );
			} );

			it( 'should not continue a reversed list in a list in the ascending order', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1', { start: 5, reversed: true } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { start: 7, continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 5, null, 1 ] );
			} );

			it( 'should not continue a list in the ascending order in a reversed list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { start: 7, continued: true, reversed: true } ) +
					numberedItem( 'c', 'B2', { start: 7, continued: true, reversed: true } )
				);

				// A reversed list that cannot continue any list ends at 1.
				expect( getListStarts() ).toEqual( [ 1, null, 2, 2 ] );
			} );

			it( 'should continue the numbering of a reversed list in a reversed list (counting down)', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1', { start: 5, reversed: true } ) +
					numberedItem( 'b', 'A2', { start: 5, reversed: true } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true, reversed: true } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'd', 'C1', { continued: true, reversed: true } ) +
					numberedItem( 'e', 'C2', { continued: true, reversed: true } )
				);

				// 5, 4 | 3 | 2, 1.
				expect( getListStarts() ).toEqual( [ 5, 5, null, 3, null, 2, 2 ] );
			} );

			it( 'should count down below zero', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1', { reversed: true } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { continued: true, reversed: true } ) +
					numberedItem( 'c', 'B2', { continued: true, reversed: true } )
				);

				// 1 | 0, -1.
				expect( getListStarts() ).toEqual( [ 1, null, 0, 0 ] );
				expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
					'<ol reversed="reversed"><li>A1</li></ol>' +
					'<p>Separator</p>' +
					'<ol reversed="reversed" start="0" data-list-continue="true"><li>B1</li><li>B2</li></ol>'
				);
			} );

			it( 'should not continue a nested list in another parent list item', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A1.1', { indent: 1 } ) +
					numberedItem( 'c', 'A1.2', { indent: 1 } ) +
					numberedItem( 'd', 'A2' ) +
					numberedItem( 'e', 'A2.1', { indent: 1, start: 4, continued: true } )
				);

				expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, 1 ] );
			} );

			it( 'should update the continued list when an item is added to the previous list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { continued: true } )
				);

				model.change( writer => {
					const item = writer.createElement( 'paragraph', {
						listType: 'numbered', listIndent: 0, listItemId: 'x', listStart: 1, listContinue: false
					} );

					writer.insert( item, model.document.getRoot(), 1 );
				} );

				expect( getListStarts() ).toEqual( [ 1, 1, null, 3 ] );
			} );

			it( 'should update the continued list when an item is removed from the previous list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true } )
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 1 ) );
				} );

				expect( getListStarts() ).toEqual( [ 1, null, 2 ] );
			} );

			it( 'should update the continued list when the start index of the previous list changes', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { continued: true } )
				);

				model.change( writer => {
					writer.setAttribute( 'listStart', 10, model.document.getRoot().getChild( 0 ) );
				} );

				expect( getListStarts() ).toEqual( [ 10, null, 11 ] );
			} );

			it( 'should keep the numbering when only text is changed', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { continued: true } )
				);

				model.change( writer => {
					writer.insertText( 'x', model.document.getRoot().getChild( 0 ), 0 );
					writer.setAttribute( 'bold', true, writer.createRangeIn( model.document.getRoot().getChild( 0 ) ) );
				} );

				expect( getListStarts() ).toEqual( [ 1, null, 2 ] );
			} );

			it( 'should continue lists nested in other elements', () => {
				model.schema.register( 'container', { inheritAllFrom: '$container' } );
				editor.conversion.elementToElement( { model: 'container', view: 'div' } );

				_setModelData( model,
					'<container>' +
						numberedItem( 'a', 'A1' ) +
						'<paragraph>Separator</paragraph>' +
						numberedItem( 'b', 'B1', { continued: true } ) +
					'</container>'
				);

				const container = model.document.getRoot().getChild( 0 );

				expect( container.getChild( 2 ).getAttribute( 'listStart' ) ).toBe( 2 );
			} );

			it( 'should be undoable together with the change that triggered it', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true } )
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 1 ) );
				} );

				editor.execute( 'undo' );

				expect( getListStarts() ).toEqual( [ 1, 1, null, 3 ] );
			} );
		} );

		describe( 'indenting lists', () => {
			it( 'should reset `listContinue` of the indented items', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true } ) +
					numberedItem( 'd', 'B2[]', { continued: true } )
				);

				editor.execute( 'indentList' );

				const lastItem = model.document.getRoot().getChild( 4 );

				expect( lastItem.getAttribute( 'listContinue' ) ).toBe( false );
				expect( lastItem.getAttribute( 'listStart' ) ).toBe( 1 );
			} );
		} );

		describe( 'conversion', () => {
			it( 'should upcast the link between lists and recalculate the start index', () => {
				editor.setData(
					'<ol><li>A1</li><li>A2</li></ol>' +
					'<p>Separator</p>' +
					'<ol start="7" data-list-continue="true"><li>B1</li></ol>'
				);

				const lastItem = model.document.getRoot().getChild( 3 );

				expect( lastItem.getAttribute( 'listContinue' ) ).toBe( true );
				expect( lastItem.getAttribute( 'listStart' ) ).toBe( 3 );
			} );

			it( 'should keep the start index of a list loaded in place of a continued nested list', () => {
				editor.setData( '<ol><li>A1<ol data-list-continue="true"><li>A1.1</li></ol></li></ol>' );
				editor.setData( '<ol start="7"><li>B1</li></ol>' );

				expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ol start="7"><li>B1</li></ol>' );
			} );

			it( 'should upcast a list without the link', () => {
				editor.setData( '<ol><li>A1</li></ol><p>Separator</p><ol start="2"><li>B1</li></ol>' );

				const lastItem = model.document.getRoot().getChild( 2 );

				expect( lastItem.getAttribute( 'listContinue' ) ).toBe( false );
				expect( lastItem.getAttribute( 'listStart' ) ).toBe( '2' );
			} );

			it( 'should not link a list with the `data-list-continue="false"` attribute', () => {
				editor.setData( '<ol><li>A1</li></ol><p>Separator</p><ol start="5" data-list-continue="false"><li>B1</li></ol>' );

				const lastItem = model.document.getRoot().getChild( 2 );

				expect( lastItem.getAttribute( 'listContinue' ) ).toBe( false );
				expect( lastItem.getAttribute( 'listStart' ) ).toBe( '5' );
			} );

			it( 'should upcast a negative start index of a continued list', () => {
				editor.setData( '<ol start="-3" data-list-continue="true"><li>A1</li></ol>' );

				// There is no list to continue, so the start index is recalculated anyway.
				expect( model.document.getRoot().getChild( 0 ).getAttribute( 'listStart' ) ).toBe( 1 );
			} );

			it( 'should not upcast the link of a bulleted list', () => {
				editor.setData( '<ul data-list-continue="true"><li>A1</li></ul>' );

				expect( model.document.getRoot().getChild( 0 ).hasAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should round-trip the editor data', () => {
				const data =
					'<ol><li>A1</li><li>A2</li></ol>' +
					'<p>Separator</p>' +
					'<ol start="3" data-list-continue="true"><li>B1</li></ol>';

				editor.setData( data );

				expect( editor.getData( { skipListItemIds: true } ) ).toEqual( data );
			} );

			it( 'should always downcast the start index of a continued list', () => {
				_setModelData( model, numberedItem( 'a', 'A1', { continued: true } ) );

				expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
					'<ol start="1" data-list-continue="true"><li>A1</li></ol>'
				);
			} );

			it( 'should downcast the calculated start index to the data', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true } )
				);

				expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
					'<ol>' +
						'<li>A1</li>' +
						'<li>A2</li>' +
					'</ol>' +
					'<p>Separator</p>' +
					'<ol start="3" data-list-continue="true">' +
						'<li>B1</li>' +
					'</ol>'
				);
			} );

			it( 'should update the editing view of the continued list when the previous list changes', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1', { continued: true } )
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 0 ) );
				} );

				const viewList = editor.editing.view.document.getRoot().getChild( 2 );

				expect( viewList.name ).toBe( 'ol' );
				expect( viewList.getAttribute( 'start' ) ).toBe( '2' );
			} );

			it( 'should keep the link in the editing view list element', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { continued: true } )
				);

				const [ firstList, , secondList ] = editor.editing.view.document.getRoot().getChildren();

				expect( firstList.hasAttribute( 'data-list-continue' ) ).toBe( false );
				expect( secondList.getAttribute( 'data-list-continue' ) ).toBe( 'true' );
				expect( secondList.getAttribute( 'start' ) ).toBe( '2' );
			} );

			it( 'should remove the link from the editing view list element', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1[]', { continued: true } )
				);

				editor.execute( 'listContinue', { continued: false } );

				const viewList = editor.editing.view.document.getRoot().getChild( 2 );

				expect( viewList.hasAttribute( 'data-list-continue' ) ).toBe( false );
				expect( viewList.hasAttribute( 'start' ) ).toBe( false );
			} );
		} );

		describe( 'skip-level lists', () => {
			let editor, model;

			beforeEach( async () => {
				editor = await VirtualTestEditor.create( {
					plugins: [ Paragraph, ListPropertiesEditing, UndoEditing, Typing ],
					list: {
						enableSkipLevelLists: true,
						properties: { styles: false, startIndex: true, reversed: true, continueNumbering: true }
					}
				} );

				model = editor.model;
			} );

			afterEach( () => {
				return editor.destroy();
			} );

			function getListStarts() {
				return Array.from( model.document.getRoot().getChildren() ).map( node => node.getAttribute( 'listStart' ) ?? null );
			}

			it( 'should count the hidden item of a previous list that starts with a nested item', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1.1', { indent: 1 } ) +
					numberedItem( 'c', 'B1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'd', 'C1', { continued: true } )
				);

				// The hidden item that holds "B1.1" is number 1, and "B1" is number 2.
				expect( model.document.getRoot().getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 3 );
			} );

			it( 'should continue the numbering in a list that starts with a nested item', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'B1.1', { indent: 1 } ) +
					numberedItem( 'd', 'B1', { continued: true } )
				);

				// The hidden item that holds "B1.1" takes the start index, so "B1" is number 3.
				expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 2 );
				expect( editor.getData() ).toContain( '<ol start="2" data-list-continue="true"><li style="list-style-type:none;">' );
			} );

			it( 'should continue the numbering of a list that starts with a hidden item with a continued nested list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'A2.1', { indent: 1, continued: true } ) +
					numberedItem( 'd', 'A3' ) +
					numberedItem( 'e', 'A4' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'f', 'A5', { continued: true } )
				);

				// The hidden item holds "A2.1", so it stands for "A2", like in multi-level lists ("2.1.", "3.", "4.").
				const starts = Array.from( model.document.getRoot().getChildren() ).map( node => node.getAttribute( 'listStart' ) ?? null );

				expect( starts ).toEqual( [ 1, 1, null, 1, 2, 2, null, 5 ] );
				expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should not continue the numbering of a list because of a continued list nested in its visible item', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1' ) +
					numberedItem( 'c', 'B1.1', { indent: 1, continued: true } ) +
					numberedItem( 'd', 'B2' )
				);

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listStart' ) ).toBe( 1 );
				expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 1 );
			} );

			it( 'should count down in a reversed list that starts with a hidden item with a continued nested list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A', { reversed: true, start: 5 } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'A.1', { indent: 1, continued: true, reversed: true } ) +
					numberedItem( 'c', 'B', { reversed: true } )
				);

				// The hidden item stands for "A" (5), so "B" is 4.
				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 5 );
			} );

			it( 'should not set the start attribute of a reversed list with the default start index in a document fragment', () => {
				_setModelData( model,
					numberedItem( 'a', '[A1', { reversed: true } ) +
					numberedItem( 'b', 'A2]', { reversed: true } )
				);

				const content = model.getSelectedContent( model.document.selection );

				expect( editor.data.stringify( content ) ).toBe(
					'<ol reversed="reversed"><li data-list-item-id="a">A1</li><li data-list-item-id="b">A2</li></ol>'
				);
			} );

			it( 'should set the start index of a reversed list continued by the nested list in its hidden first item', () => {
				_setModelData( model,
					numberedItem( 'a', 'A', { reversed: true } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'A.1', { indent: 1, continued: true, reversed: true } ) +
					numberedItem( 'c', 'B', { reversed: true } ) +
					numberedItem( 'd', 'C', { reversed: true } )
				);

				// The hidden item stands for "A" (1), so "B" is 0. Without the `start` attribute, the browser would number
				// the list from the number of its items.
				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 1 );
				expect( editor.getData() ).toContain( '<ol reversed="reversed" start="1"><li style="list-style-type:none;">' );
				expect( editor.editing.view.document.getRoot().getChild( 2 ).getAttribute( 'start' ) ).toBe( '1' );
			} );

			it( 'should update the start index in the editing view when the nested list in the hidden first item is unlinked', () => {
				_setModelData( model,
					numberedItem( 'a', 'A', { reversed: true } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', '[]A.1', { indent: 1, continued: true, reversed: true } ) +
					numberedItem( 'c', 'B', { reversed: true } )
				);

				const getViewList = () => editor.editing.view.document.getRoot().getChild( 2 );

				editor.execute( 'listContinue', { continued: false } );

				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 1 );
				expect( getViewList().hasAttribute( 'start' ) ).toBe( false );
				expect( editor.editing.view.document.getRoot().childCount ).toBe( 3 );

				editor.execute( 'listContinue', { continued: true } );

				expect( getViewList().getAttribute( 'start' ) ).toBe( '1' );
				expect( editor.editing.view.document.getRoot().childCount ).toBe( 3 );
			} );

			it( 'should restart the numbering of a list continued by the nested list in its hidden first item when it is unlinked', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					numberedItem( 'c', 'A3' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'd', '[]A3.1', { indent: 1, continued: true } ) +
					numberedItem( 'e', 'B' )
				);

				expect( model.document.getRoot().getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 3 );

				editor.execute( 'listContinue', { continued: false } );

				// Without the link, the hidden item does not stand for "A3" anymore, so it is number 1, and "B" is number 2.
				expect( model.document.getRoot().getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 1 );
				expect( editor.getData() ).toContain( '<p>Separator</p><ol><li style="list-style-type:none;"><ol><li' );
			} );

			describe( 'when the nested list in the hidden first item stops continuing the numbering', () => {
				beforeEach( () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A2' ) +
						numberedItem( 'c', 'A3' ) +
						'<paragraph>Separator[]</paragraph>' +
						numberedItem( 'd', 'A3.1', { indent: 1, continued: true } ) +
						numberedItem( 'e', 'B' )
					);
				} );

				it( 'should restart the numbering when the nested list is merged into the content before it', () => {
					model.change( writer => {
						writer.merge( writer.createPositionAfter( model.document.getRoot().getChild( 3 ) ) );
					} );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1 ] );
					expect( editor.getData() ).toContain( '<p>SeparatorA3.1</p><ol><li data-list-item-id="e">B</li></ol>' );
				} );

				it( 'should restart the numbering when the nested list is removed', () => {
					model.change( writer => {
						writer.remove( model.document.getRoot().getChild( 4 ) );
					} );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1 ] );
				} );

				it( 'should restart the numbering when the nested list is removed with the content before it', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A2' ) +
						'<paragraph>Separator</paragraph>' +
						'<paragraph>Removed</paragraph>' +
						numberedItem( 'c', 'A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'd', 'B' )
					);

					expect( getListStarts() ).toEqual( [ 1, 1, null, null, 1, 2 ] );

					model.change( writer => {
						const root = model.document.getRoot();

						writer.remove( writer.createRange( writer.createPositionAt( root, 3 ), writer.createPositionAt( root, 5 ) ) );
					} );

					expect( getListStarts() ).toEqual( [ 1, 1, null, 1 ] );
				} );

				it( 'should restart the numbering when the nested list is replaced with new content', () => {
					model.change( writer => {
						const root = model.document.getRoot();

						writer.remove( root.getChild( 4 ) );
						writer.insertElement( 'paragraph', root, 4 );
					} );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, null, 1 ] );
				} );

				it( 'should keep the start index of a list item inserted in place of the nested list', () => {
					model.change( writer => {
						const root = model.document.getRoot();
						const attributes = { listIndent: 0, listItemId: 'x', listType: 'numbered', listStart: 7 };

						writer.remove( root.getChild( 4 ) );
						writer.insertElement( 'paragraph', attributes, root, 4 );
					} );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 7, 7 ] );
				} );

				it( 'should restart the numbering when the nested list becomes a paragraph', () => {
					model.change( writer => {
						writer.setSelection( model.document.getRoot().getChild( 4 ), 0 );
					} );

					editor.execute( 'numberedList' );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, null, 1 ] );
				} );

				it( 'should restart the numbering when the content from the paragraph before the nested list is replaced', () => {
					model.change( writer => {
						const root = model.document.getRoot();

						writer.setSelection( writer.createRange(
							writer.createPositionAt( root.getChild( 3 ), 0 ),
							writer.createPositionAt( root.getChild( 4 ), 'end' )
						) );
					} );

					model.insertContent( _parseModel( '<paragraph>X</paragraph>', model.schema ) );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1 ] );
				} );

				it( 'should restart the numbering when the paragraph before the nested list becomes a list item', () => {
					model.change( writer => {
						const attributes = { listIndent: 0, listItemId: 'x', listType: 'bulleted' };

						writer.setAttributes( attributes, model.document.getRoot().getChild( 3 ) );
					} );

					expect( model.document.getRoot().getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 1 );
				} );

				it( 'should restart the numbering when a list item is inserted before the nested list', () => {
					model.change( writer => {
						const attributes = { listIndent: 0, listItemId: 'x', listType: 'bulleted' };

						writer.insertElement( 'paragraph', attributes, model.document.getRoot(), 4 );
					} );

					expect( model.document.getRoot().getChild( 6 ).getAttribute( 'listStart' ) ).toBe( 1 );
				} );

				it( 'should keep the start index of a list after an unlinked nested list when a list item is inserted before it', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						'<paragraph>Separator</paragraph>' +
						numberedItem( 'b', 'B.1', { indent: 1 } ) +
						numberedItem( 'c', 'B1', { start: 5 } )
					);

					model.change( writer => {
						const attributes = { listIndent: 0, listItemId: 'x', listType: 'bulleted' };

						writer.insertElement( 'paragraph', attributes, model.document.getRoot(), 2 );
					} );

					expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 5 );
				} );

				it( 'should restart the numbering when the nested list is merged with the first item of the list after it', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A2' ) +
						'<paragraph>Separator</paragraph>' +
						numberedItem( 'c', '[A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'd', 'B]1' ) +
						numberedItem( 'e', 'B2' )
					);

					expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 2, 2 ] );

					// The block of "A2.1" takes over the attributes of "B1", including its calculated start index.
					model.deleteContent( model.document.selection );

					expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 1 ] );
				} );

				it( 'should restart the numbering when Delete merges the first item of the list after it into the nested list', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A2' ) +
						'<paragraph>Separator</paragraph>' +
						numberedItem( 'c', '[A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'd', 'B]1' ) +
						numberedItem( 'e', 'B2' )
					);

					const viewDocument = editor.editing.view.document;

					// The block of "A2.1" stays in the hidden item, and takes over the attributes of "B1" except its indentation.
					viewDocument.fire( 'delete', { preventDefault() {}, direction: 'forward', selectionToRemove: viewDocument.selection } );

					expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listIndent' ) ).toBe( 1 );
					expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 1 ] );
				} );

				it( 'should not restart the nested list that becomes bulleted when the first item of the list after it is removed', () => {
					model.change( writer => {
						const root = model.document.getRoot();

						writer.setAttribute( 'listType', 'bulleted', root.getChild( 4 ) );
						writer.remove( root.getChild( 5 ) );
					} );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, null ] );
				} );

				it( 'should keep the start index of a list nested in the item after the removed nested list', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A2' ) +
						numberedItem( 'c', 'A2.1', { indent: 1 } ) +
						numberedItem( 'd', 'A2.1.1', { indent: 2 } ) +
						'<paragraph>Separator</paragraph>' +
						numberedItem( 'e', 'B.1.1', { indent: 2, continued: true } ) +
						numberedItem( 'f', 'B1' ) +
						numberedItem( 'g', 'B1.1', { indent: 1, start: 5 } ) +
						numberedItem( 'h', 'B2' )
					);

					expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, null, 2, 2, 5, 2 ] );

					model.change( writer => {
						const root = model.document.getRoot();

						writer.remove( writer.createRange( writer.createPositionAt( root, 5 ), writer.createPositionAt( root, 7 ) ) );
					} );

					// "B2" starts the rest of the list of "B1". "B1.1" was nested in "B1", not in the hidden item.
					expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, null, 5, 1 ] );
				} );

				it( 'should restart the numbering when the nested list becomes a bulleted list', () => {
					model.change( writer => {
						writer.setAttribute( 'listType', 'bulleted', model.document.getRoot().getChild( 4 ) );
					} );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, null, 1 ] );
				} );

				it( 'should restart the numbering when the nested list becomes a numbered list of another type', () => {
					const type = 'customNumbered';

					_setModelData( model,
						numberedItem( 'a', 'A1', { type } ) +
						numberedItem( 'b', 'A2', { type } ) +
						numberedItem( 'c', 'A2.1', { indent: 1, type } ) +
						'<paragraph>Separator</paragraph>' +
						numberedItem( 'd', 'A2.2[]', { indent: 1, continued: true, type } ) +
						numberedItem( 'e', 'B', { type } )
					);

					// The hidden item stands for "A2", so "B" has the same number.
					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 2, 2 ] );

					// Only the nested list changes its type, so "B" does not continue the numbering through it anymore.
					editor.execute( 'numberedList' );

					expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listType' ) ).toBe( 'numbered' );
					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 1 ] );
				} );

				describe( 'when the list after the nested list is split', () => {
					function setListData( ...items ) {
						_setModelData( model,
							numberedItem( 'a', 'A1' ) +
							numberedItem( 'b', 'A2' ) +
							'<paragraph>P</paragraph>' +
							numberedItem( 'x', 'X', { indent: 1, continued: true } ) +
							items.join( '' )
						);
					}

					function getRootChild( index ) {
						return model.document.getRoot().getChild( index );
					}

					it( 'should restart the rest of the list when its first item stops being a list item', () => {
						setListData( numberedItem( 'y1', '[]Y1', { start: 2 } ), numberedItem( 'y2', 'Y2', { start: 2 } ) );

						editor.execute( 'numberedList' );

						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, null, 1 ] );
						expect( editor.getData( { skipListItemIds: true } ) ).toBe(
							'<ol><li>A1</li><li>A2</li></ol>' +
							'<p>P</p>' +
							'<ol start="1" data-list-continue="true"><li style="list-style-type:none;">' +
								'<ol start="1" data-list-continue="true"><li>X</li></ol>' +
							'</li></ol>' +
							'<p>Y1</p>' +
							'<ol><li>Y2</li></ol>'
						);
					} );

					it( 'should load the same data after the first item of the list stops being a list item', () => {
						setListData( numberedItem( 'y1', '[]Y1', { start: 2 } ), numberedItem( 'y2', 'Y2', { start: 2 } ) );

						editor.execute( 'numberedList' );

						const data = editor.getData();

						editor.setData( data );

						expect( editor.getData() ).toBe( data );
					} );

					it( 'should restart the rest of the list when its item after the first one stops being a list item', () => {
						setListData(
							numberedItem( 'y1', 'Y1', { start: 2 } ),
							numberedItem( 'y2', '[]Y2', { start: 2 } ),
							numberedItem( 'y3', 'Y3', { start: 2 } )
						);

						editor.execute( 'numberedList' );

						// The list of "Y1" still starts with the hidden item.
						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 2, null, 1 ] );
					} );

					it( 'should restart the rest of the list when its first items stop being list items', () => {
						setListData(
							numberedItem( 'y1', '[Y1', { start: 2 } ),
							numberedItem( 'y2', 'Y2]', { start: 2 } ),
							numberedItem( 'y3', 'Y3', { start: 2 } )
						);

						editor.execute( 'numberedList' );

						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, null, null, 1 ] );
					} );

					it( 'should restart the rest of the list when a paragraph is inserted between its items', () => {
						setListData( numberedItem( 'y1', 'Y1', { start: 2 } ), numberedItem( 'y2', 'Y2', { start: 2 } ) );

						model.change( writer => {
							writer.insertElement( 'paragraph', writer.createPositionAfter( getRootChild( 4 ) ) );
						} );

						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 2, null, 1 ] );
					} );

					it( 'should restart the rest of the list when a paragraph replaces its first item', () => {
						setListData( numberedItem( 'y1', 'Y1', { start: 2 } ), numberedItem( 'y2', 'Y2', { start: 2 } ) );

						model.change( writer => {
							writer.remove( getRootChild( 4 ) );
							writer.insertElement( 'paragraph', writer.createPositionAt( model.document.getRoot(), 4 ) );
						} );

						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, null, 1 ] );
					} );

					it( 'should keep the start index of a nested item that starts the rest of the list', () => {
						setListData(
							numberedItem( 'y1', '[]Y1', { start: 2 } ),
							numberedItem( 'y11', 'Y1.1', { indent: 1, start: 5 } ),
							numberedItem( 'y2', 'Y2', { start: 2 } )
						);

						editor.execute( 'numberedList' );

						// "Y1.1" is outdented, so it starts the list of "Y2" now, with its own start index.
						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, null, 5, 5 ] );
					} );

					it( 'should restart the rest of the list after items with nested items stop being list items', () => {
						_setModelData( model,
							numberedItem( 'a', 'A1' ) +
							numberedItem( 'b', 'A2' ) +
							numberedItem( 'c', 'A2.1', { indent: 1 } ) +
							numberedItem( 'd', 'A2.1.1', { indent: 2 } ) +
							'<paragraph>P</paragraph>' +
							numberedItem( 'x', 'X', { indent: 2, continued: true } ) +
							numberedItem( 'y0', 'Y0' ) +
							numberedItem( 'y01', 'Y0.1', { indent: 1 } ) +
							numberedItem( 'y1', 'Y1' ) +
							numberedItem( 'y2', 'Y2' )
						);

						// The hidden items stand for "A2" and "A2.1", so the list of "Y0" starts from 2.
						expect( getListStarts().slice( 6 ) ).toEqual( [ 2, 1, 2, 2 ] );

						const listAttributes = [ 'listItemId', 'listIndent', 'listType', 'listStart', 'listReversed', 'listContinue' ];

						model.change( writer => {
							for ( const index of [ 6, 8 ] ) {
								listAttributes.forEach( key => writer.removeAttribute( key, getRootChild( index ) ) );
							}
						} );

						// "Y0.1" is in the hidden item of the list of "Y2" now, and it does not continue the numbering.
						expect( getListStarts().slice( 7 ) ).toEqual( [ 1, null, 1 ] );
					} );

					it( 'should restart the rest of the list when a paragraph is inserted before its first item', () => {
						setListData( numberedItem( 'y1', 'Y1', { start: 2 } ), numberedItem( 'y11', 'Y1.1', { indent: 1, start: 5 } ) );

						model.change( writer => {
							writer.insertElement( 'paragraph', writer.createPositionAfter( getRootChild( 3 ) ) );
						} );

						// "Y1.1" is nested in a visible item, so it keeps its start index.
						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, null, 1, 5 ] );
					} );

					it( 'should restart the rest of the list when the nested list in its hidden item has a hidden item too', () => {
						_setModelData( model,
							numberedItem( 'a', 'A1' ) +
							numberedItem( 'b', 'A2' ) +
							'<paragraph>P</paragraph>' +
							numberedItem( 'd', 'D', { indent: 2 } ) +
							numberedItem( 'm', 'M', { indent: 1, continued: true } ) +
							numberedItem( 'o1', 'O1' ) +
							numberedItem( 'o2', 'O2' )
						);

						model.change( writer => {
							writer.insertElement( 'paragraph', writer.createPositionAfter( getRootChild( 4 ) ) );
						} );

						expect( getListStarts().slice( 6 ) ).toEqual( [ 1, 1 ] );
					} );

					it( 'should keep the start index of a list nested in the first item of a split list', () => {
						_setModelData( model,
							numberedItem( 'a', 'A1' ) +
							numberedItem( 'b', 'A2' ) +
							numberedItem( 'c', 'A2.1', { indent: 1 } ) +
							numberedItem( 'd', 'A2.1.1', { indent: 2 } ) +
							'<paragraph>P</paragraph>' +
							numberedItem( 'x', 'X', { indent: 2, continued: true } ) +
							numberedItem( 'm', 'M', { indent: 1 } ) +
							numberedItem( 'm1', 'M.1', { indent: 2, start: 5 } ) +
							numberedItem( 'y', 'Y' )
						);

						model.change( writer => {
							writer.insertElement( 'paragraph', writer.createPositionAfter( getRootChild( 5 ) ) );
						} );

						// "M" and "Y" do not continue the numbering through "X" anymore. "M.1" is nested in a visible item.
						expect( getListStarts().slice( 7 ) ).toEqual( [ 1, 5, 1 ] );
					} );

					it( 'should keep the start index of a list split from a list of another type', () => {
						const type = 'customNumbered';

						setListData(
							numberedItem( 'y0', 'Y0', { start: 2, type } ),
							numberedItem( 'y1', 'Y1', { start: 4 } )
						);
						model.change( writer => writer.setAttribute( 'listType', type, getRootChild( 3 ) ) );

						model.change( writer => {
							writer.insertElement( 'paragraph', writer.createPositionAfter( getRootChild( 4 ) ) );
						} );

						// "Y0" continues the numbering through "X", but "Y1" was in another list.
						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 1, null, 4 ] );
					} );

					it( 'should keep the start index of the rest of a list that does not continue the numbering when it is split', () => {
						_setModelData( model,
							numberedItem( 'a', 'A1' ) +
							'<paragraph>P</paragraph>' +
							numberedItem( 'x', 'X', { indent: 1 } ) +
							numberedItem( 'y0', 'Y0', { start: 4 } ) +
							numberedItem( 'y1', 'Y1', { start: 4 } )
						);

						model.change( writer => {
							writer.insertElement( 'paragraph', writer.createPositionAfter( getRootChild( 3 ) ) );
						} );

						expect( getListStarts() ).toEqual( [ 1, null, 1, 4, null, 4 ] );
					} );

					it( 'should keep the numbering of the list when its first item is removed', () => {
						setListData( numberedItem( 'y1', 'Y1', { start: 2 } ), numberedItem( 'y2', 'Y2', { start: 2 } ) );

						model.change( writer => writer.remove( getRootChild( 4 ) ) );

						// "Y2" is the first visible item of the list with the hidden item now.
						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 2 ] );
					} );

					it( 'should keep the start index of the rest of a list that does not continue the numbering', () => {
						_setModelData( model,
							numberedItem( 'a', 'A1' ) +
							numberedItem( 'b', 'A2' ) +
							'<paragraph>P</paragraph>' +
							numberedItem( 'x', 'X', { indent: 1 } ) +
							numberedItem( 'y1', '[]Y1', { start: 4 } ) +
							numberedItem( 'y2', 'Y2', { start: 4 } )
						);

						editor.execute( 'numberedList' );

						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, null, 4 ] );
					} );

					it( 'should keep the start index of the rest of a list of another type than the nested list', () => {
						setListData(
							numberedItem( 'y1', '[]Y1', { start: 4, type: 'customNumbered' } ),
							numberedItem( 'y2', 'Y2', { start: 4, type: 'customNumbered' } )
						);

						editor.execute( 'customNumberedList' );

						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, null, 4 ] );
					} );
				} );

				describe( 'when list editing moves an item before the nested list or the nested list itself', () => {
					beforeEach( () => {
						_setModelData( model,
							numberedItem( 'a', 'A1' ) +
							numberedItem( 'b', 'A2' ) +
							'<paragraph>Separator</paragraph>' +
							numberedItem( 'd', 'D', { indent: 2 } ) +
							numberedItem( 'm', 'M', { indent: 1, continued: true } ) +
							numberedItem( 'o1', 'O1', { start: 2 } ) +
							numberedItem( 'o2', 'O2', { start: 2 } )
						);

						// "O1" continues the numbering through "M" and has the start index of 2.
					} );

					it( 'should restart the numbering when the nested list is indented', () => {
						model.change( writer => writer.setSelection( model.document.getRoot().getChild( 4 ), 0 ) );
						editor.execute( 'indentList' );

						expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listContinue' ) ).not.toBe( true );
						expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 1, 1, 1 ] );
					} );

					it( 'should restart the numbering when the nested list is indented together with the item before it', () => {
						model.change( writer => writer.setSelection( writer.createRange(
							writer.createPositionAt( model.document.getRoot().getChild( 3 ), 0 ),
							writer.createPositionAt( model.document.getRoot().getChild( 4 ), 'end' )
						) ) );
						editor.execute( 'indentList' );

						// "M" still starts its list, but it is nested in a visible item of the list in the hidden item now.
						expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( false );
						expect( getListStarts().slice( 5 ) ).toEqual( [ 1, 1 ] );
					} );

					it( 'should restart the numbering when an item is outdented before the nested list', () => {
						model.change( writer => writer.setSelection( model.document.getRoot().getChild( 3 ), 0 ) );
						editor.execute( 'outdentList' );

						expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listContinue' ) ).not.toBe( true );
						expect( getListStarts().slice( 5 ) ).toEqual( [ 1, 1 ] );
					} );

					it( 'should restart the numbering when a new item is outdented before the nested list', () => {
						model.change( writer => writer.setSelection( model.document.getRoot().getChild( 3 ), 'end' ) );
						editor.execute( 'enter' );
						editor.execute( 'outdentList' );

						expect( model.document.getRoot().getChild( 5 ).getAttribute( 'listContinue' ) ).not.toBe( true );
						expect( getListStarts().slice( 6 ) ).toEqual( [ 1, 1 ] );
					} );
				} );
			} );

			it( 'should keep the start index of a list loaded in place of a continued nested list in a hidden first item', () => {
				editor.setData(
					'<ol><li>A1</li></ol>' +
					'<p>Separator</p>' +
					'<ol><li><ol data-list-continue="true"><li>A1.1</li></ol></li><li>B1</li></ol>'
				);
				editor.setData( '<ol start="7"><li>C1</li></ol>' );

				expect( editor.getData( { skipListItemIds: true } ) ).toBe( '<ol start="7"><li>C1</li></ol>' );
			} );

			describe( 'when a command breaks the link of the nested list in the hidden first item', () => {
				it( 'should restart the list after it when the switch is turned off', () => {
					_setModelData( model,
						numberedItem( 'a', 'A' ) +
						numberedItem( 'b', 'B' ) +
						numberedItem( 'c', 'B.1', { indent: 1 } ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'd', 'B.2[]', { indent: 1, continued: true } ) +
						numberedItem( 'e', 'C' ) +
						numberedItem( 'f', 'D' )
					);

					// The hidden item stands for "B", so "C" and "D" have the same number as "B".
					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 2, 2, 2 ] );

					editor.execute( 'listContinue', { continued: false } );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 1, 1 ] );
				} );

				it( 'should restart the nested list between them when the switch of the outer list is turned off', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A2' ) +
						numberedItem( 'c', 'A2.1', { indent: 1 } ) +
						numberedItem( 'd', 'A2.2', { indent: 1 } ) +
						numberedItem( 'e', 'A2.2.1', { indent: 2 } ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'f', 'B.1.1', { indent: 2, continued: true } ) +
						numberedItem( 'g', 'B.1', { indent: 1 } ) +
						numberedItem( 'h', 'B[]' )
					);

					// The hidden items stand for "A2" and "A2.2", so "B.1" and "B" have the same numbers.
					expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, 1, null, 2, 2, 2 ] );

					editor.execute( 'listContinue', { continued: false } );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, 1, null, 1, 1, 1 ] );
					expect( model.document.getRoot().getChild( 6 ).getAttribute( 'listContinue' ) ).toBe( false );
				} );

				it( 'should keep the start index set in the list and restart the list after its nested list', () => {
					_setModelData( model,
						numberedItem( 'a', 'A' ) +
						numberedItem( 'b', 'B' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'c', 'B.1[]', { indent: 1, continued: true } ) +
						numberedItem( 'd', 'C' )
					);

					editor.execute( 'listStart', { startIndex: 5 } );

					expect( getListStarts() ).toEqual( [ 1, 1, null, 5, 1 ] );
				} );

				it( 'should keep the start index set in a list with a continued nested list in its hidden first item', () => {
					_setModelData( model,
						numberedItem( 'a', 'A' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'b', 'A.1', { indent: 1, continued: true } ) +
						numberedItem( 'c', 'B[]' )
					);

					editor.execute( 'listStart', { startIndex: 7 } );

					expect( getListStarts() ).toEqual( [ 1, null, 1, 7 ] );
				} );

				it( 'should keep the start index set to the value that the list already has', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A1.1', { indent: 1 } ) +
						numberedItem( 'c', 'A2' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'd', 'A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'e', 'B[]' )
					);

					// The hidden item stands for "A2", so the list of "B" starts from 2.
					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 2 ] );

					editor.execute( 'listStart', { startIndex: 2 } );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 2 ] );
					expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( false );
				} );

				it( 'should keep the start index set to the value that the list already has after undo and redo', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A1.1', { indent: 1 } ) +
						numberedItem( 'c', 'A2' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'd', 'A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'e', 'B[]' )
					);

					editor.execute( 'listStart', { startIndex: 2 } );
					editor.execute( 'undo' );

					expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( true );

					// Redo applies all operations of the batch in one change.
					editor.execute( 'redo' );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 2 ] );
				} );

				it( 'should keep the start index set to the value that the list already has after redo of a longer nested list', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A1.1', { indent: 1 } ) +
						numberedItem( 'c', 'A2' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'd', 'A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'e', 'A2.2', { indent: 1, continued: true } ) +
						numberedItem( 'f', 'B[]' )
					);

					editor.execute( 'listStart', { startIndex: 2 } );
					editor.execute( 'undo' );

					// The link of "A2.2" is turned off too, but it still belongs to the list of "A2.1".
					editor.execute( 'redo' );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 1, 2 ] );
					expect( model.document.getRoot().getChild( 6 ).getAttribute( 'listContinue' ) ).toBe( false );
				} );

				it( 'should keep the start index set to the value that the list already has in another editor', async () => {
					const data =
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A1.1', { indent: 1 } ) +
						numberedItem( 'c', 'A2' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'd', 'A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'e', 'B[]' );
					const otherEditor = await VirtualTestEditor.create( {
						plugins: [ Paragraph, ListPropertiesEditing ],
						list: {
							enableSkipLevelLists: true,
							properties: { styles: false, startIndex: true, reversed: true, continueNumbering: true }
						}
					} );
					const otherModel = otherEditor.model;
					const operations = [];

					_setModelData( model, data );
					_setModelData( otherModel, data );

					model.on( 'applyOperation', ( evt, [ operation ] ) => operations.push( operation.toJSON() ) );
					editor.execute( 'listStart', { startIndex: 2 } );

					// Other users get all operations of the batch in one change.
					otherModel.enqueueChange( { isUndoable: false }, writer => {
						for ( const operationJson of operations ) {
							const operation = OperationFactory.fromJSON( operationJson, otherModel.document );

							writer.batch.addOperation( operation );
							otherModel.applyOperation( operation );
						}
					} );

					expect( otherEditor.getData() ).toBe( editor.getData() );
					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 2 ] );

					await otherEditor.destroy();
				} );

				it( 'should keep the start index set to the value that the list already has also in the selected nested list', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A1.1', { indent: 1 } ) +
						numberedItem( 'c', 'A2' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'd', '[A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'e', 'B]' )
					);

					editor.execute( 'listStart', { startIndex: 2 } );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 2, 2 ] );
					expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( false );
				} );

				it( 'should break the own link of a list when the start index is set to the value that it already has', () => {
					_setModelData( model,
						numberedItem( 'a', 'A1' ) +
						numberedItem( 'b', 'A1.1', { indent: 1 } ) +
						numberedItem( 'c', 'A2' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'd', 'A2.1', { indent: 1, continued: true } ) +
						numberedItem( 'e', 'B[]', { continued: true } )
					);

					editor.execute( 'listStart', { startIndex: 2 } );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 2 ] );
					expect( model.document.getRoot().getChild( 5 ).getAttribute( 'listContinue' ) ).toBe( false );
				} );

				it( 'should restart the lists that continue the numbering only through a deeper nested list', () => {
					_setModelData( model,
						numberedItem( 'a', 'A' ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'b', 'A.1.1', { indent: 2, continued: true } ) +
						numberedItem( 'c', 'A.2', { indent: 1 } ) +
						numberedItem( 'd', 'B[]' )
					);

					editor.execute( 'listStart', { startIndex: 5 } );

					expect( getListStarts() ).toEqual( [ 1, null, 1, 1, 5 ] );
				} );

				it( 'should restart a list continued by a deeper nested list whose link the start index breaks', () => {
					_setModelData( model,
						numberedItem( 'a', 'A' ) +
						numberedItem( 'b', 'A.1', { indent: 1 } ) +
						numberedItem( 'c', 'A.1.1', { indent: 2 } ) +
						'<paragraph>Foo</paragraph>' +
						numberedItem( 'd', 'A.1.2', { indent: 2, continued: true } ) +
						numberedItem( 'e', 'A.2[]', { indent: 1 } ) +
						numberedItem( 'f', 'B' )
					);

					editor.execute( 'listStart', { startIndex: 5 } );

					expect( getListStarts() ).toEqual( [ 1, 1, 1, null, 1, 5, 1 ] );
				} );
			} );

			it( 'should keep the start index of a list after content removed together with a continued nested list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Sep[arator</paragraph>' +
					numberedItem( 'b', 'A1.1', { indent: 1, continued: true } ) +
					numberedItem( 'c', 'B1' ) +
					'<paragraph>After]</paragraph>' +
					'<paragraph listIndent="0" listItemId="d" listType="numbered" listStart="7">C1</paragraph>'
				);

				model.deleteContent( model.document.selection );

				expect( getListStarts() ).toEqual( [ 1, null, 7 ] );
			} );

			it( 'should restart the rest of a list whose first item was removed together with a continued nested list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Sep[arator</paragraph>' +
					numberedItem( 'c', 'A2.1', { indent: 1, continued: true } ) +
					numberedItem( 'd', 'B1]' ) +
					numberedItem( 'e', 'B2' )
				);

				expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 2, 2 ] );

				model.deleteContent( model.document.selection );

				expect( getListStarts() ).toEqual( [ 1, 1, null, 1 ] );
			} );

			it( 'should keep the start index of a list after a paragraph that follows a removed continued nested list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'A1.1', { indent: 1, continued: true } ) +
					'<paragraph>Text</paragraph>' +
					'<paragraph listIndent="0" listItemId="c" listType="numbered" listStart="5">C1</paragraph>'
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 2 ) );
				} );

				expect( getListStarts() ).toEqual( [ 1, null, null, 5 ] );
			} );

			it( 'should keep the start index of a list after a removed continued nested list in the last item of another list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1' ) +
					numberedItem( 'c', 'B1.1', { indent: 1, continued: true } ) +
					'<paragraph listIndent="0" listItemId="d" listType="customNumbered" listStart="5">C1</paragraph>'
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 3 ) );
				} );

				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 5 );
			} );

			it( 'should keep the start index of a list of another type after a continued list that becomes a paragraph', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', '[]B1', { continued: true, start: 2 } ) +
					'<paragraph listIndent="0" listItemId="c" listType="customNumbered" listStart="5">C1</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 5 );
			} );

			it( 'should restart all lists continued through a removed nested list several levels deep', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					numberedItem( 'c', 'A2.1', { indent: 1 } ) +
					numberedItem( 'd', 'A2.2', { indent: 1 } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'e', 'A2.2.1', { indent: 2, continued: true } ) +
					numberedItem( 'f', 'A2.3', { indent: 1 } ) +
					numberedItem( 'g', 'A3' )
				);

				// "A2.3" continues through "A2.2.1", and "A3" continues through "A2.3".
				expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, null, 1, 2, 2 ] );

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 5 ) );
				} );

				expect( getListStarts() ).toEqual( [ 1, 1, 1, 1, null, 1, 1 ] );
			} );

			it( 'should keep the start index of a list still continued through the rest of a partly removed nested list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'A2.1', { indent: 1, continued: true } ) +
					numberedItem( 'd', 'A2.2', { indent: 1, continued: true } ) +
					numberedItem( 'e', 'A3' )
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 3 ) );
				} );

				expect( getListStarts() ).toEqual( [ 1, 1, null, 1, 2 ] );
			} );

			it( 'should keep the start index of a list of another type after a removed continued nested list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'A2.1', { indent: 1, continued: true } ) +
					'<paragraph listIndent="0" listItemId="d" listType="customNumbered" listStart="5">B</paragraph>'
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 3 ) );
				} );

				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 5 );
			} );

			it( 'should keep the start index of a nested list of another type between a removed continued list and the outer list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A1.1', { indent: 1 } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', 'A1.1.1', { indent: 2, continued: true } ) +
					'<paragraph listIndent="1" listItemId="d" listType="customNumbered" listStart="5">C1.1</paragraph>' +
					numberedItem( 'e', 'C', { start: 7 } )
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 3 ) );
				} );

				expect( getListStarts() ).toEqual( [ 1, 1, null, 5, 7 ] );
			} );

			it( 'should keep the start index of a list when a continued list nested in its visible item is removed', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'B1', { start: 5 } ) +
					numberedItem( 'c', 'B1.1', { indent: 1, continued: true } ) +
					numberedItem( 'd', 'B2', { start: 5 } )
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 3 ) );
				} );

				expect( getListStarts() ).toEqual( [ 1, null, 5, 5 ] );
			} );

			it( 'should not set the start index of a bulleted list after a removed continued nested list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'A1.1', { indent: 1, continued: true } ) +
					'<paragraph listIndent="0" listItemId="c" listType="bulleted">B</paragraph>'
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 2 ) );
				} );

				expect( model.document.getRoot().getChild( 2 ).hasAttribute( 'listStart' ) ).toBe( false );
			} );

			it( 'should restart the numbering of a reversed list when the nested list in its hidden first item is removed', () => {
				_setModelData( model,
					numberedItem( 'a', 'A', { reversed: true } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'b', 'A.1', { indent: 1, continued: true, reversed: true } ) +
					numberedItem( 'c', 'B', { reversed: true } ) +
					numberedItem( 'd', 'C', { reversed: true } )
				);

				model.change( writer => {
					writer.remove( model.document.getRoot().getChild( 2 ) );
				} );

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listStart' ) ).toBe( 1 );
				expect( editor.getData() ).toContain( '<p>Separator</p><ol reversed="reversed"><li data-list-item-id="c">B</li>' );
				expect( editor.editing.view.document.getRoot().getChild( 2 ).hasAttribute( 'start' ) ).toBe( false );
			} );

			it( 'should keep the link when the first item of a continued list after other content is indented', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A1.1', { indent: 1 } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'c', '[]B1', { continued: true, start: 2 } )
				);

				editor.execute( 'indentList' );

				const item = model.document.getRoot().getChild( 3 );

				expect( item.getAttribute( 'listIndent' ) ).toBe( 1 );
				expect( item.getAttribute( 'listContinue' ) ).toBe( true );
				expect( item.getAttribute( 'listStart' ) ).toBe( 2 );
			} );

			it( 'should keep the reversed order when the first item of a continued reversed list after other content is indented', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A1.2', { indent: 1, reversed: true, start: 2 } ) +
					numberedItem( 'c', 'A1.1', { indent: 1, reversed: true, start: 2 } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'd', '[]B1', { continued: true, reversed: true } )
				);

				editor.execute( 'indentList' );

				const item = model.document.getRoot().getChild( 4 );

				expect( item.getAttribute( 'listIndent' ) ).toBe( 1 );
				expect( item.getAttribute( 'listReversed' ) ).toBe( true );
				expect( item.getAttribute( 'listContinue' ) ).toBe( true );
				expect( item.getAttribute( 'listStart' ) ).toBe( 0 );
			} );

			it( 'should continue the last nested list in a list that starts with a nested item', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A1.1', { indent: 1 } ) +
					numberedItem( 'c', 'A1.2', { indent: 1 } ) +
					'<paragraph>Separator</paragraph>' +
					numberedItem( 'd', 'B1.1', { indent: 1, continued: true } ) +
					numberedItem( 'e', 'B1' )
				);

				expect( model.document.getRoot().getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 3 );

				// Adding an item to the previous nested list renumbers the continued list.
				model.change( writer => {
					writer.insert(
						writer.createElement( 'paragraph', { listType: 'numbered', listIndent: 1, listItemId: 'x' } ),
						model.document.getRoot(), 3
					);
				} );

				expect( model.document.getRoot().getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 4 );
			} );

			describe( 'data symmetry (upcast and downcast)', () => {
				it( 'should keep a chain of continued lists', () => {
					expectSymmetricData(
						'<ol><li>A1</li><li>A2</li></ol>' +
						'<p>Separator</p>' +
						'<ol start="3" data-list-continue="true"><li>B1</li></ol>' +
						'<p>Separator</p>' +
						'<ol start="4" data-list-continue="true"><li>C1</li></ol>'
					);
				} );

				it( 'should keep a continued reversed list that counts down to zero and below', () => {
					expectSymmetricData(
						'<ol reversed="reversed" start="2"><li>A1</li><li>A2</li></ol>' +
						'<p>Separator</p>' +
						'<ol reversed="reversed" start="0" data-list-continue="true"><li>B1</li><li>B2</li></ol>'
					);
				} );

				it( 'should keep a continued nested list in the same list item', () => {
					expectSymmetricData(
						'<ol>' +
							'<li>' +
								'<p>A1</p>' +
								'<ol><li>A1.1</li></ol>' +
								'<p>More</p>' +
								'<ol start="2" data-list-continue="true"><li>A1.2</li></ol>' +
							'</li>' +
						'</ol>'
					);
				} );

				it( 'should keep a continued list that starts a new nested list in the last item of the previous list', () => {
					expectSymmetricData(
						'<ol><li>A1</li></ol>' +
						'<p>Separator</p>' +
						'<ol start="1" data-list-continue="true">' +
							'<li style="list-style-type:none;">' +
								'<ol start="1" data-list-continue="true"><li>A1.1</li></ol>' +
							'</li>' +
						'</ol>'
					);
				} );

				it( 'should keep a list that continues the numbering because of the nested list in its hidden first item', () => {
					expectSymmetricData(
						'<ol><li>A1</li><li>A2</li></ol>' +
						'<p>Separator</p>' +
						'<ol start="2">' +
							'<li style="list-style-type:none;">' +
								'<ol start="1" data-list-continue="true"><li>A2.1</li></ol>' +
							'</li>' +
							'<li>A3</li>' +
						'</ol>'
					);
				} );

				it( 'should keep a reversed list that continues the numbering because of the nested list in its hidden first item', () => {
					expectSymmetricData(
						'<ol reversed="reversed"><li>A1</li></ol>' +
						'<p>Separator</p>' +
						'<ol reversed="reversed" start="1">' +
							'<li style="list-style-type:none;">' +
								'<ol reversed="reversed" start="1" data-list-continue="true"><li>A1.1</li></ol>' +
							'</li>' +
							'<li>B1</li>' +
							'<li>C1</li>' +
						'</ol>'
					);
				} );

				it( 'should keep a list that continues a previous list that has only a hidden item', () => {
					expectSymmetricData(
						'<ol><li>A1</li><li>A2</li></ol>' +
						'<p>Separator</p>' +
						'<ol start="1" data-list-continue="true">' +
							'<li style="list-style-type:none;">' +
								'<ol start="1" data-list-continue="true"><li>A2.1</li></ol>' +
							'</li>' +
						'</ol>' +
						'<p>Separator</p>' +
						'<ol start="3" data-list-continue="true"><li>A3</li></ol>'
					);
				} );

				// Checks both directions: the data is loaded and saved without changes, and the model is saved and loaded
				// without changes.
				function expectSymmetricData( data ) {
					editor.setData( data );

					const modelData = _getModelData( model, { withoutSelection: true } );

					expect( editor.getData( { skipListItemIds: true } ) ).toEqual( data );

					editor.setData( editor.getData() );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqual( modelData );
				}
			} );
		} );

		describe( 'general HTML support', () => {
			it( 'should consume the link attribute, so it is not preserved by GHS', async () => {
				const editorElement = document.createElement( 'div' );

				document.body.appendChild( editorElement );

				const editor = await ClassicTestEditor.create( editorElement, {
					plugins: [ Paragraph, ListPropertiesEditing, GeneralHtmlSupport ],
					list: {
						properties: { styles: false, startIndex: true, continueNumbering: true }
					},
					htmlSupport: {
						allow: [ { name: /^(ol|ul|li)$/, attributes: true } ]
					}
				} );

				editor.setData( '<ol><li>A1</li></ol><p>Separator</p><ol start="2" data-list-continue="true"><li>B1</li></ol>' );

				const lastItem = editor.model.document.getRoot().getChild( 2 );

				expect( lastItem.getAttribute( 'listContinue' ) ).toBe( true );
				expect( lastItem.hasAttribute( 'htmlOlAttributes' ) ).toBe( false );

				editorElement.remove();
				await editor.destroy();
			} );

			it( 'should keep the link attribute with GHS when the feature is disabled', async () => {
				const editorElement = document.createElement( 'div' );

				document.body.appendChild( editorElement );

				const editor = await ClassicTestEditor.create( editorElement, {
					plugins: [ Paragraph, ListPropertiesEditing, GeneralHtmlSupport ],
					list: {
						properties: { styles: false, startIndex: true }
					},
					htmlSupport: {
						allow: [ { name: /^(ol|ul|li)$/, attributes: true } ]
					}
				} );

				const data = '<ol><li>A1</li></ol><p>Separator</p><ol start="2" data-list-continue="true"><li>B1</li></ol>';

				editor.setData( data );

				expect( editor.getData( { skipListItemIds: true } ) ).toEqual( data );

				editorElement.remove();
				await editor.destroy();
			} );
		} );

		function numberedItem( id, text, { indent = 0, start = 1, continued = false, reversed = false, type = 'numbered' } = {} ) {
			return `<paragraph listContinue="${ continued }" listIndent="${ indent }" listItemId="${ id }" ` +
				`listReversed="${ reversed }" listStart="${ start }" listType="${ type }">${ text }</paragraph>`;
		}

		function getListStarts() {
			return Array.from( model.document.getRoot().getChildren() ).map( node => node.getAttribute( 'listStart' ) ?? null );
		}
		describe( 'automatic continuation after objects', () => {
			beforeEach( () => {
				registerObjectElement( editor );
			} );

			it( 'should continue the previous list in a new list created right after an object', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A2' ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( true );
				expect( getListStarts() ).toEqual( [ 1, 1, null, 3 ] );
			} );

			it( 'should continue the previous list after several objects and the nested items of the previous list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					numberedItem( 'b', 'A1.1', { indent: 1 } ) +
					'<object></object>' +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( getListStarts() ).toEqual( [ 1, 1, null, null, 2 ] );
			} );

			it( 'should link all selected blocks', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>[B1</paragraph>' +
					'<paragraph>B2]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( getListStarts() ).toEqual( [ 1, null, 2, 2 ] );
				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( true );
			} );

			it( 'should revert the automatic continuation together with the new list in one undo step', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList' );
				editor.execute( 'undo' );

				expect( model.document.getRoot().getChild( 2 ).hasAttribute( 'listType' ) ).toBe( false );

				editor.execute( 'redo' );

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( true );
				expect( getListStarts() ).toEqual( [ 1, null, 2 ] );
			} );

			it( 'should keep the explicit start index of a new list after an object (for example, from autoformat)', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList', { additionalAttributes: { listStart: 5 } } );

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
				expect( getListStarts() ).toEqual( [ 1, null, 5 ] );
			} );

			it( 'should continue the previous list in a new list with an explicit start index that is the next number', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList', { additionalAttributes: { listStart: 2 } } );

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( true );
				expect( getListStarts() ).toEqual( [ 1, null, 2 ] );
			} );

			it( 'should keep the start index set in the same change as the new list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				model.change( writer => {
					editor.execute( 'numberedList' );
					writer.setAttribute( 'listStart', 7, model.document.getRoot().getChild( 2 ) );
				} );

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
				expect( getListStarts() ).toEqual( [ 1, null, 7 ] );
			} );

			it( 'should not continue the previous list if a paragraph separates them', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>Section</paragraph>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
				expect( getListStarts() ).toEqual( [ 1, null, null, 1 ] );
			} );

			it( 'should not continue the previous list if only a paragraph separates them', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>Section</paragraph>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should not continue a numbered list before a list of another type', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph listIndent="0" listItemId="b" listType="bulleted">B1</paragraph>' +
					'<object></object>' +
					'<paragraph>C1[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should continue a reversed list and give the new list its order', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1', { reversed: true, start: 5 } ) +
					numberedItem( 'b', 'A2', { reversed: true, start: 5 } ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				const listBlock = model.document.getRoot().getChild( 3 );

				expect( listBlock.getAttribute( 'listContinue' ) ).toBe( true );
				expect( listBlock.getAttribute( 'listReversed' ) ).toBe( true );
				expect( listBlock.getAttribute( 'listStart' ) ).toBe( 3 );
			} );

			it( 'should not continue a list in the opposite order chosen for the new list', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1', { reversed: true } ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				model.change( writer => {
					editor.execute( 'numberedList' );
					writer.setAttribute( 'listReversed', false, model.document.getRoot().getChild( 2 ) );
				} );

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should not link a new list without a previous list', () => {
				_setModelData( model,
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( model.document.getRoot().getChild( 1 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should not continue the previous list when the type of an existing list changes', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph listIndent="0" listItemId="b" listType="bulleted">B1[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should not change a block that joins the list right before it', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<paragraph>A2[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( getListStarts() ).toEqual( [ 1, 1 ] );
				expect( model.document.getRoot().getChild( 1 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should not link an existing list after an object that a new block joins', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					numberedItem( 'b', 'B1' ) +
					'<paragraph>B2[]</paragraph>'
				);

				editor.execute( 'numberedList' );

				expect( getListStarts() ).toEqual( [ 1, null, 1, 1 ] );
				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should not link an existing list after an object when a new block before it joins it', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>X[]</paragraph>' +
					numberedItem( 'b', 'B1' )
				);

				editor.execute( 'numberedList' );

				expect( getListStarts() ).toEqual( [ 1, null, 1, 1 ] );
				expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
				expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
			} );

			it( 'should skip a new list block that stops being a list item in the same change', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				model.change( writer => {
					const block = model.document.getRoot().getChild( 2 );

					editor.execute( 'numberedList' );

					for ( const attributeName of [ 'listType', 'listIndent', 'listItemId' ] ) {
						writer.removeAttribute( attributeName, block );
					}
				} );

				expect( model.document.getRoot().getChild( 2 ).hasAttribute( 'listType' ) ).toBe( false );
			} );

			it( 'should skip a new list block removed in the same change', () => {
				_setModelData( model,
					numberedItem( 'a', 'A1' ) +
					'<object></object>' +
					'<paragraph>B1[]</paragraph>'
				);

				model.change( writer => {
					editor.execute( 'numberedList' );
					writer.remove( model.document.getRoot().getChild( 2 ) );
				} );

				expect( getListStarts() ).toEqual( [ 1, null ] );
			} );
		} );
	} );

	describe( 'listContinue with list styles', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing ],
				list: {
					properties: { styles: true, startIndex: true, continueNumbering: true }
				}
			} );

			model = editor.model;
			registerObjectElement( editor );
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should give a new list after an object the style of the list it continues', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listStyle="lower-roman" listType="numbered">A1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'numberedList' );

			const listBlock = model.document.getRoot().getChild( 2 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( true );
			expect( listBlock.getAttribute( 'listStyle' ) ).toBe( 'lower-roman' );
			expect( listBlock.getAttribute( 'listStart' ) ).toBe( 2 );
		} );

		it( 'should not continue a list of another style chosen for the new list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listStyle="lower-roman" listType="numbered">A1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'listStyle', { type: 'upper-latin' } );

			const listBlock = model.document.getRoot().getChild( 2 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( false );
			expect( listBlock.getAttribute( 'listStyle' ) ).toBe( 'upper-latin' );
		} );

		it( 'should continue a list with the default style in a new decimal list, and keep the chosen style', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listStyle="default" listType="numbered">A1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'listStyle', { type: 'decimal' } );

			const listBlock = model.document.getRoot().getChild( 2 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( true );
			expect( listBlock.getAttribute( 'listStyle' ) ).toBe( 'decimal' );
			expect( listBlock.getAttribute( 'listStart' ) ).toBe( 2 );
		} );

		it( 'should continue a decimal list in a new list that gets the default style in the same change', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listStyle="decimal" listType="numbered">A1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			model.change( writer => {
				editor.execute( 'numberedList' );
				writer.setAttribute( 'listStyle', 'default', model.document.getRoot().getChild( 2 ) );
			} );

			const listBlock = model.document.getRoot().getChild( 2 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( true );
			expect( listBlock.getAttribute( 'listStyle' ) ).toBe( 'default' );
		} );

		it( 'should continue a list of the same style chosen for the new list', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listStyle="lower-roman" listType="numbered">A1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'listStyle', { type: 'lower-roman' } );

			expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( true );
		} );
	} );

	describe( 'changing the type of a continued list', () => {
		beforeEach( async () => {
			// Another numbered list type, as the multi-level list adds.
			function CustomNumberedList( editor ) {
				editor.commands.add( 'customNumberedList', new ListCommand( editor, 'customNumbered' ) );
				// The multi-level list command changes the whole list structure.
				editor.commands.add( 'multiLevelNumberedList', new ListCommand( editor, 'customNumbered', { multiLevel: true } ) );
			}

			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, UndoEditing, ListEditing, CustomNumberedList, ListPropertiesEditing ],
				list: {
					enableSkipLevelLists: true,
					properties: { styles: false, startIndex: true, continueNumbering: true }
				}
			} );

			model = editor.model;
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should restart a list that continues through the nested list in its hidden first item when it changes the type', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A1</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">A2</paragraph>' +
				'<paragraph>Separator</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listType="numbered">A2.1</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listType="numbered">B[]</paragraph>' +
				'<paragraph listIndent="0" listItemId="e" listType="numbered">C</paragraph>'
			);

			const root = model.document.getRoot();

			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 2 );

			editor.execute( 'customNumberedList' );

			expect( root.getChild( 4 ).getAttribute( 'listType' ) ).toBe( 'customNumbered' );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( root.getChild( 5 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( root.getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( true );

			editor.execute( 'undo' );

			expect( root.getChild( 4 ).getAttribute( 'listType' ) ).toBe( 'numbered' );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 2 );
		} );

		it( 'should restart a list that continues through the nested list in its hidden first item when both change the type', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A1</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">A2</paragraph>' +
				'<paragraph>Separator</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listType="numbered">A2.1[]</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listType="numbered">B</paragraph>'
			);

			editor.execute( 'multiLevelNumberedList' );

			const root = model.document.getRoot();

			expect( root.getChild( 3 ).getAttribute( 'listType' ) ).toBe( 'customNumbered' );
			expect( root.getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 4 ).getAttribute( 'listType' ) ).toBe( 'customNumbered' );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 1 );
		} );

		it( 'should restart a list that continues through the nested list in its hidden first item when both are selected', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A1</paragraph>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">A2</paragraph>' +
				'<paragraph>Separator</paragraph>' +
				'<paragraph listContinue="true" listIndent="1" listItemId="c" listType="numbered">A2.[1</paragraph>' +
				'<paragraph listIndent="0" listItemId="d" listType="numbered">B]</paragraph>'
			);

			editor.execute( 'customNumberedList' );

			const root = model.document.getRoot();

			expect( root.getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( false );
			expect( root.getChild( 4 ).getAttribute( 'listType' ) ).toBe( 'customNumbered' );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 1 );
		} );

		it( 'should keep the start index of a list with a not linked nested list in its hidden first item when it changes the type', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A</paragraph>' +
				'<paragraph>Separator</paragraph>' +
				'<paragraph listContinue="false" listIndent="1" listItemId="b" listType="numbered">A.1</paragraph>' +
				'<paragraph listIndent="0" listItemId="c" listStart="5" listType="numbered">B[]</paragraph>'
			);

			editor.execute( 'customNumberedList' );

			expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listStart' ) ).toBe( 5 );
		} );

		it( 'should drop the link when a continued list changes to another numbered type', () => {
			_setModelData( model,
				customNumberedItem( 'x', 'X' ) +
				'<paragraph>Separator</paragraph>' +
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A1</paragraph>' +
				'<paragraph>Separator</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listType="numbered">B1[]</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="c" listType="numbered">B2</paragraph>'
			);

			editor.execute( 'customNumberedList' );

			const root = model.document.getRoot();

			for ( const index of [ 4, 5 ] ) {
				expect( root.getChild( index ).getAttribute( 'listType' ) ).toBe( 'customNumbered' );
				expect( root.getChild( index ).getAttribute( 'listContinue' ) ).toBe( false );
				expect( root.getChild( index ).getAttribute( 'listStart' ) ).toBe( 1 );
			}

			editor.execute( 'undo' );

			expect( root.getChild( 4 ).getAttribute( 'listType' ) ).toBe( 'numbered' );
			expect( root.getChild( 4 ).getAttribute( 'listContinue' ) ).toBe( true );
			expect( root.getChild( 4 ).getAttribute( 'listStart' ) ).toBe( 2 );
		} );

		it( 'should keep the link of a continued list when a list before it changes the type', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A1[]</paragraph>' +
				'<paragraph>Separator</paragraph>' +
				'<paragraph listContinue="true" listIndent="0" listItemId="b" listType="numbered">B1</paragraph>'
			);

			editor.execute( 'customNumberedList' );

			expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( true );
		} );

		it( 'should not link a list that changes to another numbered type after an object', () => {
			registerObjectElement( editor );

			_setModelData( model,
				customNumberedItem( 'a', 'A1' ) +
				'<object></object>' +
				'<paragraph listIndent="0" listItemId="b" listType="numbered">B1[]</paragraph>'
			);

			editor.execute( 'customNumberedList' );

			expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listContinue' ) ).toBe( false );
		} );

		function customNumberedItem( id, text ) {
			return `<paragraph listIndent="0" listItemId="${ id }" listType="customNumbered">${ text }</paragraph>`;
		}
	} );

	describe( 'list commands without continuing the numbering', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing ],
				list: {
					properties: { styles: false, startIndex: true }
				}
			} );

			model = editor.model;
			registerObjectElement( editor );
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should start a new list after an object', () => {
			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listType="numbered">A1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'numberedList' );

			expect( model.document.getRoot().getChild( 2 ).getAttribute( 'listStart' ) ).toBe( 1 );
			expect( model.document.getRoot().getChild( 2 ).hasAttribute( 'listContinue' ) ).toBe( false );
		} );
	} );

	describe( 'automatic continuation with skip-level lists', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing ],
				list: {
					enableSkipLevelLists: true,
					properties: { styles: true, startIndex: true, reversed: true, continueNumbering: true }
				}
			} );

			model = editor.model;
			registerObjectElement( editor );
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should continue a previous list that has only a hidden item', () => {
			_setModelData( model,
				'<paragraph listIndent="1" listItemId="a" listType="numbered">A1.1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'numberedList' );

			const listBlock = model.document.getRoot().getChild( 2 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( true );
			expect( listBlock.getAttribute( 'listStart' ) ).toBe( 2 );
		} );

		it( 'should continue a previous list that has only a hidden item with a deeper nested list', () => {
			_setModelData( model,
				'<paragraph listIndent="1" listItemId="a" listType="numbered">A1.1</paragraph>' +
				'<paragraph listIndent="2" listItemId="b" listType="numbered">A1.1.1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'numberedList' );

			expect( model.document.getRoot().getChild( 3 ).getAttribute( 'listContinue' ) ).toBe( true );
		} );

		it( 'should give the new list the style of a previous list that has only a hidden item, not of its deeper list', () => {
			_setModelData( model,
				'<paragraph listIndent="1" listItemId="a" listStyle="lower-roman" listType="numbered">A1.1</paragraph>' +
				'<paragraph listIndent="2" listItemId="b" listStyle="upper-latin" listType="numbered">A1.1.1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'numberedList' );

			const listBlock = model.document.getRoot().getChild( 3 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( true );
			expect( listBlock.getAttribute( 'listStyle' ) ).toBe( 'lower-roman' );
		} );

		it( 'should continue a reversed previous list that has only a hidden item with a deeper list in the ascending order', () => {
			_setModelData( model,
				'<paragraph listIndent="1" listItemId="a" listReversed="true" listStart="5" listType="numbered">A1.1</paragraph>' +
				'<paragraph listIndent="2" listItemId="b" listReversed="false" listType="numbered">A1.1.1</paragraph>' +
				'<object></object>' +
				'<paragraph>B1[]</paragraph>'
			);

			editor.execute( 'numberedList' );

			const listBlock = model.document.getRoot().getChild( 3 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( true );
			expect( listBlock.getAttribute( 'listReversed' ) ).toBe( true );
		} );
	} );

	describe( 'automatic continuation with autoformat', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing, Typing, Autoformat ],
				list: {
					properties: { styles: false, startIndex: true, continueNumbering: true }
				}
			} );

			model = editor.model;
			registerObjectElement( editor );

			_setModelData( model,
				'<paragraph listIndent="0" listItemId="a" listStart="1" listType="numbered">A1</paragraph>' +
				'<object></object>' +
				'<paragraph>[]</paragraph>'
			);
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should continue the previous list when the next number is typed', () => {
			typeText( '2. ' );

			const listBlock = model.document.getRoot().getChild( 2 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( true );
			expect( listBlock.getAttribute( 'listStart' ) ).toBe( 2 );
		} );

		it( 'should start a new list when another number is typed', () => {
			typeText( '5. ' );

			const listBlock = model.document.getRoot().getChild( 2 );

			expect( listBlock.getAttribute( 'listContinue' ) ).toBe( false );
			expect( listBlock.getAttribute( 'listStart' ) ).toBe( 5 );
		} );

		function typeText( text ) {
			for ( const character of text ) {
				editor.execute( 'insertText', { text: character } );
			}
		}
	} );

	describe( 'all styles enabled', () => {
		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ListPropertiesEditing, BoldEditing ],
				list: {
					properties: { styles: true, startIndex: true, reversed: true }
				}
			} );

			model = editor.model;

			stubUid();
		} );

		afterEach( () => {
			return editor.destroy();
		} );

		it( 'should not reconvert the whole list on single item marker bold set', () => {
			editor.setData(
				'<ul>' +
					'<li>foo 1.</li>' +
					'<li>foo 2.' +
						'<ul>' +
							'<li>foo 2.1.</li>' +
							'<li>foo 2.2.</li>' +
						'</ul>' +
					'</li>' +
				'</ul>'
			);

			editor.model.change( writer => writer.setSelection( editor.model.document.getRoot().getChild( 2 ), 'in' ) );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="a00" listStyle="default" listType="bulleted">' +
					'foo 1.' +
				'</paragraph>' +
				'<paragraph listIndent="0" listItemId="a03" listStyle="default" listType="bulleted">' +
					'foo 2.' +
				'</paragraph>' +
				'<paragraph listIndent="1" listItemId="a01" listStyle="default" listType="bulleted">' +
					'[foo 2.1.]' +
				'</paragraph>' +
				'<paragraph listIndent="1" listItemId="a02" listStyle="default" listType="bulleted">' +
					'foo 2.2.' +
				'</paragraph>'
			);

			const changeDataListener = vi.fn( () => {
				const changes = editor.model.document.differ.getChanges();

				expect( changes.length ).toBe( 2 );

				expect( changes[ 0 ].type ).toBe( 'attribute' );
				expect( changes[ 0 ].attributeKey ).toBe( 'listItemBold' );
				expect( changes[ 0 ].attributeOldValue ).toBeNull();
				expect( changes[ 0 ].attributeNewValue ).toBe( true );
				expect( changes[ 0 ].range.start.path ).toEqual( [ 2 ] );
				expect( changes[ 0 ].range.end.path ).toEqual( [ 2, 0 ] );

				expect( changes[ 1 ].type ).toBe( 'attribute' );
				expect( changes[ 1 ].attributeKey ).toBe( 'bold' );
				expect( changes[ 1 ].attributeOldValue ).toBeNull();
				expect( changes[ 1 ].attributeNewValue ).toBe( true );
				expect( changes[ 1 ].range.start.path ).toEqual( [ 2, 0 ] );
				expect( changes[ 1 ].range.end.path ).toEqual( [ 2, 8 ] );
			} );

			editor.model.document.on( 'change:data', changeDataListener );

			editor.execute( 'bold' );

			expect( changeDataListener.mock.calls.length === 1 ).toBe( true );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="a00" listStyle="default" listType="bulleted">' +
					'foo 1.' +
				'</paragraph>' +
				'<paragraph listIndent="0" listItemId="a03" listStyle="default" listType="bulleted">' +
					'foo 2.' +
				'</paragraph>' +
				'<paragraph listIndent="1" listItemBold="true" listItemId="a01" listStyle="default" listType="bulleted">' +
					'[<$text bold="true">foo 2.1.</$text>]' +
				'</paragraph>' +
				'<paragraph listIndent="1" listItemId="a02" listStyle="default" listType="bulleted">' +
					'foo 2.2.' +
				'</paragraph>'
			);
		} );

		it( 'should not reconvert the whole list on single item marker bold reset', () => {
			editor.setData(
				'<ul>' +
					'<li>foo 1.</li>' +
					'<li>foo 2.' +
						'<ul>' +
							'<li><b>foo 2.1.</b></li>' +
							'<li>foo 2.2.</li>' +
						'</ul>' +
					'</li>' +
				'</ul>'
			);

			editor.model.change( writer => writer.setSelection( editor.model.document.getRoot().getChild( 2 ), 'in' ) );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="a00" listStyle="default" listType="bulleted">' +
					'foo 1.' +
				'</paragraph>' +
				'<paragraph listIndent="0" listItemId="a03" listStyle="default" listType="bulleted">' +
					'foo 2.' +
				'</paragraph>' +
				'<paragraph listIndent="1" listItemBold="true" listItemId="a01" listStyle="default" listType="bulleted">' +
					'[<$text bold="true">foo 2.1.</$text>]' +
				'</paragraph>' +
				'<paragraph listIndent="1" listItemId="a02" listStyle="default" listType="bulleted">' +
					'foo 2.2.' +
				'</paragraph>'
			);

			const changeDataListener = vi.fn( () => {
				const changes = editor.model.document.differ.getChanges();

				expect( changes.length ).toBe( 2 );

				expect( changes[ 0 ].type ).toBe( 'attribute' );
				expect( changes[ 0 ].attributeKey ).toBe( 'listItemBold' );
				expect( changes[ 0 ].attributeOldValue ).toBe( true );
				expect( changes[ 0 ].attributeNewValue ).toBeNull();
				expect( changes[ 0 ].range.start.path ).toEqual( [ 2 ] );
				expect( changes[ 0 ].range.end.path ).toEqual( [ 2, 0 ] );

				expect( changes[ 1 ].type ).toBe( 'attribute' );
				expect( changes[ 1 ].attributeKey ).toBe( 'bold' );
				expect( changes[ 1 ].attributeOldValue ).toBe( true );
				expect( changes[ 1 ].attributeNewValue ).toBeNull();
				expect( changes[ 1 ].range.start.path ).toEqual( [ 2, 0 ] );
				expect( changes[ 1 ].range.end.path ).toEqual( [ 2, 8 ] );
			} );

			editor.model.document.on( 'change:data', changeDataListener );

			editor.execute( 'bold' );

			expect( changeDataListener.mock.calls.length === 1 ).toBe( true );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<paragraph listIndent="0" listItemId="a00" listStyle="default" listType="bulleted">' +
					'foo 1.' +
				'</paragraph>' +
				'<paragraph listIndent="0" listItemId="a03" listStyle="default" listType="bulleted">' +
					'foo 2.' +
				'</paragraph>' +
				'<paragraph listIndent="1" listItemId="a01" listStyle="default" listType="bulleted">' +
					'[foo 2.1.]' +
				'</paragraph>' +
				'<paragraph listIndent="1" listItemId="a02" listStyle="default" listType="bulleted">' +
					'foo 2.2.' +
				'</paragraph>'
			);
		} );

		describe( 'keeping the list properties on insert', () => {
			// See https://github.com/ckeditor/ckeditor5/issues/20264.
			const listProperties = 'listReversed="true" listStart="3" listStyle="lower-latin" listType="numbered"';
			const defaultListProperties = 'listReversed="false" listStart="1" listStyle="default" listType="numbered"';
			const otherListProperties = 'listReversed="false" listStart="7" listStyle="upper-roman" listType="numbered"';
			const otherListData =
				`<paragraph listIndent="0" listItemId="x" ${ otherListProperties }>x</paragraph>` +
				`<paragraph listIndent="0" listItemId="y" ${ otherListProperties }>y</paragraph>`;

			describe( 'inserting or replacing a block object in the first list item', () => {
				beforeEach( () => {
					model.schema.register( 'blockWidget', { inheritAllFrom: '$blockObject' } );
					editor.conversion.elementToElement( { model: 'blockWidget', view: 'div' } );
				} );

				it( 'should keep the list properties when inserting at the start of the item', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'[]foo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);

					model.change( writer => {
						model.insertObject( writer.createElement( 'blockWidget' ), null, null, { findOptimalPosition: 'auto' } );
					} );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<blockWidget listIndent="0" listItemId="a" ${ listProperties }>` +
						'</blockWidget>' +
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'foo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);
				} );

				it( 'should keep the nested list properties when inserting at the start of the first nested item', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="p" ${ defaultListProperties }>` +
							'p' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="a" ${ listProperties }>` +
							'[]foo' +
						'</paragraph>'
					);

					model.change( writer => {
						model.insertObject( writer.createElement( 'blockWidget' ), null, null, { findOptimalPosition: 'auto' } );
					} );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="p" ${ defaultListProperties }>` +
							'p' +
						'</paragraph>' +
						`<blockWidget listIndent="1" listItemId="a" ${ listProperties }>` +
						'</blockWidget>' +
						`<paragraph listIndent="1" listItemId="a" ${ listProperties }>` +
							'foo' +
						'</paragraph>'
					);
				} );

				it( 'should keep the list properties when replacing the first block of the list with a paragraph', () => {
					_setModelData( model,
						`[<blockWidget listIndent="0" listItemId="a" ${ listProperties }></blockWidget>]` +
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'foo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);

					model.deleteContent( model.document.selection );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'foo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);
				} );
			} );

			describe( 'inserting content into the first list item', () => {
				it( 'should keep the list properties when inserting paragraphs', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'[]foo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);

					model.insertContent( _parseModel( '<paragraph>x</paragraph><paragraph>y</paragraph>', model.schema ) );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="a00" ${ listProperties }>` +
							'x' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="a01" ${ listProperties }>` +
							'yfoo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);
				} );

				it( 'should apply the target list properties to inserted list items at the same level', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'[]foo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);

					model.insertContent( _parseModel( otherListData, model.schema ) );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="x" ${ listProperties }>` +
							'x' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="y" ${ listProperties }>` +
							'yfoo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);
				} );

				it( 'should keep the properties of inserted nested list items', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'[]foo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);

					model.insertContent( _parseModel(
						'<paragraph listIndent="0" listItemId="x" listType="numbered">x</paragraph>' +
						`<paragraph listIndent="1" listItemId="y" ${ otherListProperties }>y</paragraph>` +
						'<paragraph listIndent="0" listItemId="z" listType="numbered">z</paragraph>',
						model.schema
					) );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="x" ${ listProperties }>` +
							'x' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="y" ${ otherListProperties }>` +
							'y' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="z" ${ listProperties }>` +
							'zfoo' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);
				} );

				it( 'should keep the properties of inserted lists that follow lower-level items', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="p" ${ defaultListProperties }>` +
							'p' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="a" ${ listProperties }>` +
							'[]foo' +
						'</paragraph>'
					);

					model.insertContent( _parseModel(
						'<paragraph listIndent="1" listItemId="w" listType="numbered">w</paragraph>' +
						'<paragraph listIndent="0" listItemId="x" listType="numbered">x</paragraph>' +
						`<paragraph listIndent="1" listItemId="y" ${ otherListProperties }>y</paragraph>` +
						'<paragraph listIndent="0" listItemId="z" listType="numbered">z</paragraph>' +
						`<paragraph listIndent="1" listItemId="v" ${ otherListProperties }>v</paragraph>`,
						model.schema
					) );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="p" ${ defaultListProperties }>` +
							'p' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="w" ${ listProperties }>` +
							'w' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="x" ${ defaultListProperties }>` +
							'x' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="y" ${ otherListProperties }>` +
							'y' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="z" ${ defaultListProperties }>` +
							'z' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="v" ${ otherListProperties }>` +
							'vfoo' +
						'</paragraph>'
					);
				} );

				it( 'should keep the properties of an inserted list that follows a lower-level item at the end of the list', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="p" ${ defaultListProperties }>` +
							'p' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="a" ${ listProperties }>` +
							'foo[]' +
						'</paragraph>'
					);

					model.insertContent( _parseModel(
						'<paragraph listIndent="1" listItemId="w" listType="numbered">w</paragraph>' +
						'<paragraph listIndent="0" listItemId="x" listType="numbered">x</paragraph>' +
						`<paragraph listIndent="1" listItemId="y" ${ otherListProperties }>y</paragraph>`,
						model.schema
					) );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="p" ${ defaultListProperties }>` +
							'p' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="a" ${ listProperties }>` +
							'foow' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="x" ${ defaultListProperties }>` +
							'x' +
						'</paragraph>' +
						`<paragraph listIndent="1" listItemId="y" ${ otherListProperties }>` +
							'y' +
						'</paragraph>'
					);
				} );

				it( 'should keep the list properties when inserting into an empty first item', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'[]' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);

					model.insertContent( _parseModel( otherListData, model.schema ) );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="x" ${ listProperties }>` +
							'x' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="y" ${ listProperties }>` +
							'y' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'bar' +
						'</paragraph>'
					);
				} );

				for ( const [ name, ...data ] of [
					[ 'an empty list', '[]' ],
					[ 'the whole selected list', '[foo', 'bar]' ],
					[ 'the whole selected list with an empty item', '[foo', ']' ]
				] ) {
					it( `should keep the properties of an inserted list that replaces ${ name }`, () => {
						_setModelData( model, data.map( ( content, index ) =>
							`<paragraph listIndent="0" listItemId="${ index }" ${ listProperties }>${ content }</paragraph>`
						).join( '' ) );

						model.insertContent( _parseModel( otherListData, model.schema ) );

						expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
							`<paragraph listIndent="0" listItemId="x" ${ otherListProperties }>` +
								'x' +
							'</paragraph>' +
							`<paragraph listIndent="0" listItemId="y" ${ otherListProperties }>` +
								'y' +
							'</paragraph>'
						);
					} );
				}

				it( 'should apply the list properties to inserted list items that replace the selected end of the list', () => {
					_setModelData( model,
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'a' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="b" ${ listProperties }>` +
							'[b' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="c" ${ listProperties }>` +
							'c' +
						'</paragraph>' +
						'<paragraph>' +
							'd]' +
						'</paragraph>'
					);

					model.insertContent( _parseModel( otherListData, model.schema ) );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph listIndent="0" listItemId="a" ${ listProperties }>` +
							'a' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="x" ${ listProperties }>` +
							'x' +
						'</paragraph>' +
						`<paragraph listIndent="0" listItemId="y" ${ listProperties }>` +
							'y' +
						'</paragraph>'
					);
				} );

				it( 'should not copy non-list attributes of the target item', () => {
					model.schema.extend( '$block', { allowAttributes: 'blockId' } );
					model.schema.setAttributeProperties( 'blockId', { copyOnReplace: true } );

					_setModelData( model,
						`<paragraph blockId="foo" listIndent="0" listItemId="a" ${ listProperties }>` +
							'[]foo' +
						'</paragraph>'
					);

					model.insertContent( _parseModel(
						'<paragraph blockId="x">x</paragraph><paragraph blockId="y">y</paragraph>',
						model.schema
					) );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup(
						`<paragraph blockId="x" listIndent="0" listItemId="a00" ${ listProperties }>` +
							'x' +
						'</paragraph>' +
						`<paragraph blockId="y" listIndent="0" listItemId="a01" ${ listProperties }>` +
							'yfoo' +
						'</paragraph>'
					);
				} );
			} );
		} );
	} );
} );

// Registers a block object element (like a table or an image) for the tests of the automatic continuation of lists.
function registerObjectElement( editor ) {
	editor.model.schema.register( 'object', { inheritAllFrom: '$blockObject' } );
	editor.conversion.elementToElement( { model: 'object', view: 'figure' } );
}
