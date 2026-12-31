/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, onTestFinished } from 'vitest';
import { isHtmlElement } from '../../src/dom/ishtmlelement.js';
import { createIframe } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

describe( 'isHtmlElement()', () => {
	it( 'should return true for HTML elements of this window', () => {
		expect( isHtmlElement( document.createElement( 'div' ) ) ).toBe( true );
		expect( isHtmlElement( document.createElement( 'textarea' ) ) ).toBe( true );
		expect( isHtmlElement( document.createElement( 'custom-element' ) ) ).toBe( true );
		expect( isHtmlElement( document.body ) ).toBe( true );
	} );

	it( 'should return true for HTML elements of an iframe', async () => {
		const { domDocument, destroy } = await createIframe();

		onTestFinished( destroy );

		const element = domDocument.createElement( 'div' );

		expect( element instanceof HTMLElement ).toBe( false );
		expect( isHtmlElement( element ) ).toBe( true );
	} );

	it( 'should return false for an SVG element', () => {
		expect( isHtmlElement( document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' ) ) ).toBe( false );
	} );

	it( 'should return false for nodes that are not elements', () => {
		expect( isHtmlElement( document ) ).toBe( false );
		expect( isHtmlElement( document.createTextNode( 'foo' ) ) ).toBe( false );
		expect( isHtmlElement( document.createComment( 'foo' ) ) ).toBe( false );
		expect( isHtmlElement( document.createDocumentFragment() ) ).toBe( false );
	} );

	it( 'should return false for values that are not nodes', () => {
		expect( isHtmlElement( null ) ).toBe( false );
		expect( isHtmlElement( undefined ) ).toBe( false );
		expect( isHtmlElement( 42 ) ).toBe( false );
		expect( isHtmlElement( 'div' ) ).toBe( false );
		expect( isHtmlElement( window ) ).toBe( false );
		expect( isHtmlElement( { nodeType: 1 } ) ).toBe( false );
	} );

	it( 'should return false for an attribute or an object in the HTML namespace', () => {
		expect( isHtmlElement( document.createAttributeNS( 'http://www.w3.org/1999/xhtml', 'foo' ) ) ).toBe( false );
		expect( isHtmlElement( { namespaceURI: 'http://www.w3.org/1999/xhtml' } ) ).toBe( false );
	} );
} );
