/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect } from 'vitest';
import {
	HtmlDataProcessor,
	StylesProcessor,
	ViewDocument,
	ViewUpcastWriter,
	addBackgroundStylesRules,
	addBorderStylesRules
} from '@ckeditor/ckeditor5-engine';
import { replaceWindowTextColor } from '../../src/filters/replacewindowtextcolor.js';

describe( 'PasteFromOffice - filters', () => {
	describe( 'replaceWindowTextColor()', () => {
		describe( 'with border and background style rules', () => {
			const stylesProcessor = new StylesProcessor();

			addBorderStylesRules( stylesProcessor );
			addBackgroundStylesRules( stylesProcessor );

			it( 'should replace the color in the `border` shorthand', () => {
				expect( filter( '<p style="border:solid windowtext 1.0pt">a</p>', stylesProcessor ) )
					.toBe( '<p style="border:1.0pt solid black;">a</p>' );
			} );

			it( 'should replace the color of a single border side and keep the other sides', () => {
				expect( filter( '<p style="border-bottom:2px solid windowtext;border-top:1px solid red">a</p>', stylesProcessor ) )
					.toBe( '<p style="border-bottom:2px solid black;border-top:1px solid red;">a</p>' );
			} );

			it( 'should replace every occurrence in `border-color`', () => {
				expect( filter( '<p style="border-color:currentcolor windowtext windowtext">a</p>', stylesProcessor ) ).toBe(
					'<p style="border-bottom-color:black;border-left-color:black;' +
					'border-right-color:black;border-top-color:currentcolor;">a</p>'
				);
			} );

			it( 'should replace the background color', () => {
				expect( filter( '<p style="background:windowtext">a</p>', stylesProcessor ) )
					.toBe( '<p style="background:black;">a</p>' );
			} );
		} );

		it( 'should replace the color in the `border` shorthand without style rules', () => {
			expect( filter( '<p style="border:solid windowtext 1.0pt">a</p>' ) ).toBe( '<p style="border:solid black 1.0pt;">a</p>' );
		} );

		it( 'should replace every occurrence in a single value without style rules', () => {
			expect( filter( '<p style="border-color:windowtext red windowtext">a</p>' ) )
				.toBe( '<p style="border-color:black red black;">a</p>' );
		} );

		it( 'should replace the text color in nested elements', () => {
			expect( filter( '<p>a<span style="color:windowtext">b</span></p>' ) )
				.toBe( '<p>a<span style="color:black;">b</span></p>' );
		} );

		it( 'should ignore the letter case', () => {
			expect( filter( '<p style="color:WindowText">a</p>' ) ).toBe( '<p style="color:black;">a</p>' );
		} );

		it( 'should not change other colors', () => {
			expect( filter( '<p style="border-color:red;color:window">a</p>' ) )
				.toBe( '<p style="border-color:red;color:window;">a</p>' );
		} );

		it( 'should not change longer names that contain `windowtext`', () => {
			const html = '<p style="background-image:url(windowtext-image.png);color:var(--windowtext);">a</p>';

			expect( filter( html ) ).toBe( html );
		} );

		it( 'should not change the text content', () => {
			expect( filter( '<p>windowtext</p>' ) ).toBe( '<p>windowtext</p>' );
		} );
	} );

	function filter( html, stylesProcessor = new StylesProcessor() ) {
		const viewDocument = new ViewDocument( stylesProcessor );
		const htmlDataProcessor = new HtmlDataProcessor( viewDocument );
		const documentFragment = htmlDataProcessor.toView( html );

		replaceWindowTextColor( documentFragment, new ViewUpcastWriter( viewDocument ) );

		return htmlDataProcessor.toData( documentFragment );
	}
} );
