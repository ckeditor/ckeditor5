/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, onTestFinished } from 'vitest';
import { isDomEventTarget } from '../../src/dom/isdomeventtarget.js';
import { createIframe } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

describe( 'isDomEventTarget()', () => {
	it( 'should return true for DOM event targets of this window', () => {
		expect( isDomEventTarget( window ) ).toBe( true );
		expect( isDomEventTarget( document ) ).toBe( true );
		expect( isDomEventTarget( document.createElement( 'div' ) ) ).toBe( true );
		expect( isDomEventTarget( new EventTarget() ) ).toBe( true );
	} );

	it( 'should return true for DOM event targets of an iframe', async () => {
		const { domWindow, domDocument, destroy } = await createIframe();

		onTestFinished( destroy );

		expect( isDomEventTarget( domWindow ) ).toBe( true );
		expect( isDomEventTarget( domDocument ) ).toBe( true );
		expect( isDomEventTarget( domDocument.createElement( 'div' ) ) ).toBe( true );
		expect( isDomEventTarget( new domWindow.EventTarget() ) ).toBe( true );
	} );

	it( 'should return false for values that are not objects', () => {
		expect( isDomEventTarget( null ) ).toBe( false );
		expect( isDomEventTarget( undefined ) ).toBe( false );
		expect( isDomEventTarget( 42 ) ).toBe( false );
		expect( isDomEventTarget( 'foo' ) ).toBe( false );
	} );

	it( 'should return false for a DOM event', () => {
		expect( isDomEventTarget( new Event( 'click' ) ) ).toBe( false );
	} );

	for ( const methods of [
		[ 'removeEventListener', 'dispatchEvent' ],
		[ 'addEventListener', 'dispatchEvent' ],
		[ 'addEventListener', 'removeEventListener' ]
	] ) {
		it( `should return false for an object with only the ${ methods.join( '() and ' ) }() methods`, () => {
			const obj = Object.fromEntries( methods.map( method => [ method, () => {} ] ) );

			expect( isDomEventTarget( obj ) ).toBe( false );
		} );
	}
} );
