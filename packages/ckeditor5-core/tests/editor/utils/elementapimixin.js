/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach, onTestFinished } from 'vitest';
import { ElementApiMixin } from '../../../src/editor/utils/elementapimixin.js';
import { Editor } from '../../../src/editor/editor.js';
import { expectToThrowCKEditorError } from '@ckeditor/ckeditor5-utils/tests/_utils/utils.js';
import { createIframe } from '../../_utils/iframe.js';

describe( 'ElementApiMixin', () => {
	let editor;

	beforeEach( () => {
		class CustomEditor extends ElementApiMixin( Editor ) {
		}

		editor = new CustomEditor();
		editor.model.document.createRoot();
		editor.model.schema.extend( '$text', { allowIn: '$root' } );
		editor.fire( 'ready' ); // (https://github.com/ckeditor/ckeditor5/issues/6139)
	} );

	afterEach( async () => {
		await editor.destroy();
	} );

	describe( 'updateSourceElement()', () => {
		it( 'should be added to editor interface', () => {
			expect( editor ).toHaveProperty( 'updateSourceElement' );
			expect( typeof editor.updateSourceElement ).toBe( 'function' );
		} );

		it( 'don\'t set the data to editor element', () => {
			const editorElement = document.createElement( 'div' );

			const dataGetSpy = vi.spyOn( editor.data, 'get' );

			editor.data.set( 'foo bar' );

			editor.sourceElement = editorElement;

			editor.updateSourceElement();

			expect( editorElement.innerHTML ).toBe( '' );

			expect( dataGetSpy ).not.toHaveBeenCalled();
		} );

		it( 'sets data to editor element without passing it as an argument (div)', () => {
			const editorElement = document.createElement( 'div' );

			const dataGetSpy = vi.spyOn( editor.data, 'get' );

			// Adding `updateSourceElementOnDestroy` config to the editor allows setting the data
			// back to the source element.
			editor.config.set( 'updateSourceElementOnDestroy', true );
			editor.data.set( 'foo bar' );

			editor.sourceElement = editorElement;

			editor.updateSourceElement();

			expect( editorElement.innerHTML ).toBe( 'foo bar' );

			expect( dataGetSpy ).toHaveBeenCalledOnce();
		} );

		it( 'sets data to editor element with passing it as an argument (div)', () => {
			const editorElement = document.createElement( 'div' );

			const dataGetSpy = vi.spyOn( editor.data, 'get' );

			// Adding `updateSourceElementOnDestroy` config to the editor allows setting the data
			// back to the source element.
			editor.config.set( 'updateSourceElementOnDestroy', true );
			editor.data.set( '' );

			editor.sourceElement = editorElement;

			expect( editorElement.innerHTML ).toBe( '' );

			editor.updateSourceElement( 'foo bar' );

			expect( editorElement.innerHTML ).toBe( 'foo bar' );

			expect( dataGetSpy ).not.toHaveBeenCalled();
		} );

		it( 'sets data to editor element with passing it as an argument using empty string (div)', () => {
			const editorElement = document.createElement( 'div' );

			const dataGetSpy = vi.spyOn( editor.data, 'get' );

			// Adding `updateSourceElementOnDestroy` config to the editor allows setting the data
			// back to the source element.
			editor.config.set( 'updateSourceElementOnDestroy', true );
			editor.data.set( 'foo bar' );

			editorElement.innerHTML = 'foo bar';

			editor.sourceElement = editorElement;

			expect( editorElement.innerHTML ).toBe( 'foo bar' );

			editor.updateSourceElement( '' );

			expect( editorElement.innerHTML ).toBe( '' );

			expect( dataGetSpy ).not.toHaveBeenCalled();
		} );

		it( 'sets data to editor element (textarea)', () => {
			const editorElement = document.createElement( 'textarea' );

			const dataGetSpy = vi.spyOn( editor.data, 'get' );

			editor.data.set( 'foo bar' );

			editor.sourceElement = editorElement;

			editor.updateSourceElement();

			expect( editorElement.innerHTML ).toBe( 'foo bar' );

			expect( dataGetSpy ).toHaveBeenCalledOnce();
		} );

		it( 'sets data passed as a function `updateSourceElement` argument to editor element (textarea)', () => {
			const editorElement = document.createElement( 'textarea' );

			const dataGetSpy = vi.spyOn( editor.data, 'get' );

			editor.data.set( '' );

			editor.sourceElement = editorElement;

			expect( editorElement.innerHTML ).toBe( '' );

			editor.updateSourceElement( 'foo bar' );

			expect( editorElement.innerHTML ).toBe( 'foo bar' );

			expect( dataGetSpy ).not.toHaveBeenCalled();
		} );

		it( 'sets data to editor element (textarea of an iframe)', async () => {
			const { domDocument, destroy } = await createIframe();

			onTestFinished( destroy );

			const editorElement = domDocument.createElement( 'textarea' );

			editor.data.set( 'foo bar' );
			editor.sourceElement = editorElement;
			editor.updateSourceElement();

			expect( editorElement.value ).toBe( 'foo bar' );
		} );

		it( 'throws an error if "sourceElement" has not been set', () => {
			expectToThrowCKEditorError(
				() => editor.updateSourceElement(),
				/editor-missing-sourceelement/,
				editor
			);
		} );
	} );
} );
