/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { EditingView } from '../../../src/view/view.js';
import { INLINE_FILLER_LENGTH, isInlineFiller, startsWithFiller } from '../../../src/view/filler.js';

import { createViewRoot } from '../_utils/createroot.js';
import { keyCodes, createElement, env } from '@ckeditor/ckeditor5-utils';

import { _parseView, _setViewData } from '../../../src/dev-utils/view.js';
import { StylesProcessor } from '../../../src/view/stylesmap.js';

describe( 'View', () => {
	let view, viewDocument, domRoot;

	beforeEach( () => {
		domRoot = createElement( document, 'div', {
			contenteditable: 'true'
		} );
		document.body.appendChild( domRoot );

		view = new EditingView( new StylesProcessor() );
		viewDocument = view.document;
		createViewRoot( viewDocument );
		view.attachDomRoot( domRoot );

		document.getSelection().removeAllRanges();

		viewDocument.isFocused = true;
	} );

	afterEach( () => {
		view.destroy();

		domRoot.parentElement.removeChild( domRoot );
	} );

	describe( 'jump over inline filler hack', () => {
		it( 'should jump over inline filler when left arrow is pressed after inline filler', () => {
			_setViewData( view, '<container:p>foo<attribute:b>[]</attribute:b>bar</container:p>' );
			view.forceRender();

			viewDocument.fire( 'keydown', { keyCode: keyCodes.arrowleft, domTarget: view.domRoots.get( 'main' ) } );

			const domSelection = document.getSelection();

			// There's a problem now. We expect that the selection was moved to "foo<b>^FILLER</b>", but Safari
			// will render it on "foo^<b>...". Both options are correct.
			const isAnchorInText = domSelection.anchorNode.data == 'foo';
			const expectedAnchorOffset = isAnchorInText ? 3 : 0;

			expect( isAnchorInText || isInlineFiller( domSelection.anchorNode ) ).toBe( true );
			expect( domSelection.anchorOffset ).toBe( expectedAnchorOffset );
			expect( domSelection.isCollapsed ).toBe( true );
		} );

		it( 'should jump over an inline filler on right arrow in an RTL paragraph', () => {
			_setViewData( view, '<container:p dir="rtl">قبل<attribute:b>[]</attribute:b>بعد</container:p>' );
			view.forceRender();

			viewDocument.fire( 'keydown', { keyCode: keyCodes.arrowright, domTarget: domRoot } );

			const selection = document.getSelection();

			// Safari may put the caret at the end of the preceding text instead.
			const inText = selection.anchorNode.data == 'قبل';

			expect( inText || isInlineFiller( selection.anchorNode ) ).toBe( true );
			expect( selection.anchorOffset ).toBe( inText ? 3 : 0 );
			expect( selection.isCollapsed ).toBe( true );
		} );

		it( 'should leave the filler alone on left arrow in an RTL paragraph', () => {
			_setViewData( view, '<container:p dir="rtl">قبل<attribute:b>[]</attribute:b>بعد</container:p>' );
			view.forceRender();

			viewDocument.fire( 'keydown', { keyCode: keyCodes.arrowleft, domTarget: domRoot } );

			const selection = document.getSelection();

			expect( isInlineFiller( selection.anchorNode ) ).toBe( true );
			expect( selection.anchorOffset ).toBe( INLINE_FILLER_LENGTH );
		} );

		it( 'should do nothing when another key is pressed', () => {
			_setViewData( view, '<container:p>foo<attribute:b>[]</attribute:b>bar</container:p>' );
			view.forceRender();

			viewDocument.fire( 'keydown', { keyCode: keyCodes.arrowright, domTarget: view.domRoots.get( 'main' ) } );

			const domSelection = document.getSelection();

			expect( isInlineFiller( domSelection.anchorNode ) ).toBe( true );
			expect( domSelection.anchorOffset ).toBe( INLINE_FILLER_LENGTH );
			expect( domSelection.isCollapsed ).toBe( true );
		} );

		it( 'should do nothing if range is not collapsed', () => {
			_setViewData( view, '<container:p>foo<attribute:b>{x}</attribute:b>bar</container:p>' );
			view.forceRender();

			viewDocument.fire( 'keydown', { keyCode: keyCodes.arrowleft, domTarget: view.domRoots.get( 'main' ) } );

			const domSelection = document.getSelection();

			expect( domSelection.anchorNode.data ).toBe( 'x' );
			expect( domSelection.anchorOffset ).toBe( 0 );
			expect( domSelection.focusNode.data ).toBe( 'x' );
			expect( domSelection.focusOffset ).toBe( 1 );
		} );

		// See https://github.com/ckeditor/ckeditor5-engine/issues/664
		it.skip( 'should do nothing if node does not start with the filler', () => {
			_setViewData( view, '<container:p>foo<attribute:b>{}x</attribute:b>bar</container:p>' );
			view.forceRender();

			viewDocument.fire( 'keydown', { keyCode: keyCodes.arrowleft, domTarget: view.domRoots.get( 'main' ) } );

			const domSelection = document.getSelection();

			expect( domSelection.anchorNode.data ).toBe( 'x' );
			expect( domSelection.anchorOffset ).toBe( INLINE_FILLER_LENGTH );
			expect( domSelection.isCollapsed ).toBe( true );
		} );

		it( 'should do nothing if caret is not directly before the filler', () => {
			// Only on Android the filler is kept in the DOM after typing next to it.
			vi.spyOn( env, 'isAndroid', 'get' ).mockReturnValue( true );

			view.change( () => {
				_setViewData( view, '<container:p>foo<attribute:b>[]</attribute:b>bar</container:p>' );
			} );

			const domSelection = document.getSelection();
			view.change( writer => {
				// Insert a letter to the <b>: '<container:p>foo<attribute:b>x{}</attribute:b>bar</container:p>'
				// Do this both in the view and in the DOM to simulate typing and to avoid rendering (which would remove the filler).
				const viewB = writer.document.selection.getFirstPosition().parent;
				const viewTextX = _parseView( 'x' );
				viewB._appendChild( viewTextX );
				writer.setSelection( viewTextX, 1 );

				const domB = view.getDomRoot( 'main' ).querySelector( 'b' );
				domB.childNodes[ 0 ].data += 'x';

				const domRange = document.createRange();
				domSelection.removeAllRanges();
				domRange.setStart( domB.childNodes[ 0 ], INLINE_FILLER_LENGTH + 1 );
				domRange.collapse( true );
				domSelection.addRange( domRange );
			} );

			viewDocument.fire( 'keydown', { keyCode: keyCodes.arrowleft, domTarget: view.domRoots.get( 'main' ) } );

			expect( startsWithFiller( domSelection.anchorNode ) ).toBe( true );
			expect( domSelection.anchorOffset ).toBe( INLINE_FILLER_LENGTH + 1 );
			expect( domSelection.isCollapsed ).toBe( true );
		} );
	} );
} );
