/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Essentials } from '@ckeditor/ckeditor5-essentials';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';

import { Fullscreen } from '../../src/fullscreen.js';

// These tests check the computed styles against the real theme style sheets, which the test runner loads into the document.
describe( 'fullscreen theme', () => {
	let editor, domElement, container, integratorStyles;

	beforeEach( () => {
		domElement = document.createElement( 'div' );
		container = document.createElement( 'div' );
		integratorStyles = document.createElement( 'style' );

		// A fixed value, so the tests do not depend on the default radius of the theme.
		container.style.setProperty( '--ck-border-radius', '10px' );
		document.body.append( domElement, container );
	} );

	afterEach( async () => {
		await editor?.destroy();
		editor = null;

		domElement.remove();
		container.remove();
		integratorStyles.remove();
	} );

	describe( 'corners in a custom container', () => {
		it( 'should round only the top corners when the menu bar is shown', async () => {
			await enterFullscreen( { menuBar: true, container } );

			expect( getRadius( '.ck-fullscreen__main-wrapper' ) ).toBe( '10px 10px 0px 0px' );
			expect( getRadius( '.ck-fullscreen__top-wrapper' ) ).toBe( '10px 10px 0px 0px' );
			expect( getRadius( '.ck-fullscreen__menu-bar > .ck-menu-bar' ) ).toBe( '9px 9px 0px 0px' );
			expect( getRadius( '.ck-fullscreen__toolbar > .ck-toolbar' ) ).toBe( '0px' );
		} );

		it( 'should round only the top corners when the menu bar is not shown', async () => {
			await enterFullscreen( { menuBar: false, container } );

			expect( getRadius( '.ck-fullscreen__main-wrapper' ) ).toBe( '10px 10px 0px 0px' );
			expect( getRadius( '.ck-fullscreen__top-wrapper' ) ).toBe( '10px 10px 0px 0px' );
			expect( getRadius( '.ck-fullscreen__toolbar > .ck-toolbar' ) ).toBe( '9px 9px 0px 0px' );
		} );

		it( 'should use the radius of the theme when the legacy `--ck-border-radius` is not set', async () => {
			container.style.removeProperty( '--ck-border-radius' );
			container.style.setProperty( '--ck-radius-base', '12px' );

			await enterFullscreen( { menuBar: true, container } );

			expect( getRadius( '.ck-fullscreen__main-wrapper' ) ).toBe( '12px 12px 0px 0px' );
			expect( getRadius( '.ck-fullscreen__top-wrapper' ) ).toBe( '12px 12px 0px 0px' );
			expect( getRadius( '.ck-fullscreen__menu-bar > .ck-menu-bar' ) ).toBe( '11px 11px 0px 0px' );
		} );

		it( 'should draw a single top border when the menu bar is not shown', async () => {
			await enterFullscreen( { menuBar: false, container } );

			expect( getStyle( '.ck-fullscreen__top-wrapper' ).borderTopWidth ).toBe( '1px' );
			expect( getStyle( '.ck-fullscreen__toolbar > .ck-toolbar' ).borderTopWidth ).toBe( '0px' );
		} );

		it( 'should let simple selectors loaded before the theme change the radius of the wrappers and the menu bar', async () => {
			integratorStyles.textContent = `
				.ck-fullscreen__main-wrapper { border-radius: 20px; }
				.ck-fullscreen__top-wrapper { border-radius: 20px; }
				.ck-menu-bar { border-radius: 15px; }
			`;
			document.head.prepend( integratorStyles );

			await enterFullscreen( { menuBar: true, container } );

			expect( getRadius( '.ck-fullscreen__main-wrapper' ) ).toBe( '20px' );
			expect( getRadius( '.ck-fullscreen__top-wrapper' ) ).toBe( '20px' );
			expect( getRadius( '.ck-fullscreen__menu-bar > .ck-menu-bar' ) ).toBe( '15px' );
		} );

		it( 'should let the documented selector prefix, loaded after the theme, change the top wrapper and the toolbar', async () => {
			integratorStyles.textContent = `
				.ck.ck-fullscreen__main-wrapper .ck-fullscreen__top-wrapper { border-radius: 20px; }
				.ck.ck-fullscreen__main-wrapper .ck-toolbar { border-radius: 15px; }
			`;
			document.body.append( integratorStyles );

			await enterFullscreen( { menuBar: false, container } );

			expect( getRadius( '.ck-fullscreen__top-wrapper' ) ).toBe( '20px' );
			expect( getRadius( '.ck-fullscreen__toolbar > .ck-toolbar' ) ).toBe( '15px' );
		} );
	} );

	describe( 'corners when the viewport is covered', () => {
		it( 'should be square when the menu bar is shown', async () => {
			await enterFullscreen( { menuBar: true } );

			expect( getRadius( '.ck-fullscreen__main-wrapper' ) ).toBe( '0px' );
			expect( getRadius( '.ck-fullscreen__top-wrapper' ) ).toBe( '0px' );
			expect( getRadius( '.ck-fullscreen__menu-bar > .ck-menu-bar' ) ).toBe( '0px' );
			expect( getRadius( '.ck-fullscreen__toolbar > .ck-toolbar' ) ).toBe( '0px' );
		} );

		it( 'should be square and keep the top border of the toolbar when the menu bar is not shown', async () => {
			await enterFullscreen( { menuBar: false } );

			expect( getRadius( '.ck-fullscreen__main-wrapper' ) ).toBe( '0px' );
			expect( getRadius( '.ck-fullscreen__top-wrapper' ) ).toBe( '0px' );
			expect( getRadius( '.ck-fullscreen__toolbar > .ck-toolbar' ) ).toBe( '0px' );
			expect( getStyle( '.ck-fullscreen__toolbar > .ck-toolbar' ).borderTopWidth ).toBe( '1px' );
		} );
	} );

	async function enterFullscreen( { menuBar, container } ) {
		editor = await ClassicEditor.create( domElement, {
			plugins: [ Essentials, Paragraph, Fullscreen ],
			toolbar: [ 'fullscreen' ],
			fullscreen: {
				menuBar: { isVisible: menuBar },
				...( container && { container } )
			}
		} );

		editor.execute( 'toggleFullscreen' );
	}

	function getStyle( selector ) {
		return window.getComputedStyle( document.querySelector( selector ) );
	}

	function getRadius( selector ) {
		return getStyle( selector ).borderRadius;
	}
} );
