/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, afterEach, vi, onTestFinished } from 'vitest';

import { createIframe, createIframeEditor } from '../../tests/_utils/iframe.js';
import { ClassicTestEditor } from '../../tests/_utils/classictesteditor.js';

describe( 'iframe test utils', () => {
	let styleElement;

	afterEach( () => {
		styleElement?.remove();
		styleElement = null;
	} );

	describe( 'createIframe()', () => {
		it( 'should create an iframe connected to the document with a document in the standards mode', async () => {
			const { iframe, domWindow, domDocument, destroy } = await createIframe();

			onTestFinished( destroy );

			expect( iframe.isConnected ).toBe( true );
			expect( domWindow ).toBe( iframe.contentWindow );
			expect( domDocument ).toBe( iframe.contentDocument );
			expect( domDocument.compatMode ).toBe( 'CSS1Compat' );
		} );

		it( 'should copy the stylesheets of the main document to the iframe document', async () => {
			styleElement = document.createElement( 'style' );
			styleElement.textContent = '.iframe-utils-test { width: 123px; }';
			document.head.appendChild( styleElement );

			const { domWindow, domDocument, destroy } = await createIframe();

			onTestFinished( destroy );

			const element = domDocument.createElement( 'div' );

			element.className = 'iframe-utils-test';
			domDocument.body.appendChild( element );

			expect( domWindow.getComputedStyle( element ).width ).toBe( '123px' );
		} );

		it( 'should remove the iframe on destroy()', async () => {
			const { iframe, destroy } = await createIframe();

			destroy();

			expect( iframe.isConnected ).toBe( false );
		} );
	} );

	describe( 'createIframeEditor()', () => {
		it( 'should create the editor on an element of the iframe document', async () => {
			const { editor, element, domDocument, destroy } = await createIframeEditor(
				element => ClassicTestEditor.create( element, { foo: 'bar' } )
			);

			onTestFinished( destroy );

			expect( editor ).toBeInstanceOf( ClassicTestEditor );
			expect( editor.sourceElement ).toBe( element );
			expect( element.ownerDocument ).toBe( domDocument );
			expect( editor.config.get( 'foo' ) ).toBe( 'bar' );
		} );

		it( 'should destroy the editor and remove the iframe on destroy()', async () => {
			const { editor, iframe, destroy } = await createIframeEditor( element => ClassicTestEditor.create( element ) );

			await destroy();

			expect( editor.state ).toBe( 'destroyed' );
			expect( iframe.isConnected ).toBe( false );
		} );

		it( 'should remove the iframe and rethrow when the editor cannot be created', async () => {
			const error = new Error( 'Creation failed.' );
			const iframeCountBefore = document.querySelectorAll( 'iframe' ).length;

			await expect( createIframeEditor( () => Promise.reject( error ) ) ).rejects.toBe( error );
			expect( document.querySelectorAll( 'iframe' ).length ).toBe( iframeCountBefore );
		} );

		it( 'should remove the iframe on destroy() even when the editor cannot be destroyed', async () => {
			const error = new Error( 'Destruction failed.' );
			const { editor, iframe, destroy } = await createIframeEditor( element => ClassicTestEditor.create( element ) );
			const originalDestroy = editor.destroy.bind( editor );

			vi.spyOn( editor, 'destroy' ).mockRejectedValueOnce( error );

			await expect( destroy() ).rejects.toBe( error );
			expect( iframe.isConnected ).toBe( false );

			await originalDestroy();
		} );
	} );
} );
