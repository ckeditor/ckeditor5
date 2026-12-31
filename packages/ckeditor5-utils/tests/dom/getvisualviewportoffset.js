/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, onTestFinished } from 'vitest';

import { getVisualViewportOffset } from '../../src/dom/getvisualviewportoffset.js';
import { env } from '../../src/env.js';
import { createIframe } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

describe( 'getVisualViewportOffset()', () => {
	it( 'should return 0 offsets if there is no window.visualViewport', () => {
		vi.spyOn( window, 'visualViewport', 'get' ).mockReturnValue( null );

		expect( getVisualViewportOffset() ).toEqual( { left: 0, top: 0 } );
	} );

	it( 'should return 0 offsets on non Safari', () => {
		vi.spyOn( env, 'isiOS', 'get' ).mockReturnValue( false );
		vi.spyOn( env, 'isSafari', 'get' ).mockReturnValue( false );
		vi.spyOn( window.visualViewport, 'offsetLeft', 'get' ).mockReturnValue( 14 );
		vi.spyOn( window.visualViewport, 'offsetTop', 'get' ).mockReturnValue( 234 );

		expect( getVisualViewportOffset() ).toEqual( { left: 0, top: 0 } );
	} );

	it( 'should return offsets on iOS', () => {
		vi.spyOn( env, 'isiOS', 'get' ).mockReturnValue( true );
		vi.spyOn( window.visualViewport, 'offsetLeft', 'get' ).mockReturnValue( 14 );
		vi.spyOn( window.visualViewport, 'offsetTop', 'get' ).mockReturnValue( 234 );

		expect( getVisualViewportOffset() ).toEqual( { left: 14, top: 234 } );
	} );

	it( 'should return offsets in Safari', () => {
		vi.spyOn( env, 'isSafari', 'get' ).mockReturnValue( true );
		vi.spyOn( window.visualViewport, 'offsetLeft', 'get' ).mockReturnValue( 14 );
		vi.spyOn( window.visualViewport, 'offsetTop', 'get' ).mockReturnValue( 234 );

		expect( getVisualViewportOffset() ).toEqual( { left: 14, top: 234 } );
	} );

	it( 'should return round offsets', () => {
		vi.spyOn( env, 'isiOS', 'get' ).mockReturnValue( true );
		vi.spyOn( window.visualViewport, 'offsetLeft', 'get' ).mockReturnValue( 14.3 );
		vi.spyOn( window.visualViewport, 'offsetTop', 'get' ).mockReturnValue( 233.7 );

		expect( getVisualViewportOffset() ).toEqual( { left: 14, top: 234 } );
	} );

	it( 'should not return negative offset left', () => {
		vi.spyOn( env, 'isiOS', 'get' ).mockReturnValue( true );
		vi.spyOn( window.visualViewport, 'offsetLeft', 'get' ).mockReturnValue( -14 );
		vi.spyOn( window.visualViewport, 'offsetTop', 'get' ).mockReturnValue( 234 );

		expect( getVisualViewportOffset() ).toEqual( { left: 0, top: 234 } );
	} );

	it( 'should not return negative offset top', () => {
		vi.spyOn( env, 'isiOS', 'get' ).mockReturnValue( true );
		vi.spyOn( window.visualViewport, 'offsetLeft', 'get' ).mockReturnValue( 14 );
		vi.spyOn( window.visualViewport, 'offsetTop', 'get' ).mockReturnValue( -234 );

		expect( getVisualViewportOffset() ).toEqual( { left: 14, top: 0 } );
	} );

	it( 'should return the offsets of the visual viewport of the given window', async () => {
		const { domWindow, destroy } = await createIframe();

		onTestFinished( destroy );

		vi.spyOn( env, 'isiOS', 'get' ).mockReturnValue( true );
		vi.spyOn( window.visualViewport, 'offsetLeft', 'get' ).mockReturnValue( 14 );
		vi.spyOn( window.visualViewport, 'offsetTop', 'get' ).mockReturnValue( 234 );
		vi.spyOn( domWindow.visualViewport, 'offsetLeft', 'get' ).mockReturnValue( 5 );
		vi.spyOn( domWindow.visualViewport, 'offsetTop', 'get' ).mockReturnValue( 7 );

		expect( getVisualViewportOffset( domWindow ) ).toEqual( { left: 5, top: 7 } );
	} );
} );
