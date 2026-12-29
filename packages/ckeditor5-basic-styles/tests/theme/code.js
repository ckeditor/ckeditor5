/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';

import { Code } from '../../src/code.js';

// These tests check the computed styles against the real theme style sheets, which the test runner loads into the document.
describe( 'inline code theme', () => {
	const token = '--ck-inline-code-selected-background-color';

	let editor, domElement;

	beforeEach( async () => {
		domElement = document.createElement( 'div' );
		document.body.appendChild( domElement );

		editor = await ClassicEditor.create( {
			attachTo: domElement,
			plugins: [ Paragraph, Code ],
			root: {
				initialData: '<p><code>foo</code> bar <code>baz</code></p>'
			}
		} );

		// Put the caret inside the first code.
		editor.model.change( writer => {
			writer.setSelection( editor.model.document.getRoot().getChild( 0 ), 2 );
		} );
	} );

	afterEach( async () => {
		document.documentElement.style.removeProperty( token );

		await editor.destroy();
		domElement.remove();
	} );

	it( 'should use a stronger background for the code with the caret by default', () => {
		expect( getBackgrounds() ).toEqual( [ 'rgba(199, 199, 199, 0.5)', 'rgba(199, 199, 199, 0.3)' ] );
	} );

	it( 'should let a token change the background of the code with the caret only', () => {
		document.documentElement.style.setProperty( token, 'rgb(255, 0, 0)' );

		expect( getBackgrounds() ).toEqual( [ 'rgb(255, 0, 0)', 'rgba(199, 199, 199, 0.3)' ] );
	} );

	function getBackgrounds() {
		return Array.from( editor.ui.getEditableElement().querySelectorAll( 'code' ) )
			.map( element => window.getComputedStyle( element ).backgroundColor );
	}
} );
