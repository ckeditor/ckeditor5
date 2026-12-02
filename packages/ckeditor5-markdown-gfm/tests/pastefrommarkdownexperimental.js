/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { global, keyCodes } from '@ckeditor/ckeditor5-utils';
import { _setModelData, _getModelData } from '@ckeditor/ckeditor5-engine';
import { ClipboardPipeline } from '@ckeditor/ckeditor5-clipboard';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { Bold, Italic } from '@ckeditor/ckeditor5-basic-styles';
import { Undo } from '@ckeditor/ckeditor5-undo';
import { PasteFromMarkdownExperimental } from '../src/pastefrommarkdownexperimental.js';

describe( 'PasteFromMarkdownExperimental', () => {
	let editorElement, editor;

	beforeEach( () => {
		editorElement = global.document.createElement( 'div' );
		global.document.body.appendChild( editorElement );

		return ClassicTestEditor
			.create( editorElement, {
				plugins: [ ClipboardPipeline, PasteFromMarkdownExperimental, Paragraph, Bold, Italic, Undo ]
			} )
			.then( newEditor => {
				editor = newEditor;
			} );
	} );

	afterEach( () => {
		editorElement.remove();

		return editor.destroy();
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( PasteFromMarkdownExperimental.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( PasteFromMarkdownExperimental.isPremiumPlugin ).toBe( false );
	} );

	describe( 'text/plain', () => {
		it( 'should convert to HTML the pasted markdown content', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pasteText( editor, 'foo **bar** [baz](https://ckeditor.com).' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz.[]</paragraph>' );
		} );

		it( 'should paste as plain text when pasting with Ctrl+Shift+V', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'foo **bar** [baz](https://ckeditor.com).' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo **bar** [baz](https://ckeditor.com).[]</paragraph>' );
		} );

		it( 'should paste as plain text when pasting with Cmd+Shift+V', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, metaKey: true, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo **bar** baz[]</paragraph>' );
		} );

		it( 'should paste as plain text when pasting with Cmd+Option+Shift+V', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, metaKey: true, altKey: true, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo **bar** baz[]</paragraph>' );
		} );

		it( 'should paste as plain text when another feature stops the keydown of Ctrl+Shift+V', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );

			editor.editing.view.document.on( 'keydown', evt => evt.stop(), { priority: 'high' } );

			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo **bar** baz[]</paragraph>' );
		} );

		it( 'should paste as plain text when another feature handles the paste event of Ctrl+Shift+V by itself', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );

			editor.editing.view.document.once( 'paste', evt => {
				fireClipboardInput( editor, 'foo **bar** baz', 'paste' );
				evt.stop();
			}, { priority: 'high' } );

			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo **bar** baz[]</paragraph>' );
		} );

		it( 'should convert markdown when pasting with Ctrl+V', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when the Shift key alone is pressed before paste', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.shift, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when pasting with Shift+Insert', () => {
			const INSERT_KEY_CODE = 45;

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: INSERT_KEY_CODE, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when the last key pressed before paste was an unrelated key with Shift', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.a, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when the last key pressed before paste was Shift+V', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when the last key pressed before paste was another key with Ctrl+Shift', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.a, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when another key is pressed after Ctrl+Shift+V and before paste', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pressKey( editor, { keyCode: keyCodes.a } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when a key of Ctrl+Shift+V was released without a paste', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			releaseKey( editor, { keyCode: keyCodes.shift, ctrlKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when another feature stops the keyup of a key of Ctrl+Shift+V released without a paste', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );

			editor.editing.view.document.on( 'keyup', evt => evt.stop(), { priority: 'high' } );

			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			releaseKey( editor, { keyCode: keyCodes.shift, ctrlKey: true } );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should not keep the plain-text mode after the paste is done', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'x' );
			pasteText( editor, 'foo **bar** baz' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>xfoo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should not keep the plain-text mode for a clipboard input fired after the plain-text paste', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'x' );
			fireClipboardInput( editor, 'foo **bar** baz', 'paste' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>xfoo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should not keep the plain-text mode after another feature stopped the plain-text paste', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );

			editor.plugins.get( ClipboardPipeline ).once( 'inputTransformation', evt => evt.stop(), { priority: 'high' } );

			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'x' );
			fireClipboardInput( editor, 'foo **bar** baz', 'paste' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should not keep the plain-text mode after another feature stopped the paste event of the plain-text paste', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );

			editor.editing.view.document.once( 'paste', evt => evt.stop(), { priority: 'high' } );

			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'x' );
			releaseKey( editor, { keyCode: keyCodes.shift, ctrlKey: true } );
			fireClipboardInput( editor, 'foo **bar** baz', 'drop' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should not keep the plain-text mode after the plain-text paste in the read-only mode', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );

			editor.enableReadOnlyMode( 'test' );
			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'x' );
			editor.disableReadOnlyMode( 'test' );

			fireClipboardInput( editor, 'foo **bar** baz', 'paste' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );

		it( 'should convert markdown when dropping content after a plain-text paste that did not reach the conversion', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );

			editor.enableReadOnlyMode( 'test' );
			pressKey( editor, { keyCode: keyCodes.v, ctrlKey: true, shiftKey: true } );
			pasteText( editor, 'x' );
			editor.disableReadOnlyMode( 'test' );

			fireClipboardInput( editor, 'foo **bar** baz', 'drop' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz[]</paragraph>' );
		} );
	} );
	describe( 'text/html', () => {
		it( 'should paste one level nested HTML as markdown if type is text/html', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pasteHtml( editor, '<span>foo **bar** [baz](https://ckeditor.com).</span>' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz.[]</paragraph>' );
		} );

		it( 'should not paste two level nested HTML as markdown if type is text/html', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pasteHtml( editor, '<span><span>foo **bar** [baz](https://ckeditor.com).</span></span>' );

			expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo **bar** [baz](https://ckeditor.com).[]</paragraph>' );
		} );

		it( 'should paste single level HTML list as markdown if type is text/html', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pasteHtml(
				editor,
				'<span>foo **bar** [baz](https://ckeditor.com).</span><span>foo **bar** [baz](https://ckeditor.com).</span>'
			);

			expect( _getModelData( editor.model ) ).toEqual(
				'<paragraph>foo <$text bold="true">bar</$text> baz.foo <$text bold="true">bar</$text> baz.[]</paragraph>'
			);
		} );

		it( 'should remove "br" tags in a HTML list', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pasteHtml( editor, '<span>foo **bar**</span><br><span>foo **bar**</span>' );

			expect( _getModelData( editor.model ) ).toEqual(
				'<paragraph>foo <$text bold="true">bar</$text>foo <$text bold="true">bar[]</$text></paragraph>'
			);
		} );

		it( 'should not parse as markdown if first level formatting tags detected', () => {
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			pasteHtml( editor, '<b>foo **bar**</b><br><span>foo **bar**</span>' );

			expect( _getModelData( editor.model ) ).toEqual(
				'<paragraph><$text bold="true">foo **bar**</$text>foo **bar**[]</paragraph>'
			);
		} );

		// TODO add Chrome, Firefox, Safari, Edge clipboard examples.
		describe( 'Mac', () => {
			it( 'should parse correctly Mac type clipboard', () => {
				_setModelData( editor.model, '<paragraph>[]</paragraph>' );
				pasteHtml( editor, '<meta charset="utf8"><span>foo **bar** [baz](https://ckeditor.com).</span>' );

				expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz.[]</paragraph>' );
			} );
		} );

		describe( 'Windows', () => {
			it( 'should parse correctly Windows type clipboard', () => {
				_setModelData( editor.model, '<paragraph>[]</paragraph>' );
				pasteHtml( editor,
					'<html>' +
						'<body>' +
							'<!--StartFragment-->' +
								'<code class="notranslate">' +
									'foo **bar** [baz](https://ckeditor.com).' +
								'</code>' +
							'<!--EndFragment-->' +
						'</body>' +
					'</html>'
				);

				expect( _getModelData( editor.model ).trim() ).toEqual(
					'<paragraph>foo <$text bold="true">bar</$text> baz.[]</paragraph>'
				);
			} );
		} );

		describe( 'Linux', () => {
			it( 'should parse correctly Linux type clipboard', () => {
				_setModelData( editor.model, '<paragraph>[]</paragraph>' );
				pasteHtml( editor, '<span class="notranslate">foo **bar** [baz](https://ckeditor.com).</span>' );

				expect( _getModelData( editor.model ) ).toEqual( '<paragraph>foo <$text bold="true">bar</$text> baz.[]</paragraph>' );
			} );
		} );
	} );

	function pressKey( editor, { keyCode, shiftKey = false, ctrlKey = false, metaKey = false, altKey = false } ) {
		editor.editing.view.document.fire( 'keydown', {
			keyCode,
			shiftKey,
			ctrlKey,
			metaKey,
			altKey,
			preventDefault: () => {},
			domTarget: global.document.body
		} );
	}

	function pasteHtml( editor, html ) {
		editor.editing.view.document.fire( 'paste', {
			dataTransfer: createDataTransfer( { 'text/html': html } ),
			stopPropagation() {},
			preventDefault() {}
		} );
	}

	function pasteText( editor, text ) {
		editor.editing.view.document.fire( 'paste', {
			dataTransfer: createDataTransfer( { 'text/plain': text } ),
			stopPropagation() {},
			preventDefault() {}
		} );
	}

	function releaseKey( editor, { keyCode, shiftKey = false, ctrlKey = false, metaKey = false, altKey = false } ) {
		editor.editing.view.document.fire( 'keyup', {
			keyCode,
			shiftKey,
			ctrlKey,
			metaKey,
			altKey,
			preventDefault: () => {},
			domTarget: global.document.body
		} );
	}

	function fireClipboardInput( editor, text, method ) {
		editor.editing.view.document.fire( 'clipboardInput', {
			dataTransfer: createDataTransfer( { 'text/plain': text } ),
			content: text,
			method
		} );
	}

	function createDataTransfer( data ) {
		return {
			getData( type ) {
				return data[ type ];
			}
		};
	}
} );
