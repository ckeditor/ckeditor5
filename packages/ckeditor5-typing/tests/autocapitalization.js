/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { VirtualTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/virtualtesteditor.js';
import { _setModelData, _getModelData, ViewDocumentDomEventData } from '@ckeditor/ckeditor5-engine';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { Enter, ShiftEnter } from '@ckeditor/ckeditor5-enter';
import { UndoEditing } from '@ckeditor/ckeditor5-undo';
import { Bold, Code } from '@ckeditor/ckeditor5-basic-styles';
import { CodeBlock } from '@ckeditor/ckeditor5-code-block';
import { Heading } from '@ckeditor/ckeditor5-heading';
import { List, TodoList } from '@ckeditor/ckeditor5-list';
import { Autoformat } from '@ckeditor/ckeditor5-autoformat';
import { BlockQuote } from '@ckeditor/ckeditor5-block-quote';
import { Table, TableCaption, TableLayout } from '@ckeditor/ckeditor5-table';
import { ImageInline, ImageCaption, ImageBlock } from '@ckeditor/ckeditor5-image';
import { AutoLink, Link } from '@ckeditor/ckeditor5-link';

import { Typing } from '../src/typing.js';
import { Delete } from '../src/delete.js';
import { Input } from '../src/input.js';
import { TextTransformation } from '../src/texttransformation.js';
import { AutoCapitalization } from '../src/autocapitalization.js';

describe( 'AutoCapitalization', () => {
	let editorElement, editor, model, doc, viewDocument;

	beforeEach( () => {
		editorElement = document.createElement( 'div' );
		document.body.appendChild( editorElement );
	} );

	afterEach( async () => {
		editorElement.remove();

		if ( editor ) {
			await editor.destroy();
			editor = null;
		}
	} );

	it( 'should be named', () => {
		expect( AutoCapitalization.pluginName ).toBe( 'AutoCapitalization' );
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( AutoCapitalization.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( AutoCapitalization.isPremiumPlugin ).toBe( false );
	} );

	it( 'should require Delete and Input', () => {
		expect( AutoCapitalization.requires ).toEqual( [ Delete, Input ] );
	} );

	it( 'should define the default configuration', async () => {
		await createEditor();

		expect( editor.config.get( 'typing.autoCapitalization' ) ).toEqual( {
			afterSoftBreak: false,
			exceptions: []
		} );
	} );

	it( 'should work in an editor without the UI', async () => {
		editor = await VirtualTestEditor.create( { plugins: [ Typing, Paragraph, AutoCapitalization ] } );
		model = editor.model;

		_setModelData( model, '<paragraph>[]</paragraph>' );
		type( 'apple ' );

		expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
	} );

	it( 'should work without the shiftEnter command', async () => {
		await createEditor( { plugins: [ Typing, Paragraph, AutoCapitalization ] } );

		_setModelData( model, '<paragraph>[]</paragraph>' );
		type( 'apple ' );

		expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
	} );

	describe( 'ending the word', () => {
		beforeEach( () => createEditor() );

		it( 'should capitalize the first letter of an empty paragraph after a typed space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
		} );

		it( 'should capitalize a single-letter word after a typed space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'a list' );

			expect( getData() ).toBe( '<paragraph>A list</paragraph>' );
		} );

		it( 'should capitalize after a typed no-break space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple\u00A0' );

			expect( getData() ).toBe( '<paragraph>Apple\u00A0</paragraph>' );
		} );

		it( 'should capitalize only the first word', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple pie is good' );

			expect( getData() ).toBe( '<paragraph>Apple pie is good</paragraph>' );
		} );

		it( 'should not capitalize before the word is finished', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );

			expect( getData() ).toBe( '<paragraph>apple</paragraph>' );
		} );

		it( 'should not capitalize after punctuation that is not followed by a space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple.' );

			expect( getData() ).toBe( '<paragraph>apple.</paragraph>' );
		} );

		it( 'should capitalize on Enter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			editor.execute( 'enter' );

			expect( getData() ).toBe( '<paragraph>Milk</paragraph><paragraph></paragraph>' );
		} );

		it( 'should capitalize on Shift+Enter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			editor.execute( 'shiftEnter' );

			expect( getData() ).toBe( '<paragraph>Milk<softBreak></softBreak></paragraph>' );
		} );

		it( 'should capitalize when the caret moves to another block', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'milk' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>Milk</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize when the caret moves within the block', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			setCaret( 0, 2 );

			expect( getData() ).toBe( '<paragraph>milk</paragraph>' );
		} );

		it( 'should not capitalize when the caret moves to another block indirectly', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			splitFirstBlockRemotely( 2 );

			expect( getData() ).toBe( '<paragraph>mi</paragraph><paragraph>lk</paragraph>' );
		} );

		it( 'should not capitalize on Shift+Enter in another block than the tracked letter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			splitFirstBlockRemotely( 2 );
			editor.execute( 'shiftEnter' );

			expect( getData() ).toBe( '<paragraph>mi</paragraph><paragraph>lk<softBreak></softBreak></paragraph>' );
		} );

		it( 'should capitalize the word that is cut by a space typed inside it', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );
			setCaret( 0, 3 );
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>App le</paragraph>' );
		} );

		it( 'should not capitalize again when the caret leaves the block after the capitalization was undone', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'apple ' );
			editor.execute( 'undo' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>apple </paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should capitalize the first word of each block', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			editor.execute( 'enter' );
			type( 'eggs ' );

			expect( getData() ).toBe( '<paragraph>Milk</paragraph><paragraph>Eggs </paragraph>' );
		} );

		it( 'should capitalize on Enter in the middle of the word', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			setCaret( 0, 2 );
			editor.execute( 'enter' );

			expect( getData() ).toBe( '<paragraph>Mi</paragraph><paragraph>lk</paragraph>' );
		} );

		it( 'should not capitalize when Backspace leaves a space after the word', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );
			insertContent( ' pie' );
			pressBackspace();
			pressBackspace();
			pressBackspace();

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );

			pressBackspace();

			expect( getData() ).toBe( '<paragraph>apple</paragraph>' );
		} );

		it( 'should not capitalize when Delete leaves a space after the word', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'a' );
			insertContent( 'pple pie' );
			setCaret( 0, 6 );
			editor.execute( 'deleteForward' );

			expect( getData() ).toBe( '<paragraph>apple ie</paragraph>' );
		} );

		it( 'should not capitalize when a space is typed in another block than the tracked letter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			splitFirstBlockRemotely( 2 );
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>mi</paragraph><paragraph>lk </paragraph>' );
		} );
	} );

	describe( 'capital', () => {
		beforeEach( () => createEditor() );

		it( 'should keep the attributes of the letter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );

			model.change( writer => {
				writer.setSelectionAttribute( 'bold', true );
			} );

			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph><$text bold="true">Apple </$text></paragraph>' );
		} );

		it( 'should capitalize a letter that has different attributes than the rest of the word', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );

			model.change( writer => {
				writer.setSelectionAttribute( 'bold', true );
			} );

			type( 'a' );

			model.change( writer => {
				writer.removeSelectionAttribute( 'bold' );
			} );

			type( 'pple ' );

			expect( getData() ).toBe( '<paragraph><$text bold="true">A</$text>pple </paragraph>' );
		} );

		it( 'should respect the content language', async () => {
			await editor.destroy();
			await createEditor( { language: { content: 'tr' } } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'istanbul ' );

			expect( getData() ).toBe( '<paragraph>İstanbul </paragraph>' );
		} );

		it( 'should keep the accent of a Greek letter in the Greek content language', async () => {
			await editor.destroy();
			await createEditor( { language: { content: 'el' } } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'άλφα ' );

			expect( getData() ).toBe( '<paragraph>Άλφα </paragraph>' );
		} );

		it( 'should keep the accent of a Greek letter in the Greek content language with other forms of the language tag', async () => {
			for ( const language of [ 'EL', 'el-GR', 'ell' ] ) {
				await editor.destroy();
				await createEditor( { language: { content: language } } );

				_setModelData( model, '<paragraph>[]</paragraph>' );
				type( 'άλφα ' );

				expect( getData(), language ).toBe( '<paragraph>Άλφα </paragraph>' );
			}
		} );

		it( 'should keep the accent of a Greek letter in a Greek text part', () => {
			model.schema.extend( '$text', { allowAttributes: 'language' } );
			_setModelData( model, '<paragraph>[]</paragraph>' );

			model.change( writer => {
				writer.setSelectionAttribute( 'language', 'el-GR:ltr' );
			} );

			type( 'άλφα ' );

			expect( getData() ).toBe( '<paragraph><$text language="el-GR:ltr">Άλφα </$text></paragraph>' );
		} );

		it( 'should use the language of the text part', async () => {
			await editor.destroy();
			await createEditor( { language: { content: 'en' } } );

			model.schema.extend( '$text', { allowAttributes: 'language' } );
			_setModelData( model, '<paragraph>[]</paragraph>' );

			model.change( writer => {
				writer.setSelectionAttribute( 'language', 'tr:ltr' );
			} );

			type( 'istanbul ' );

			expect( getData() ).toBe( '<paragraph><$text language="tr:ltr">İstanbul </$text></paragraph>' );
		} );

		it( 'should use the default uppercase rules for a language attribute with a tag that is not valid', async () => {
			await editor.destroy();
			await createEditor( { language: { content: 'tr' } } );

			model.schema.extend( '$text', { allowAttributes: 'language' } );
			_setModelData( model, '<paragraph>[]</paragraph>' );

			model.change( writer => {
				writer.setSelectionAttribute( 'language', 'en_US:ltr' );
			} );

			type( 'istanbul ' );

			expect( getData() ).toBe( '<paragraph><$text language="en_US:ltr">Istanbul </$text></paragraph>' );
		} );

		it( 'should use the language of the text part instead of the content language', async () => {
			await editor.destroy();
			await createEditor( { language: { content: 'tr' } } );

			model.schema.extend( '$text', { allowAttributes: 'language' } );
			_setModelData( model, '<paragraph>[]</paragraph>' );

			model.change( writer => {
				writer.setSelectionAttribute( 'language', 'en:ltr' );
			} );

			type( 'iphone ' );

			expect( getData() ).toBe( '<paragraph><$text language="en:ltr">Iphone </$text></paragraph>' );
		} );

		it( 'should use the default uppercase rules for a content language tag that is not valid', async () => {
			await editor.destroy();
			await createEditor( { language: { content: 'en_US' } } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'istanbul ' );

			expect( getData() ).toBe( '<paragraph>Istanbul </paragraph>' );
		} );

		it( 'should capitalize a letter with an accent', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'école ' );

			expect( getData() ).toBe( '<paragraph>École </paragraph>' );
		} );

		it( 'should capitalize a letter followed by a combining accent', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'e\u0301cole ' );

			expect( getData() ).toBe( '<paragraph>E\u0301cole </paragraph>' );
		} );

		it( 'should not capitalize a letter that has no single uppercase form', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'ßa ' );

			expect( getData() ).toBe( '<paragraph>ßa </paragraph>' );
		} );

		it( 'should not capitalize a letter that has no uppercase form', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'ĸa ' );

			expect( getData() ).toBe( '<paragraph>ĸa </paragraph>' );
		} );

		it( 'should capitalize a letter whose capital does not change back to it in lowercase (the dotless i)', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'ırmak ' );

			expect( getData() ).toBe( '<paragraph>Irmak </paragraph>' );
		} );

		it( 'should not capitalize a letter that belongs to no script', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'µm ' );

			expect( getData() ).toBe( '<paragraph>µm </paragraph>' );
		} );

		it( 'should not capitalize a Georgian letter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'ამბავი ' );

			expect( getData() ).toBe( '<paragraph>ამბავი </paragraph>' );
		} );

		it( 'should keep the caret before the capital', async () => {
			await editor.destroy();
			await createEditor( { typing: { autoCapitalization: { afterSoftBreak: true } } } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );
			setCaret( 0, 0 );
			editor.execute( 'shiftEnter' );

			expect( _getModelData( model ) ).toBe( '<paragraph><softBreak></softBreak>[]Apple</paragraph>' );
		} );

		it( 'should keep a marker that starts at the letter', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'milk' );

			model.change( writer => {
				const paragraph = doc.getRoot().getChild( 0 );

				writer.addMarker( 'comment:1', {
					range: writer.createRange( writer.createPositionAt( paragraph, 0 ), writer.createPositionAt( paragraph, 4 ) ),
					usingOperation: true,
					affectsData: true
				} );
			} );

			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>Milk</paragraph><paragraph>foo</paragraph>' );
			expectMarkerRange( 'comment:1', [ 0, 0 ], [ 0, 4 ] );

			editor.execute( 'undo' );

			expect( getData() ).toBe( '<paragraph>milk</paragraph><paragraph>foo</paragraph>' );
			expectMarkerRange( 'comment:1', [ 0, 0 ], [ 0, 4 ] );

			editor.execute( 'redo' );

			expect( getData() ).toBe( '<paragraph>Milk</paragraph><paragraph>foo</paragraph>' );
			expectMarkerRange( 'comment:1', [ 0, 0 ], [ 0, 4 ] );
		} );

		it( 'should move a marker that covers only the letter to the capital', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'a' );
			addMarker( 'comment:1', 0, 1 );
			type( 'pple ' );

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
			expectMarkerRange( 'comment:1', [ 0, 0 ], [ 0, 1 ] );

			editor.execute( 'undo' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
			expectMarkerRange( 'comment:1', [ 0, 0 ], [ 0, 1 ] );

			editor.execute( 'redo' );

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
			expectMarkerRange( 'comment:1', [ 0, 0 ], [ 0, 1 ] );
		} );

		it( 'should extend a marker that ends at the letter over the capital', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '(a' );
			addMarker( 'comment:1', 0, 2 );
			type( 'pple ' );

			expect( getData() ).toBe( '<paragraph>(Apple </paragraph>' );
			expectMarkerRange( 'comment:1', [ 0, 0 ], [ 0, 2 ] );
		} );

		it( 'should not move a marker that starts right after the letter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );
			addMarker( 'comment:1', 1, 5 );
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
			expectMarkerRange( 'comment:1', [ 0, 1 ], [ 0, 5 ] );
		} );
	} );

	describe( 'undo', () => {
		beforeEach( () => createEditor() );

		it( 'should be a separate undo step after a typed space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple ' );
			type( 'pie' );

			expect( getData() ).toBe( '<paragraph>Apple pie</paragraph>' );

			editor.execute( 'undo' );
			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );

			editor.execute( 'undo' );
			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );

			editor.execute( 'undo' );
			expect( getData() ).toBe( '<paragraph></paragraph>' );
		} );

		it( 'should be reverted by the first undo after Enter and keep the new block', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			editor.execute( 'enter' );

			editor.execute( 'undo' );

			expect( getData() ).toBe( '<paragraph>milk</paragraph><paragraph></paragraph>' );
		} );

		it( 'should be reverted by Backspace right after the typed space and keep the space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple ' );
			pressBackspace();

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );

		it( 'should not change Backspace after a word that was not capitalized', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'iPhone ' );
			pressBackspace();

			expect( getData() ).toBe( '<paragraph>iPhone</paragraph>' );
		} );

		it( 'should not be reverted by Backspace after Enter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			editor.execute( 'enter' );
			pressBackspace();

			expect( getData() ).toBe( '<paragraph>Milk</paragraph>' );
		} );

		it( 'should be reverted by the first undo after Shift+Enter and keep the soft break', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			editor.execute( 'shiftEnter' );
			editor.execute( 'undo' );

			expect( getData() ).toBe( '<paragraph>milk<softBreak></softBreak></paragraph>' );
		} );

		it( 'should not be reverted by Backspace after Shift+Enter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );
			editor.execute( 'shiftEnter' );
			pressBackspace();

			expect( getData() ).toBe( '<paragraph>Milk</paragraph>' );
		} );

		it( 'should not capitalize a letter restored by undo', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'a' );
			type( 'b' );
			pressBackspace();
			pressBackspace();
			editor.execute( 'undo' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>ab</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should restore the capitalization on redo and not revert it by Backspace afterwards', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple ' );
			editor.execute( 'undo' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );

			editor.execute( 'redo' );

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );

			pressBackspace();

			expect( getData() ).toBe( '<paragraph>Apple</paragraph>' );
		} );

		it( 'should not be reverted by Backspace after the next word was started', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple pq' );
			pressBackspace();

			expect( getData() ).toBe( '<paragraph>Apple p</paragraph>' );

			pressBackspace();

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
		} );

		it( 'should not capitalize a letter restored by redo', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'a' );
			editor.execute( 'undo' );
			editor.execute( 'redo' );
			type( 'pple ' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );
	} );

	describe( 'typed letter', () => {
		beforeEach( () => createEditor() );

		it( 'should capitalize after typing over the whole content, which creates a new block', () => {
			_setModelData( model, '<paragraph>[foo</paragraph><paragraph>bar]</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
		} );

		it( 'should capitalize after typing over a selection of whole blocks', () => {
			_setModelData( model, '<paragraph>x</paragraph><paragraph>[foo</paragraph><paragraph>bar]</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>x</paragraph><paragraph>Apple </paragraph>' );
		} );

		it( 'should capitalize after typing over a selected word that fills the block', () => {
			_setModelData( model, '<paragraph>[hello]</paragraph>' );
			type( 'world ' );

			expect( getData() ).toBe( '<paragraph>World </paragraph>' );
		} );

		it( 'should not capitalize when the selection leaves text after the caret', () => {
			_setModelData( model, '<paragraph>[foo</paragraph><paragraph>ba]r</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>apple r</paragraph>' );
		} );

		it( 'should not capitalize when the selection leaves text before the caret', () => {
			_setModelData( model, '<paragraph>f[oo</paragraph><paragraph>bar]</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>fapple </paragraph>' );
		} );

		it( 'should not capitalize when typing at the start of existing text', () => {
			_setModelData( model, '<paragraph>[]pple</paragraph><paragraph>foo</paragraph>' );
			type( 'a' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>apple</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize when typing at the start of existing text with other attributes', () => {
			_setModelData( model, '<paragraph>[]<$text bold="true">pple</$text></paragraph><paragraph>foo</paragraph>' );

			model.change( writer => {
				writer.removeSelectionAttribute( 'bold' );
			} );

			type( 'a' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>a<$text bold="true">pple</$text></paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should capitalize when a soft break follows the letter', () => {
			_setModelData( model, '<paragraph>[]<softBreak></softBreak>foo</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>Apple <softBreak></softBreak>foo</paragraph>' );
		} );

		it( 'should not capitalize pasted text followed by a typed space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			insertContent( 'apple' );
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );

		it( 'should not capitalize a pasted letter followed by typed text', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			insertContent( 'a' );
			type( 'pple ' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );

		it( 'should not capitalize a letter left by Backspace', () => {
			_setModelData( model, '<paragraph>ab []</paragraph>' );
			pressBackspace();
			pressBackspace();
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>a </paragraph>' );
		} );

		it( 'should capitalize a letter that replaced the typed letter, for example, a press-and-hold accent', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'e' );

			const paragraph = doc.getRoot().getChild( 0 );

			editor.execute( 'insertText', {
				text: 'é',
				selection: model.createSelection( model.createRange(
					model.createPositionAt( paragraph, 0 ),
					model.createPositionAt( paragraph, 1 )
				) )
			} );
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>É </paragraph>' );
		} );

		it( 'should capitalize a letter inserted together with the opening punctuation before it', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			editor.execute( 'insertText', { text: '"a' } );
			type( 'pple ' );

			expect( getData() ).toBe( '<paragraph>"Apple </paragraph>' );
		} );

		it( 'should capitalize a letter outside the Basic Multilingual Plane', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '\u{10428}ab ' );

			expect( getData() ).toBe( '<paragraph>\u{10400}ab </paragraph>' );
		} );

		it( 'should capitalize a typed letter after Backspace removes the rest of the word', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'ab' );
			pressBackspace();
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>A </paragraph>' );
		} );

		it( 'should not capitalize a letter left by Delete', () => {
			_setModelData( model, '<paragraph>[]ab</paragraph><paragraph>foo</paragraph>' );

			model.change( writer => {
				writer.setSelection( doc.getRoot().getChild( 0 ), 1 );
			} );

			editor.execute( 'deleteForward' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>a</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize a letter inserted by a remote user', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );

			model.enqueueChange( { isLocal: false, isTyping: true }, writer => {
				writer.insertText( 'a', doc.getRoot().getChild( 0 ), 0 );
			} );

			setCaret( 0, 1 );
			type( 'pple ' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );

		it( 'should not capitalize when a remote user inserts a space after the word', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );

			model.enqueueChange( { isLocal: false, isTyping: true }, writer => {
				writer.insertText( ' ', doc.getRoot().getChild( 0 ), 'end' );
			} );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );

		it( 'should not capitalize when a remote user inserts text before the tracked letter', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'a' );

			model.enqueueChange( { isLocal: false }, writer => {
				writer.insertText( 'x', doc.getRoot().getChild( 0 ), 0 );
			} );

			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>xa</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize when the letter was removed by a remote user', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'a' );

			model.enqueueChange( { isLocal: false }, writer => {
				writer.remove( writer.createRangeIn( doc.getRoot().getChild( 0 ) ) );
			} );

			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph></paragraph><paragraph>foo</paragraph>' );
		} );
	} );

	describe( 'composition', () => {
		beforeEach( () => createEditor() );

		it( 'should defer the capitalization of a word that ended during a composition until the composition ends', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );

			viewDocument.isComposing = true;
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );

			fireCompositionEnd();

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
		} );

		it( 'should not revert the capitalization done at the composition end on Backspace', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );

			viewDocument.isComposing = true;
			type( ' pie' );
			fireCompositionEnd();
			pressBackspace();

			expect( getData() ).toBe( '<paragraph>Apple pi</paragraph>' );
		} );

		it( 'should keep the caret before the capital at the composition end', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );

			viewDocument.isComposing = true;
			type( ' ' );
			setCaret( 0, 0 );
			fireCompositionEnd();

			expect( _getModelData( model ) ).toBe( '<paragraph>[]Apple </paragraph>' );
		} );

		it( 'should defer the capitalization when the caret leaves the block during a composition', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'milk' );

			viewDocument.isComposing = true;
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>milk</paragraph><paragraph>foo</paragraph>' );

			fireCompositionEnd();

			expect( getData() ).toBe( '<paragraph>Milk</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize a new word at the composition end when the deferred word was removed', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );

			viewDocument.isComposing = true;
			type( ' ' );

			for ( let i = 0; i < 6; i++ ) {
				editor.execute( 'delete' );
			}

			type( 'banana' );
			fireCompositionEnd();

			expect( getData() ).toBe( '<paragraph>banana</paragraph>' );
		} );

		it( 'should not capitalize the word that ended during a composition or a letter typed in another block after it', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph></paragraph>' );
			type( 'apple' );

			viewDocument.isComposing = true;
			type( ' ' );
			setCaret( 1, 0 );
			type( 'b' );
			fireCompositionEnd();

			expect( getData() ).toBe( '<paragraph>apple </paragraph><paragraph>b</paragraph>' );
		} );

		it( 'should not capitalize at the composition end if the word did not end during the composition', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple' );

			viewDocument.isComposing = true;
			fireCompositionEnd();

			expect( getData() ).toBe( '<paragraph>apple</paragraph>' );
		} );
	} );

	describe( 'disabled plugin and read-only mode', () => {
		beforeEach( () => createEditor() );

		it( 'should not capitalize when the plugin is disabled', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			editor.plugins.get( AutoCapitalization ).forceDisabled( 'test' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );

		it( 'should not capitalize when the plugin was disabled before the word was finished', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'apple' );
			editor.plugins.get( AutoCapitalization ).forceDisabled( 'test' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>apple</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize a word that ended while the plugin was disabled', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'a' );

			const plugin = editor.plugins.get( AutoCapitalization );

			plugin.forceDisabled( 'test' );
			type( 'pple pie' );
			plugin.clearForceDisabled( 'test' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>apple pie</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize when the plugin was disabled while the letter was typed', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );

			const plugin = editor.plugins.get( AutoCapitalization );

			plugin.forceDisabled( 'test' );
			type( 'a' );
			plugin.clearForceDisabled( 'test' );
			type( 'pple ' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );

		it( 'should not capitalize when the editor switched to read-only mode before the word was finished', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'milk' );
			editor.enableReadOnlyMode( 'test' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>milk</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should capitalize a word finished after the editor switched to read-only mode and back', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'milk' );
			editor.enableReadOnlyMode( 'test' );
			editor.disableReadOnlyMode( 'test' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>Milk</paragraph><paragraph>foo</paragraph>' );
		} );
	} );

	describe( 'focus', () => {
		let input;

		beforeEach( async () => {
			await createEditor( { plugins: [ ...getDefaultPlugins(), Link ] } );

			input = document.createElement( 'input' );
			document.body.appendChild( input );
		} );

		afterEach( () => {
			input.remove();
		} );

		it( 'should not capitalize a word after the focus moved outside the editor and back into another block', async () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			editor.editing.view.focus();
			type( 'milk' );

			input.focus();
			await waitForFocusTracker();

			expect( getData() ).toBe( '<paragraph>milk</paragraph><paragraph>foo</paragraph>' );

			editor.editing.view.focus();
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>milk</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize a word after the focus moved outside the editor and back into the same word', async () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			editor.editing.view.focus();
			type( 'milk' );

			input.focus();
			await waitForFocusTracker();
			editor.editing.view.focus();
			type( ' pie' );

			expect( getData() ).toBe( '<paragraph>milk pie</paragraph>' );
		} );

		it( 'should capitalize a word typed before the editor got the focus', async () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'milk' );

			editor.editing.view.focus();
			await waitForFocusTracker();

			expect( editor.ui.focusTracker.isFocused ).toBe( true );

			type( ' ' );

			expect( getData() ).toBe( '<paragraph>Milk </paragraph>' );
		} );

		it( 'should capitalize when the focus moves to another editable of the editor, for example, to another table cell', async () => {
			const table = ( first, second ) => '<table tableType="content"><tableRow>' +
				`<tableCell><paragraph>${ first }</paragraph></tableCell><tableCell><paragraph>${ second }</paragraph></tableCell>` +
				'</tableRow></table>';

			_setModelData( model, table( '[]', 'foo' ) );
			editor.editing.view.focus();
			type( 'milk' );

			const viewRow = viewDocument.getRoot().getChild( 0 ).getChild( 1 ).getChild( 0 ).getChild( 0 );
			const domFirstCell = editor.editing.view.domConverter.mapViewToDom( viewRow.getChild( 0 ) );
			const domSecondCell = editor.editing.view.domConverter.mapViewToDom( viewRow.getChild( 1 ) );

			domFirstCell.focus();
			domSecondCell.focus();
			await waitForFocusTracker();

			expect( editor.ui.focusTracker.isFocused ).toBe( true );

			model.change( writer => {
				writer.setSelection( doc.getRoot().getNodeByPath( [ 0, 0, 1, 0 ] ), 1 );
			} );

			expect( getData() ).toBe( table( 'Milk', 'foo' ) );
		} );

		it( 'should capitalize when the focus moves to the editor UI, for example, to the link form in a balloon', async () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			editor.editing.view.focus();
			type( 'milk' );

			editor.ui.componentFactory.create( 'link' ).fire( 'execute' );
			await waitForFocusTracker();

			expect( editor.plugins.get( 'ContextualBalloon' ).view.element.contains( document.activeElement ) ).toBe( true );
			expect( editor.ui.focusTracker.isFocused ).toBe( true );

			editor.editing.view.focus();
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>Milk </paragraph>' );
		} );

		it( 'should capitalize when the browser window loses the focus while the editable keeps it', async () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			editor.editing.view.focus();
			type( 'milk' );

			editor.ui.getEditableElement().dispatchEvent( new FocusEvent( 'blur', { relatedTarget: null } ) );
			await waitForFocusTracker();

			expect( editor.ui.focusTracker.isFocused ).toBe( true );

			type( ' ' );

			expect( getData() ).toBe( '<paragraph>Milk </paragraph>' );
		} );
	} );

	describe( 'words', () => {
		beforeEach( () => createEditor() );

		it( 'should not capitalize a word that contains an uppercase letter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'iPhone ' );

			expect( getData() ).toBe( '<paragraph>iPhone </paragraph>' );
		} );

		it( 'should not capitalize a word that contains an uppercase letter on Enter', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'eBay' );
			editor.execute( 'enter' );

			expect( getData() ).toBe( '<paragraph>eBay</paragraph><paragraph></paragraph>' );
		} );

		it( 'should check only the first word for uppercase letters', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'apple' );
			insertContent( ' NASA' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>Apple NASA</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should check the first word up to an inline element', () => {
			_setModelData( model, '<paragraph>[]<softBreak></softBreak>Foo</paragraph><paragraph>bar</paragraph>' );
			type( 'apple' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>Apple<softBreak></softBreak>Foo</paragraph><paragraph>bar</paragraph>' );
		} );

		it( 'should not capitalize a URL with a scheme', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'https://example.com ' );

			expect( getData() ).toBe( '<paragraph>https://example.com </paragraph>' );
		} );

		it( 'should not capitalize a URL with a custom scheme', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'git+ssh://example.com ' );

			expect( getData() ).toBe( '<paragraph>git+ssh://example.com </paragraph>' );
		} );

		it( 'should not capitalize a URL that starts with www', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'www.example.com ' );

			expect( getData() ).toBe( '<paragraph>www.example.com </paragraph>' );
		} );

		it( 'should capitalize a domain without a scheme or `www.`', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'example.com ' );

			expect( getData() ).toBe( '<paragraph>Example.com </paragraph>' );
		} );

		it( 'should not capitalize an email address', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'john@example.com ' );

			expect( getData() ).toBe( '<paragraph>john@example.com </paragraph>' );
		} );

		const markers = [
			[ 'a)', 'a)' ],
			[ 'b.', 'b.' ],
			[ '(a)', '(a)' ],
			[ 'é)', 'é)' ],
			[ 'e + U+0301)', 'e\u0301)' ]
		];

		for ( const [ label, marker ] of markers ) {
			it( `should not capitalize a list marker typed by hand: "${ label }"`, () => {
				_setModelData( model, '<paragraph>[]</paragraph>' );
				type( `${ marker } first` );

				expect( getData() ).toBe( `<paragraph>${ marker } first</paragraph>` );
			} );
		}

		it( 'should capitalize a word that is longer than a list marker and ends with a period', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'e.g. foo' );

			expect( getData() ).toBe( '<paragraph>E.g. foo</paragraph>' );
		} );

		it( 'should capitalize a single-letter word followed by a comma', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'o, foo' );

			expect( getData() ).toBe( '<paragraph>O, foo</paragraph>' );
		} );

		it( 'should not capitalize a URL in parentheses', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '(https://example.com) ' );

			expect( getData() ).toBe( '<paragraph>(https://example.com) </paragraph>' );
		} );

		it( 'should capitalize a word with a colon that is not a URL', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'note: ' );

			expect( getData() ).toBe( '<paragraph>Note: </paragraph>' );
		} );

		it( 'should not capitalize a word that starts with a digit', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '1st ' );

			expect( getData() ).toBe( '<paragraph>1st </paragraph>' );
		} );

		it( 'should not capitalize a word after a leading space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( ' apple ' );

			expect( getData() ).toBe( '<paragraph> apple </paragraph>' );
		} );

		it( 'should not capitalize a word after an emoji', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '🙂apple ' );

			expect( getData() ).toBe( '<paragraph>🙂apple </paragraph>' );
		} );

		it( 'should not capitalize a word after closing punctuation', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( ')apple ' );

			expect( getData() ).toBe( '<paragraph>)apple </paragraph>' );
		} );

		it( 'should not capitalize the second word', () => {
			_setModelData( model, '<paragraph>Foo []</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>Foo apple </paragraph>' );
		} );
	} );

	describe( 'opening punctuation', () => {
		beforeEach( () => createEditor() );

		for ( const [ input, output ] of [
			[ '(apple ', '(Apple ' ],
			[ '[apple ', '[Apple ' ],
			[ '{apple ', '{Apple ' ],
			[ '"apple ', '"Apple ' ],
			[ '\'apple ', '\'Apple ' ],
			[ '“apple ', '“Apple ' ],
			[ '‘apple ', '‘Apple ' ],
			[ '„apple ', '„Apple ' ],
			[ '«apple ', '«Apple ' ],
			[ '¿qué tal? ', '¿Qué tal? ' ],
			[ '¡hola! ', '¡Hola! ' ],
			[ '("apple ', '("Apple ' ]
		] ) {
			it( `should capitalize "${ input }" to "${ output }"`, () => {
				_setModelData( model, '<paragraph>[]</paragraph>' );
				type( input );

				expect( getData() ).toBe( `<paragraph>${ output }</paragraph>` );
			} );
		}

		it( 'should not capitalize after a typed space when only punctuation was typed', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '( ' );

			expect( getData() ).toBe( '<paragraph>( </paragraph>' );
		} );

		it( 'should not capitalize when text was inserted before the punctuation', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( '(apple' );
			setCaret( 0, 0 );
			type( 'x' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>x(apple</paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should work with the quote transformation', async () => {
			await editor.destroy();
			await createEditor( { plugins: [ ...getDefaultPlugins(), TextTransformation ] } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '"apple" pie' );

			expect( getData() ).toBe( '<paragraph>“Apple” pie</paragraph>' );
		} );

		it( 'should not capitalize a word that a transformation replaces on the typed space', async () => {
			await editor.destroy();
			await createEditor( {
				plugins: [ ...getDefaultPlugins(), TextTransformation ],
				typing: { transformations: { extra: [ { from: 'teh ', to: 'the ' } ] } }
			} );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'teh ' );

			expect( getData() ).toBe( '<paragraph>the </paragraph>' );
		} );

		it( 'should not capitalize a word that replaced the typed word as a whole, for example, by the autocorrection', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'teh' );

			const paragraph = doc.getRoot().getChild( 0 );

			editor.execute( 'insertText', {
				text: 'the',
				selection: model.createSelection( model.createRangeIn( paragraph ) )
			} );
			type( ' ' );

			expect( getData() ).toBe( '<paragraph>the </paragraph>' );
		} );

		it( 'should not capitalize a word after opening punctuation followed by a space', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '« bonjour ' );

			expect( getData() ).toBe( '<paragraph>« bonjour </paragraph>' );
		} );
	} );

	describe( 'line start', () => {
		beforeEach( () => createEditor() );

		it( 'should not capitalize after an inline image', () => {
			_setModelData( model, '<paragraph><imageInline src="/sample.png"></imageInline>[]</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph><imageInline src="/sample.png"></imageInline>apple </paragraph>' );
		} );

		it( 'should not capitalize a letter typed after an inline image that was removed before the word was finished', () => {
			_setModelData( model, '<paragraph><imageInline src="/sample.png"></imageInline>[]</paragraph>' );
			type( 'apple' );

			model.change( writer => {
				writer.remove( doc.getRoot().getChild( 0 ).getChild( 0 ) );
			} );

			type( ' ' );

			expect( getData() ).toBe( '<paragraph>apple </paragraph>' );
		} );

		it( 'should not capitalize when an inline image was inserted before the word', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'apple' );

			model.change( writer => {
				writer.insertElement( 'imageInline', { src: '/sample.png' }, doc.getRoot().getChild( 0 ), 0 );
			} );

			setCaret( 1, 1 );

			expect( getData() ).toBe(
				'<paragraph><imageInline src="/sample.png"></imageInline>apple</paragraph><paragraph>foo</paragraph>'
			);
		} );

		it( 'should not capitalize after a soft break by default', () => {
			_setModelData( model, '<paragraph>Foo[]</paragraph>' );
			editor.execute( 'shiftEnter' );
			type( 'bar ' );

			expect( getData() ).toBe( '<paragraph>Foo<softBreak></softBreak>bar </paragraph>' );
		} );

		it( 'should capitalize after a soft break when the option is on', async () => {
			await editor.destroy();
			await createEditor( { typing: { autoCapitalization: { afterSoftBreak: true } } } );

			_setModelData( model, '<paragraph>Foo[]</paragraph>' );
			editor.execute( 'shiftEnter' );
			type( 'bar ' );

			expect( getData() ).toBe( '<paragraph>Foo<softBreak></softBreak>Bar </paragraph>' );
		} );

		it( 'should capitalize each line after soft breaks when the option is on', async () => {
			await editor.destroy();
			await createEditor( { typing: { autoCapitalization: { afterSoftBreak: true } } } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'foo' );
			editor.execute( 'shiftEnter' );
			type( 'bar' );
			editor.execute( 'shiftEnter' );

			expect( getData() ).toBe( '<paragraph>Foo<softBreak></softBreak>Bar<softBreak></softBreak></paragraph>' );
		} );

		it( 'should not capitalize after an inline image when the soft break option is on', async () => {
			await editor.destroy();
			await createEditor( { typing: { autoCapitalization: { afterSoftBreak: true } } } );

			_setModelData( model, '<paragraph>Foo<softBreak></softBreak><imageInline src="/sample.png"></imageInline>[]</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe(
				'<paragraph>Foo<softBreak></softBreak><imageInline src="/sample.png"></imageInline>apple </paragraph>'
			);
		} );
	} );

	describe( 'blocks', () => {
		beforeEach( () => createEditor() );

		it( 'should capitalize in a heading', () => {
			_setModelData( model, '<heading1>[]</heading1>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<heading1>Apple </heading1>' );
		} );

		it( 'should capitalize in a block quote', () => {
			_setModelData( model, '<blockQuote><paragraph>[]</paragraph></blockQuote>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<blockQuote><paragraph>Apple </paragraph></blockQuote>' );
		} );

		it( 'should capitalize in an image caption', () => {
			_setModelData( model, '<imageBlock src="/sample.png"><caption>[]</caption></imageBlock>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<imageBlock src="/sample.png"><caption>Apple </caption></imageBlock>' );
		} );

		it( 'should capitalize in a new list item created with Enter', () => {
			_setModelData( model, '<paragraph listIndent="0" listItemId="a00" listType="bulleted">Foo[]</paragraph>' );
			editor.execute( 'enter' );
			type( 'apple ' );

			expect( getViewData() ).toBe( '<ul><li>Foo</li><li>Apple&nbsp;</li></ul>' );
		} );

		for ( const command of [ 'numberedList', 'todoList' ] ) {
			it( `should capitalize in a list item created with the "${ command }" command`, async () => {
				await editor.destroy();
				await createEditor( { plugins: [ ...getDefaultPlugins(), TodoList ] } );

				_setModelData( model, '<paragraph>[]</paragraph>' );
				editor.execute( command );
				type( 'apple ' );

				expect( doc.getRoot().getChild( 0 ).getChild( 0 ).data ).toBe( 'Apple ' );
				expect( doc.getRoot().getChild( 0 ).getAttribute( 'listType' ) ).toBe( command == 'todoList' ? 'todo' : 'numbered' );
			} );
		}

		it( 'should capitalize in a nested list item', () => {
			_setModelData( model, '<paragraph listIndent="0" listItemId="a00" listType="bulleted">Foo[]</paragraph>' );
			editor.execute( 'enter' );
			editor.execute( 'indentList' );
			type( 'apple ' );

			expect( getViewData() ).toBe( '<ul><li>Foo<ul><li>Apple&nbsp;</li></ul></li></ul>' );
		} );

		it( 'should capitalize in a list item created with the list command', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			editor.execute( 'bulletedList' );
			type( 'apple ' );

			expect( getViewData() ).toBe( '<ul><li>Apple&nbsp;</li></ul>' );
		} );

		it( 'should capitalize the previous list item on Enter', () => {
			_setModelData( model, '<paragraph listIndent="0" listItemId="a00" listType="numbered">[]</paragraph>' );
			type( 'milk' );
			editor.execute( 'enter' );

			expect( getViewData() ).toBe( '<ol><li>Milk</li><li>&nbsp;</li></ol>' );
		} );

		it( 'should not capitalize in a code block', () => {
			_setModelData( model, '<codeBlock language="plaintext">[]</codeBlock>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<codeBlock language="plaintext">apple </codeBlock>' );
		} );

		it( 'should not capitalize in a GHS <pre> block', () => {
			model.schema.register( 'htmlPre', { inheritAllFrom: '$block' } );
			editor.conversion.elementToElement( { model: 'htmlPre', view: 'pre' } );

			_setModelData( model, '<htmlPre>[]</htmlPre>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<htmlPre>apple </htmlPre>' );
		} );

		it( 'should not capitalize in inline code turned on in an empty block', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			editor.execute( 'code' );
			type( 'm' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph><$text code="true">m</$text></paragraph><paragraph>foo</paragraph>' );
		} );

		it( 'should not capitalize when inline code was applied to the letter before the word was finished', () => {
			_setModelData( model, '<paragraph>[]</paragraph><paragraph>foo</paragraph>' );
			type( 'milk' );

			model.change( writer => {
				writer.setAttribute( 'code', true, writer.createRangeIn( doc.getRoot().getChild( 0 ) ) );
			} );

			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph><$text code="true">milk</$text></paragraph><paragraph>foo</paragraph>' );
		} );

		for ( const attribute of [ 'htmlCode', 'htmlTt', 'htmlVar', 'htmlSamp', 'htmlKbd' ] ) {
			it( `should not capitalize text with the "${ attribute }" attribute`, () => {
				model.schema.extend( '$text', { allowAttributes: attribute } );

				_setModelData( model, '<paragraph>[]</paragraph>' );

				model.change( writer => {
					writer.setSelectionAttribute( attribute, {} );
				} );

				type( 'apple ' );

				expect( doc.getRoot().getChild( 0 ).getChild( 0 ).data ).toBe( 'apple ' );
			} );
		}
	} );

	describe( 'inline root', () => {
		beforeEach( () => createEditor( { root: { modelElement: '$inlineRoot' } } ) );

		it( 'should pass the inline root as the block to the exception callback', async () => {
			const exception = vi.fn( () => false );

			await editor.destroy();
			await createEditor( { root: { modelElement: '$inlineRoot' }, typing: { autoCapitalization: { exceptions: [ exception ] } } } );

			_setModelData( model, '[]' );
			type( 'apple ' );

			expect( exception.mock.calls[ 0 ][ 0 ].block ).toBe( doc.getRoot() );
		} );

		it( 'should capitalize at the start of an inline root', () => {
			_setModelData( model, '[]' );
			type( 'apple ' );

			expect( getData() ).toBe( 'Apple ' );
		} );

		it( 'should capitalize at the start of an inline root on Shift+Enter', () => {
			_setModelData( model, '[]' );
			type( 'milk' );
			editor.execute( 'shiftEnter' );

			expect( getData() ).toBe( 'Milk<softBreak></softBreak>' );
		} );
	} );

	describe( 'table cells', () => {
		const contentTable = cell => `<table tableType="content"><tableRow><tableCell>${ cell }</tableCell></tableRow></table>`;
		const layoutTable = cell => `<table tableType="layout"><tableRow><tableCell>${ cell }</tableCell></tableRow></table>`;

		it( 'should treat a table without the `tableType` attribute as a content table', async () => {
			const table = cell => `<table><tableRow><tableCell>${ cell }</tableCell></tableRow></table>`;

			await createEditor( {
				plugins: [ Typing, Paragraph, Table, AutoCapitalization ],
				typing: { autoCapitalization: { exceptions: [ 'contentTableCells' ] } }
			} );

			_setModelData( model, table( '<paragraph>[]</paragraph>' ) );
			type( 'apple ' );

			expect( getData() ).toBe( table( '<paragraph>apple </paragraph>' ) );
		} );

		it( 'should capitalize in a table cell by default', async () => {
			await createEditor();

			_setModelData( model, contentTable( '<paragraph>[]</paragraph>' ) );
			type( 'apple ' );

			expect( getData() ).toBe( contentTable( '<paragraph>Apple </paragraph>' ) );
		} );

		describe( 'with the `contentTableCells` exception', () => {
			beforeEach( () => createEditor( { typing: { autoCapitalization: { exceptions: [ 'contentTableCells' ] } } } ) );

			it( 'should not capitalize in a content table cell', () => {
				_setModelData( model, contentTable( '<paragraph>[]</paragraph>' ) );
				type( 'apple ' );

				expect( getData() ).toBe( contentTable( '<paragraph>apple </paragraph>' ) );
			} );

			it( 'should capitalize in a layout table cell', () => {
				_setModelData( model, layoutTable( '<paragraph>[]</paragraph>' ) );
				type( 'apple ' );

				expect( getData() ).toBe( layoutTable( '<paragraph>Apple </paragraph>' ) );
			} );

			it( 'should not capitalize in a content table nested in a layout table', () => {
				_setModelData( model, layoutTable( contentTable( '<paragraph>[]</paragraph>' ) ) );
				type( 'apple ' );

				expect( getData() ).toBe( layoutTable( contentTable( '<paragraph>apple </paragraph>' ) ) );
			} );

			it( 'should capitalize in a layout table nested in a content table', () => {
				_setModelData( model, contentTable( layoutTable( '<paragraph>[]</paragraph>' ) ) );
				type( 'apple ' );

				expect( getData() ).toBe( contentTable( layoutTable( '<paragraph>Apple </paragraph>' ) ) );
			} );

			it( 'should capitalize in an image caption in a content table cell', () => {
				_setModelData( model, contentTable( '<imageBlock src="/sample.png"><caption>[]</caption></imageBlock>' ) );
				type( 'apple ' );

				expect( getData() ).toBe( contentTable( '<imageBlock src="/sample.png"><caption>Apple </caption></imageBlock>' ) );
			} );

			it( 'should not capitalize in a limit element that is not an object in a content table cell', () => {
				model.schema.register( 'limitWrapper', { isLimit: true, allowIn: 'tableCell', allowContentOf: '$container' } );
				editor.conversion.elementToElement( { model: 'limitWrapper', view: 'section' } );

				_setModelData( model, contentTable( '<limitWrapper><paragraph>[]</paragraph></limitWrapper>' ) );
				type( 'apple ' );

				expect( getData() ).toBe( contentTable( '<limitWrapper><paragraph>apple </paragraph></limitWrapper>' ) );
			} );

			it( 'should not capitalize in a block quote in a content table cell', () => {
				_setModelData( model, contentTable( '<blockQuote><paragraph>[]</paragraph></blockQuote>' ) );
				type( 'apple ' );

				expect( getData() ).toBe( contentTable( '<blockQuote><paragraph>apple </paragraph></blockQuote>' ) );
			} );

			it( 'should capitalize outside tables', () => {
				_setModelData( model, '<paragraph>[]</paragraph>' );
				type( 'apple ' );

				expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
			} );
		} );

		it( 'should capitalize in a table caption with the `contentTableCells` exception', async () => {
			const table = caption => '<table tableType="content"><tableRow><tableCell><paragraph>foo</paragraph></tableCell></tableRow>' +
				`<caption>${ caption }</caption></table>`;

			await createEditor( {
				plugins: [ ...getDefaultPlugins(), TableCaption ],
				typing: { autoCapitalization: { exceptions: [ 'contentTableCells' ] } }
			} );

			_setModelData( model, table( '[]' ) );
			type( 'apple ' );

			expect( getData() ).toBe( table( 'Apple ' ) );
		} );
	} );

	describe( 'exceptions', () => {
		it( 'should not capitalize a word for which an exception callback returns `true`', async () => {
			await createEditor( {
				typing: { autoCapitalization: { exceptions: [ ( { block } ) => block.name == 'heading1' ] } }
			} );

			_setModelData( model, '<heading1>[]</heading1>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<heading1>apple </heading1>' );
		} );

		it( 'should capitalize a word for which every exception callback returns `false`', async () => {
			await createEditor( {
				typing: { autoCapitalization: { exceptions: [ () => false, () => false ] } }
			} );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
		} );

		it( 'should pass the block, the text node of the letter, and the word to the exception callback', async () => {
			const exception = vi.fn( () => true );

			await createEditor( { typing: { autoCapitalization: { exceptions: [ exception ] } } } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '(' );

			model.change( writer => {
				writer.setSelectionAttribute( 'bold', true );
			} );

			type( 'n' );

			model.change( writer => {
				writer.removeSelectionAttribute( 'bold' );
			} );

			type( 'pm, ' );

			const paragraph = doc.getRoot().getChild( 0 );

			expect( exception ).toHaveBeenCalledTimes( 1 );

			const data = exception.mock.calls[ 0 ][ 0 ];

			expect( Object.keys( data ) ).toEqual( [ 'block', 'textNode', 'word' ] );
			expect( data.block ).toBe( paragraph );
			expect( data.textNode ).toBe( paragraph.getChild( 1 ) );
			expect( data.textNode.getAttribute( 'bold' ) ).toBe( true );
			expect( data.word ).toBe( 'npm,' );
		} );

		it( 'should not call the exception callback for a word that the feature does not capitalize anyway', async () => {
			const exception = vi.fn( () => false );

			await createEditor( { typing: { autoCapitalization: { exceptions: [ exception ] } } } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'iPhone ' );

			expect( exception ).not.toHaveBeenCalled();
		} );

		it( 'should not call the exception callback for a word that a named exception excludes, whatever their order', async () => {
			const exception = vi.fn( () => false );
			const table = cell => `<table tableType="content"><tableRow><tableCell>${ cell }</tableCell></tableRow></table>`;

			await createEditor( { typing: { autoCapitalization: { exceptions: [ exception, 'contentTableCells' ] } } } );

			_setModelData( model, table( '<paragraph>[]</paragraph>' ) );
			type( 'apple ' );

			expect( getData() ).toBe( table( '<paragraph>apple </paragraph>' ) );
			expect( exception ).not.toHaveBeenCalled();
		} );

		it( 'should not call the exception callback for a letter that does not get a capital at a sentence start', async () => {
			const exception = vi.fn( () => false );

			await createEditor( { typing: { autoCapitalization: { exceptions: [ exception ] } } } );

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'ამბავი ' );

			expect( exception ).not.toHaveBeenCalled();
		} );

		it( 'should not call the exception callback in a code block', async () => {
			const exception = vi.fn( () => false );

			await createEditor( { typing: { autoCapitalization: { exceptions: [ exception ] } } } );

			_setModelData( model, '<codeBlock language="plaintext">[]</codeBlock>' );
			type( 'apple ' );

			expect( exception ).not.toHaveBeenCalled();
		} );

		it( 'should check the exceptions against the block of the word and not the block of the caret', async () => {
			await createEditor( {
				typing: { autoCapitalization: { exceptions: [ ( { block } ) => block.name == 'heading1' ] } }
			} );

			_setModelData( model, '<paragraph>[]</paragraph><heading1>foo</heading1>' );
			type( 'milk' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<paragraph>Milk</paragraph><heading1>foo</heading1>' );

			_setModelData( model, '<heading1>[]</heading1><paragraph>foo</paragraph>' );
			type( 'milk' );
			setCaret( 1, 1 );

			expect( getData() ).toBe( '<heading1>milk</heading1><paragraph>foo</paragraph>' );
		} );

		it( 'should combine a named exception with a callback', async () => {
			const table = cell => `<table tableType="content"><tableRow><tableCell>${ cell }</tableCell></tableRow></table>`;

			await createEditor( {
				typing: { autoCapitalization: { exceptions: [ 'contentTableCells', ( { block } ) => block.name == 'heading1' ] } }
			} );

			_setModelData( model, table( '<paragraph>[]</paragraph>' ) );
			type( 'apple ' );

			expect( getData() ).toBe( table( '<paragraph>apple </paragraph>' ) );

			_setModelData( model, '<heading1>[]</heading1>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<heading1>apple </heading1>' );
		} );

		it( 'should log a warning and ignore an unknown exception name', async () => {
			const warnStub = vi.spyOn( console, 'warn' ).mockImplementation( () => {} );

			await createEditor( { typing: { autoCapitalization: { exceptions: [ 'tableCells', 'toString' ] } } } );

			expect( warnStub ).toHaveBeenCalledWith(
				expect.stringMatching( /^auto-capitalization-unknown-exception/ ),
				{ name: 'tableCells' },
				expect.any( String )
			);
			expect( warnStub ).toHaveBeenCalledWith(
				expect.stringMatching( /^auto-capitalization-unknown-exception/ ),
				{ name: 'toString' },
				expect.any( String )
			);

			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'apple ' );

			expect( getData() ).toBe( '<paragraph>Apple </paragraph>' );
		} );
	} );

	describe( 'integration with Autoformat', () => {
		beforeEach( () => createEditor( { plugins: [ ...getDefaultPlugins(), Autoformat, TodoList ] } ) );

		it( 'should capitalize in a list item created with autoformat', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '* apple ' );

			expect( getViewData() ).toBe( '<ul><li>Apple&nbsp;</li></ul>' );
		} );

		it( 'should capitalize in a numbered list item created with autoformat', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '1. apple ' );

			expect( getViewData() ).toBe( '<ol><li>Apple&nbsp;</li></ol>' );
		} );

		it( 'should capitalize in a to-do list item created with autoformat', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '[ ] apple ' );

			expect( getData().replace( / listItemId="[^"]+"/, '' ) )
				.toBe( '<paragraph listIndent="0" listType="todo">Apple </paragraph>' );
		} );

		it( 'should not change the letter of a checked to-do list item created with autoformat', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( '[x] ' );

			expect( getData().replace( / listItemId="[^"]+"/, '' ) )
				.toBe( '<paragraph listIndent="0" listType="todo" todoListChecked="true"></paragraph>' );

			editor.execute( 'undo' );

			expect( getData() ).toBe( '<paragraph>[x] </paragraph>' );
		} );
	} );

	describe( 'integration with AutoLink', () => {
		beforeEach( () => createEditor( { plugins: [ ...getDefaultPlugins(), Link, AutoLink ] } ) );

		it( 'should link a URL typed at the block start and keep it lowercase', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'https://example.com ' );

			expect( getData() ).toBe( '<paragraph><$text linkHref="https://example.com">https://example.com</$text> </paragraph>' );
		} );

		it( 'should link an email typed at the block start and keep it lowercase', () => {
			_setModelData( model, '<paragraph>[]</paragraph>' );
			type( 'john@example.com ' );

			expect( getData() ).toBe( '<paragraph><$text linkHref="mailto:john@example.com">john@example.com</$text> </paragraph>' );
		} );
	} );

	function getDefaultPlugins() {
		return [
			Typing, Paragraph, Enter, ShiftEnter, UndoEditing, Bold, Code, CodeBlock, Heading, List, BlockQuote,
			Table, TableLayout, ImageInline, ImageBlock, ImageCaption, AutoCapitalization
		];
	}

	async function createEditor( config = {} ) {
		editor = await ClassicTestEditor.create( editorElement, {
			plugins: getDefaultPlugins(),
			...config
		} );

		model = editor.model;
		doc = model.document;
		viewDocument = editor.editing.view.document;
	}

	function addMarker( name, startOffset, endOffset ) {
		model.change( writer => {
			const paragraph = doc.getRoot().getChild( 0 );

			const start = writer.createPositionAt( paragraph, startOffset );
			const end = writer.createPositionAt( paragraph, endOffset );

			writer.addMarker( name, {
				range: writer.createRange( start, end ),
				usingOperation: true,
				affectsData: true
			} );
		} );
	}

	function expectMarkerRange( name, startPath, endPath ) {
		const range = model.markers.get( name ).getRange();

		expect( range.start.path ).toEqual( startPath );
		expect( range.end.path ).toEqual( endPath );
	}

	function getData() {
		return _getModelData( model, { withoutSelection: true } );
	}

	function getViewData() {
		return editor.getData().replace( / data-list-item-id="[^"]+"/g, '' );
	}

	function type( text ) {
		for ( const character of text ) {
			editor.execute( 'insertText', { text: character } );
		}
	}

	function setCaret( blockIndex, offset ) {
		model.change( writer => {
			writer.setSelection( doc.getRoot().getChild( blockIndex ), offset );
		} );
	}

	function splitFirstBlockRemotely( offset ) {
		model.enqueueChange( { isLocal: false }, writer => {
			writer.split( writer.createPositionAt( doc.getRoot().getChild( 0 ), offset ) );
		} );
	}

	function insertContent( text ) {
		model.change( writer => {
			model.insertContent( writer.createText( text ) );
		} );
	}

	function pressBackspace() {
		viewDocument.fire( 'delete', new ViewDocumentDomEventData(
			viewDocument,
			{ preventDefault: vi.fn() },
			{ direction: 'backward', unit: 'codePoint', sequence: 1 }
		) );
	}

	// The focus tracker reports a blur asynchronously.
	function waitForFocusTracker() {
		return new Promise( resolve => setTimeout( resolve, 0 ) );
	}

	function fireCompositionEnd() {
		viewDocument.fire( 'compositionend', new ViewDocumentDomEventData( viewDocument, { preventDefault: vi.fn() }, { data: '' } ) );
	}
} );
