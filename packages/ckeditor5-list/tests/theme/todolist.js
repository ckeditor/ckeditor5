/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';

import { TodoList } from '../../src/todolist.js';

// These tests check the computed styles against the real theme style sheets, which the test runner loads into the document.
describe( 'to-do list theme', () => {
	const token = '--ck-content-todo-list-checkmark-hover-shadow';

	let editor, domElement, checkbox;

	beforeEach( async () => {
		domElement = document.createElement( 'div' );
		document.body.appendChild( domElement );

		editor = await ClassicEditor.create( {
			attachTo: domElement,
			plugins: [ Paragraph, TodoList ],
			root: {
				initialData: '<ul class="todo-list"><li><label><input type="checkbox">foo</label></li></ul>'
			}
		} );

		checkbox = editor.ui.getEditableElement().querySelector( 'input[type=checkbox]' );
	} );

	afterEach( async () => {
		document.documentElement.style.removeProperty( token );

		await userEvent.unhover( checkbox );
		await editor.destroy();
		domElement.remove();
	} );

	it( 'should show no ring around the checkbox that is not hovered', () => {
		expect( getRing() ).toBe( 'none' );
	} );

	it( 'should show the default ring around the hovered checkbox', async () => {
		await userEvent.hover( checkbox );

		await vi.waitFor( () => expect( getRing() ).toBe( 'rgba(0, 0, 0, 0.1) 0px 0px 0px 5px' ) );
	} );

	it( 'should let a token change the ring around the hovered checkbox', async () => {
		document.documentElement.style.setProperty( token, '0 0 0 3px rgb(255, 0, 0)' );

		await userEvent.hover( checkbox );

		await vi.waitFor( () => expect( getRing() ).toBe( 'rgb(255, 0, 0) 0px 0px 0px 3px' ) );
	} );

	function getRing() {
		return window.getComputedStyle( checkbox, '::before' ).boxShadow;
	}
} );
