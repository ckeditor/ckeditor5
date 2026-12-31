/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getWindow } from '../../src/dom/getwindow.js';
import { createIframe } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

describe( 'getWindow()', () => {
	describe( 'in the main window', () => {
		it( 'should return the window of an element', () => {
			expect( getWindow( document.createElement( 'div' ) ) ).toBe( window );
		} );

		it( 'should return the window of a document', () => {
			expect( getWindow( document ) ).toBe( window );
		} );

		it( 'should return the window of a range', () => {
			const range = document.createRange();

			range.selectNodeContents( document.body );

			expect( getWindow( range ) ).toBe( window );
		} );

		it( 'should return the global window for a node of a document with no window', () => {
			const domDocument = document.implementation.createHTMLDocument( 'test' );

			expect( domDocument.defaultView ).toBe( null );
			expect( getWindow( domDocument ) ).toBe( window );
			expect( getWindow( domDocument.body ) ).toBe( window );
		} );
	} );

	describe( 'in an iframe', () => {
		let iframeData;

		beforeEach( async () => {
			iframeData = await createIframe();
		} );

		afterEach( () => {
			iframeData.destroy();
		} );

		it( 'should return the iframe window for an element of the iframe document', () => {
			expect( getWindow( iframeData.domDocument.createElement( 'div' ) ) ).toBe( iframeData.domWindow );
		} );

		it( 'should return the iframe window for a text node of the iframe document', () => {
			expect( getWindow( iframeData.domDocument.createTextNode( 'foo' ) ) ).toBe( iframeData.domWindow );
		} );

		it( 'should return the iframe window for the iframe document', () => {
			expect( getWindow( iframeData.domDocument ) ).toBe( iframeData.domWindow );
		} );

		it( 'should return the iframe window for a range in the iframe document', () => {
			const range = iframeData.domDocument.createRange();

			range.selectNodeContents( iframeData.domDocument.body );

			expect( getWindow( range ) ).toBe( iframeData.domWindow );
		} );

		it( 'should return the global window for an element of an iframe that was removed', () => {
			const element = iframeData.domDocument.createElement( 'div' );

			iframeData.iframe.remove();

			expect( element.ownerDocument.defaultView ).toBe( null );
			expect( getWindow( element ) ).toBe( window );
		} );

		it( 'should return the iframe window for an element created in this window and moved to the iframe document', () => {
			const element = document.createElement( 'div' );

			iframeData.domDocument.body.appendChild( element );

			expect( getWindow( element ) ).toBe( iframeData.domWindow );
		} );
	} );
} );
