/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach, onTestFinished } from 'vitest';
import { Rect } from '../../src/dom/rect.js';
import { createIframe } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

describe( 'Rect', () => {
	let geometry;

	beforeEach( () => {
		geometry = {
			top: 10,
			right: 40,
			bottom: 30,
			left: 20,
			width: 20,
			height: 20
		};

		vi.spyOn( console, 'warn' ).mockImplementation( () => {} );
	} );

	describe( 'constructor()', () => {
		it( 'should store passed object in #_source property', () => {
			const obj = {};
			const rect = new Rect( obj );

			expect( rect._source ).toBe( obj );
		} );

		it( 'should accept HTMLElement', () => {
			const element = document.createElement( 'div' );

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );

			assertRect( new Rect( element ), geometry );
		} );

		it( 'should accept Range (non–collapsed)', () => {
			const range = document.createRange();

			range.selectNode( document.body );
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ geometry ] );

			assertRect( new Rect( range ), geometry );
		} );

		it( 'should accept Range (non–collapsed, sequenced horizontally)', () => {
			const firstGeometry = geometry;
			const secondGeometry = Object.assign( {}, geometry, {
				right: 50,
				left: 40,
				width: 10
			} );

			const range = document.createRange();
			range.selectNode( document.body );
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ firstGeometry, secondGeometry ] );

			const expectedGeometry = Object.assign( {}, geometry, {
				width: 30,
				right: 50
			} );

			assertRect( new Rect( range ), expectedGeometry );
		} );

		it( 'should accept Range (non–collapsed, sequenced vertically)', () => {
			const firstGeometry = geometry;
			const secondGeometry = Object.assign( {}, geometry, {
				top: 30,
				bottom: 40
			} );

			const range = document.createRange();
			range.selectNode( document.body );
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ firstGeometry, secondGeometry ] );

			const expectedGeometry = Object.assign( {}, geometry, {
				height: 30,
				bottom: 40
			} );

			assertRect( new Rect( range ), expectedGeometry );
		} );

		// https://github.com/ckeditor/ckeditor5-utils/issues/153
		it( 'should accept Range (collapsed)', () => {
			const range = document.createRange();

			range.collapse();
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ geometry ] );

			assertRect( new Rect( range ), geometry );
		} );

		// https://github.com/ckeditor/ckeditor5-utils/issues/153
		it( 'should accept Range (collapsed, no Range rects available)', () => {
			const range = document.createRange();
			const element = document.createElement( 'div' );

			range.setStart( element, 0 );
			range.collapse();
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [] );
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );

			const expectedGeometry = Object.assign( {}, geometry );
			expectedGeometry.right = expectedGeometry.left;
			expectedGeometry.width = 0;

			assertRect( new Rect( range ), expectedGeometry );
		} );

		it( 'should accept the window (viewport)', () => {
			vi.spyOn( window, 'innerWidth', 'get' ).mockReturnValue( 1000 );
			vi.spyOn( window, 'innerHeight', 'get' ).mockReturnValue( 500 );
			vi.spyOn( window, 'scrollX', 'get' ).mockReturnValue( 100 );
			vi.spyOn( window, 'scrollY', 'get' ).mockReturnValue( 200 );

			assertRect( new Rect( window ), {
				top: 0,
				right: 1000,
				bottom: 500,
				left: 0,
				width: 1000,
				height: 500
			} );
		} );

		it( 'should accept Rect', () => {
			const sourceRect = new Rect( geometry );
			const rect = new Rect( sourceRect );

			expect( rect ).not.toBe( sourceRect );
			assertRect( rect, geometry );
		} );

		it( 'should accept ClientRect', () => {
			const clientRect = document.body.getBoundingClientRect();
			const { top, right, bottom, left, width, height } = clientRect;
			const rect = new Rect( clientRect );

			assertRect( rect, { top, right, bottom, left, width, height } );
		} );

		it( 'should accept geometry object', () => {
			assertRect( new Rect( geometry ), geometry );
		} );

		it( 'should accept objects from another window\'s scope', async () => {
			const iframe = document.createElement( 'iframe' );

			await new Promise( resolve => {
				iframe.addEventListener( 'load', () => {
					const iframeWindow = iframe.contentWindow;
					const element = iframeWindow.document.createElement( 'p' );
					const range = document.createRange();
					range.selectNode( iframeWindow.document.body );

					vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ geometry ] );
					assertRect( new Rect( range ), geometry );

					vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );
					assertRect( new Rect( element ), geometry );

					iframe.remove();
					resolve();
				} );

				document.body.appendChild( iframe );
			} );
		} );

		it( 'should copy the properties (Rect)', () => {
			const sourceGeometry = Object.assign( {}, geometry );
			const sourceRect = new Rect( geometry );
			const rect = new Rect( sourceRect );

			assertRect( rect, geometry );

			rect.top = 100;
			rect.width = 200;

			assertRect( sourceRect, sourceGeometry );
		} );

		it( 'should copy the properties (geomerty object)', () => {
			const sourceGeometry = Object.assign( {}, geometry );
			const rect = new Rect( geometry );

			assertRect( rect, geometry );

			rect.top = 100;
			rect.width = 200;

			assertRect( geometry, sourceGeometry );
		} );
	} );

	describe( 'clone()', () => {
		it( 'should clone the source rect', () => {
			const rect = new Rect( geometry );
			const clone = rect.clone();

			expect( clone ).toBeInstanceOf( Rect );
			expect( clone ).not.toBe( rect );
			assertRect( clone, rect );
		} );

		it( 'should preserve #_source', () => {
			const rect = new Rect( geometry );
			const clone = rect.clone();

			expect( clone._source ).toBe( rect._source );
			assertRect( clone, rect );
		} );
	} );

	describe( 'moveTo()', () => {
		it( 'should return the source rect', () => {
			const rect = new Rect( geometry );
			const returned = rect.moveTo( 100, 200 );

			expect( returned ).toBe( rect );
		} );

		it( 'should move the rect', () => {
			const rect = new Rect( geometry );

			rect.moveTo( 100, 200 );

			assertRect( rect, {
				top: 200,
				right: 120,
				bottom: 220,
				left: 100,
				width: 20,
				height: 20
			} );
		} );
	} );

	describe( 'moveBy()', () => {
		it( 'should return the source rect', () => {
			const rect = new Rect( geometry );
			const returned = rect.moveBy( 100, 200 );

			expect( returned ).toBe( rect );
		} );

		it( 'should move the rect', () => {
			const rect = new Rect( geometry );

			rect.moveBy( 100, 200 );

			assertRect( rect, {
				top: 210,
				right: 140,
				bottom: 230,
				left: 120,
				width: 20,
				height: 20
			} );
		} );
	} );

	describe( 'getIntersection()', () => {
		it( 'should return a new rect', () => {
			const rect = new Rect( geometry );
			const insersect = rect.getIntersection( new Rect( geometry ) );

			expect( insersect ).toBeInstanceOf( Rect );
			expect( insersect ).not.toBe( rect );
		} );

		it( 'should pass the original Rect source on for further processing', () => {
			const elementA = document.createElement( 'div' );
			const elementB = document.createElement( 'div' );
			const rectA = new Rect( elementA );
			const rectB = new Rect( elementB );
			const insersect = rectA.getIntersection( rectB );

			expect( rectA._source ).toBe( elementA );
			expect( rectB._source ).toBe( elementB );
			expect( insersect._source ).toBe( elementA );
		} );

		it( 'should calculate the geometry (#1)', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 50,
				right: 150,
				bottom: 150,
				left: 50,
				width: 100,
				height: 100
			} );

			const insersect = rectA.getIntersection( rectB );

			assertRect( insersect, {
				top: 50,
				right: 100,
				bottom: 100,
				left: 50,
				width: 50,
				height: 50
			} );
		} );

		it( 'should calculate the geometry (#2)', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 0,
				right: 200,
				bottom: 100,
				left: 100,
				width: 100,
				height: 100
			} );

			const insersect = rectA.getIntersection( rectB );

			assertRect( insersect, {
				top: 0,
				right: 100,
				bottom: 100,
				left: 100,
				width: 0,
				height: 100
			} );
		} );

		it( 'should calculate the geometry (#3)', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 100,
				right: 300,
				bottom: 200,
				left: 200,
				width: 100,
				height: 100
			} );

			expect( rectA.getIntersection( rectB ) ).toBeNull();
		} );
	} );

	describe( 'getIntersectionArea()', () => {
		it( 'should calculate the area (#1)', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 50,
				right: 150,
				bottom: 150,
				left: 50,
				width: 100,
				height: 100
			} );

			expect( rectA.getIntersectionArea( rectB ) ).toBe( 2500 );
		} );

		it( 'should calculate the area (#2)', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 0,
				right: 200,
				bottom: 100,
				left: 100,
				width: 100,
				height: 100
			} );

			expect( rectA.getIntersectionArea( rectB ) ).toBe( 0 );
		} );

		it( 'should calculate the area (#3)', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 100,
				right: 300,
				bottom: 200,
				left: 200,
				width: 100,
				height: 100
			} );

			expect( rectA.getIntersectionArea( rectB ) ).toBe( 0 );
		} );
	} );

	describe( 'getArea()', () => {
		it( 'should calculate the area', () => {
			const rect = new Rect( {
				width: 100,
				height: 50
			} );

			expect( rect.getArea() ).toBe( 5000 );
		} );
	} );

	describe( 'getVisible()', () => {
		let element, range, ancestorA, ancestorB;

		beforeEach( () => {
			element = document.createElement( 'section' );
			range = document.createRange();
			ancestorA = document.createElement( 'header' );
			ancestorB = document.createElement( 'main' );

			ancestorA.appendChild( element );
			document.body.appendChild( ancestorA );
		} );

		afterEach( () => {
			ancestorA.remove();
			ancestorB.remove();
		} );

		it( 'should return a new rect', () => {
			const rect = new Rect( element );
			const visible = rect.getVisible();

			expect( visible ).not.toBe( rect );
		} );

		it( 'should return an equal rect for a source with no ancestors to crop it', () => {
			// A plain rect object is neither an element nor a range, so there is nothing to walk up from.
			const rectLike = { top: 10, right: 40, bottom: 30, left: 20, width: 20, height: 20 };

			assertRect( new Rect( rectLike ).getVisible(), rectLike );
		} );

		it( 'should not fail when the rect is for document#body', () => {
			vi.spyOn( document.body, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( document.body ).getVisible(), {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );
		} );

		it( 'should not fail when the rect is for an object in another window\'s scope', async () => {
			const iframe = document.createElement( 'iframe' );

			await new Promise( resolve => {
				iframe.addEventListener( 'load', () => {
					const iframeWindow = iframe.contentWindow;
					const element = iframeWindow.document.createElement( 'p' );
					const ancestor = iframeWindow.document.createElement( 'p' );

					ancestor.appendChild( element );
					iframeWindow.document.body.appendChild( ancestor );

					vi.spyOn( ancestor, 'getBoundingClientRect' ).mockReturnValue( {
						top: 0,
						right: 50,
						bottom: 50,
						left: 0,
						width: 50,
						height: 50
					} );

					vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
						top: 0,
						right: 100,
						bottom: 100,
						left: 0,
						width: 100,
						height: 100
					} );

					assertRect( new Rect( element ).getVisible(), {
						top: 0,
						right: 100,
						bottom: 100,
						left: 0,
						width: 100,
						height: 100
					} );

					iframe.remove();
					resolve();
				} );

				document.body.appendChild( iframe );
			} );
		} );

		it( 'should return the visible rect (HTMLElement), partially cropped', () => {
			ancestorA.style.overflow = 'scroll';

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 50,
				right: 150,
				bottom: 150,
				left: 50,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 50,
				right: 100,
				bottom: 100,
				left: 50,
				width: 50,
				height: 50
			} );
		} );

		it( 'should return the visible rect (HTMLElement), fully visible', () => {
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 150,
				bottom: 150,
				left: 0,
				width: 150,
				height: 150
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );
		} );

		it( 'should return the visible rect (HTMLElement), partially cropped, deep ancestor overflow', () => {
			ancestorB.appendChild( ancestorA );
			document.body.appendChild( ancestorB );
			ancestorA.style.overflow = 'scroll';
			ancestorB.style.overflow = 'scroll';

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 50,
				right: 100,
				bottom: 100,
				left: 0,
				width: 50,
				height: 50
			} );

			vi.spyOn( ancestorB, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 150,
				bottom: 100,
				left: 50,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 50,
				right: 100,
				bottom: 100,
				left: 50,
				width: 50,
				height: 50
			} );
		} );

		it( 'should return the visible rect (HTMLElement), partially cropped, ' +
			'deep ancestor overflow (ancestor with position: absolute)', () => {
			ancestorB.appendChild( ancestorA );
			document.body.appendChild( ancestorB );

			element.style.position = 'static';
			ancestorA.style.position = 'absolute';
			ancestorB.style.overflow = 'scroll';
			ancestorB.style.position = 'relative';

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 50,
				right: 50,
				bottom: 100,
				left: 0,
				width: 50,
				height: 50
			} );

			vi.spyOn( ancestorB, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 150,
				bottom: 100,
				left: 50,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 0,
				right: 100,
				bottom: 100,
				left: 50,
				width: 50,
				height: 100
			} );
		} );

		it( 'should return the visible rect (Range), partially cropped', () => {
			range.setStart( ancestorA, 0 );
			range.setEnd( ancestorA, 1 );
			ancestorA.style.overflow = 'scroll';

			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} ] );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 50,
				right: 150,
				bottom: 150,
				left: 50,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( range ).getVisible(), {
				top: 50,
				right: 100,
				bottom: 100,
				left: 50,
				width: 50,
				height: 50
			} );
		} );

		it( 'should return null if there\'s no visible rect and parent has overflow scroll', () => {
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			ancestorA.style.overflow = 'scroll';

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 150,
				right: 200,
				bottom: 200,
				left: 150,
				width: 50,
				height: 50
			} );

			expect( new Rect( element ).getVisible() ).toBe( null );
		} );

		it( 'should ignore a parent if target is an element with position: absolute', () => {
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			element.style.position = 'absolute';

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 50,
				right: 150,
				bottom: 150,
				left: 50,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );
		} );

		it( 'should ignore all parents if target is an element with position: absolute', () => {
			ancestorB.appendChild( ancestorA );
			document.body.appendChild( ancestorB );

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			element.style.position = 'absolute';

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 50,
				right: 150,
				bottom: 150,
				left: 50,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorB, 'getBoundingClientRect' ).mockReturnValue( {
				top: 200,
				right: 300,
				bottom: 300,
				left: 200,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );
		} );

		it( 'should ignore a parent if target is an element with position: absolute ' +
			'but parent has position: relative but no overflow', () => {
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			element.style.position = 'absolute';
			ancestorA.style.position = 'relative';

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 50,
				right: 150,
				bottom: 150,
				left: 50,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );
		} );

		it( 'should not ignore a parent if target is an element with position: absolute ' +
			'but parent has position: relative and overflow', () => {
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			element.style.position = 'absolute';
			ancestorA.style.position = 'relative';
			ancestorA.style.overflow = 'hidden';

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 50,
				right: 150,
				bottom: 150,
				left: 50,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 50,
				right: 100,
				bottom: 100,
				left: 50,
				width: 50,
				height: 50
			} );
		} );

		it( 'should only ignore a clipping static parent when the last positioned element in the parents stack had position: absolute ' +
			'(last positioned element has position relative)', () => {
			const ancestorC = document.createElement( 'div' );

			ancestorA.appendChild( element );
			ancestorB.appendChild( ancestorA );
			ancestorC.appendChild( ancestorB );
			document.body.appendChild( ancestorC );

			element.style.position = 'static';
			ancestorA.style.position = 'absolute';
			ancestorB.style.position = 'relative';
			ancestorC.style.position = 'static';
			ancestorC.style.overflow = 'hidden';

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 30,
				right: 130,
				bottom: 130,
				left: 30,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 20,
				right: 120,
				bottom: 120,
				left: 20,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorB, 'getBoundingClientRect' ).mockReturnValue( {
				top: 10,
				right: 110,
				bottom: 110,
				left: 10,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorC, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 30,
				right: 100,
				bottom: 100,
				left: 30,
				width: 70,
				height: 70
			} );

			document.body.removeChild( ancestorC );
		} );

		it( 'should only ignore a clipping static parent when the last positioned element in the parents stack had position: absolute ' +
			'(last positioned element has position absolute)', () => {
			const ancestorC = document.createElement( 'div' );

			ancestorA.appendChild( element );
			ancestorB.appendChild( ancestorA );
			ancestorC.appendChild( ancestorB );
			document.body.appendChild( ancestorC );

			element.style.position = 'static';
			ancestorA.style.position = 'relative';
			ancestorB.style.position = 'absolute';
			ancestorC.style.position = 'static';
			ancestorC.style.overflow = 'hidden';

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 30,
				right: 130,
				bottom: 130,
				left: 30,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 20,
				right: 120,
				bottom: 120,
				left: 20,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorB, 'getBoundingClientRect' ).mockReturnValue( {
				top: 10,
				right: 110,
				bottom: 110,
				left: 10,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorC, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 30,
				right: 130,
				bottom: 130,
				left: 30,
				width: 100,
				height: 100
			} );

			document.body.removeChild( ancestorC );
		} );

		it( 'should not ignore a clipping non-static parent when the last positioned element in the parents stack had position: absolute ' +
			'(last positioned element has position absolute)', () => {
			const ancestorC = document.createElement( 'div' );

			ancestorA.appendChild( element );
			ancestorB.appendChild( ancestorA );
			ancestorC.appendChild( ancestorB );
			document.body.appendChild( ancestorC );

			element.style.position = 'static';
			ancestorA.style.position = 'relative';
			ancestorB.style.position = 'absolute';
			ancestorC.style.position = 'fixed';
			ancestorC.style.overflow = 'hidden';

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 30,
				right: 130,
				bottom: 130,
				left: 30,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 20,
				right: 120,
				bottom: 120,
				left: 20,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorB, 'getBoundingClientRect' ).mockReturnValue( {
				top: 10,
				right: 110,
				bottom: 110,
				left: 10,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorC, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 30,
				right: 100,
				bottom: 100,
				left: 30,
				width: 70,
				height: 70
			} );

			document.body.removeChild( ancestorC );
		} );

		it( 'should not ignore a clipping non-static parent when the last positioned element in the parents stack had position: absolute ' +
			'(last positioned element has position relative)', () => {
			const ancestorC = document.createElement( 'div' );

			ancestorA.appendChild( element );
			ancestorB.appendChild( ancestorA );
			ancestorC.appendChild( ancestorB );
			document.body.appendChild( ancestorC );

			element.style.position = 'static';
			ancestorA.style.position = 'absolute';
			ancestorB.style.position = 'relative';
			ancestorC.style.position = 'fixed';
			ancestorC.style.overflow = 'hidden';

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( {
				top: 30,
				right: 130,
				bottom: 130,
				left: 30,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorA, 'getBoundingClientRect' ).mockReturnValue( {
				top: 20,
				right: 120,
				bottom: 120,
				left: 20,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorB, 'getBoundingClientRect' ).mockReturnValue( {
				top: 10,
				right: 110,
				bottom: 110,
				left: 10,
				width: 100,
				height: 100
			} );

			vi.spyOn( ancestorC, 'getBoundingClientRect' ).mockReturnValue( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			assertRect( new Rect( element ).getVisible(), {
				top: 30,
				right: 100,
				bottom: 100,
				left: 30,
				width: 70,
				height: 70
			} );

			document.body.removeChild( ancestorC );
		} );

		for ( const mode of [ 'open', 'closed' ] ) {
			describe( `${ mode } shadow root`, () => {
				let host;

				beforeEach( () => {
					host = document.createElement( 'div' );
					host.setAttribute( 'style', 'overflow: hidden' );
					document.body.appendChild( host );

					stubRect( host, { top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100 } );
				} );

				afterEach( () => {
					host.remove();
				} );

				it( 'crops the rect with the shadow host of a source at the top of the root', () => {
					const element = document.createElement( 'div' );

					host.attachShadow( { mode } ).appendChild( element );
					stubRect( element, { top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200 } );

					// Without crossing the boundary the walk is seeded with the shadow root, ends there, and
					// the rect comes back uncropped.
					assertRect( new Rect( element ).getVisible(), {
						top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100
					} );
				} );

				it( 'crops the rect with the shadow host of a source nested inside the root', () => {
					const wrapper = document.createElement( 'div' );
					const element = document.createElement( 'div' );

					wrapper.appendChild( element );
					host.attachShadow( { mode } ).appendChild( wrapper );

					// The wrapper does not clip, so the walk has to advance past it and cross the host.
					stubRect( wrapper, { top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200 } );
					stubRect( element, { top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200 } );

					assertRect( new Rect( element ).getVisible(), {
						top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100
					} );
				} );

				it( 'crops the rect of a range whose common ancestor is the shadow root itself', () => {
					const first = document.createElement( 'div' );
					const second = document.createElement( 'div' );

					host.attachShadow( { mode } ).append( first, second );

					const range = document.createRange();

					range.setStart( first, 0 );
					range.setEnd( second, 0 );

					// A range spanning the top level of a shadow root has the root as its common ancestor,
					// and a shadow root has no parent element to continue the walk from.
					expect( range.commonAncestorContainer.constructor.name ).toBe( 'ShadowRoot' );

					vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ {
						top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200
					} ] );

					assertRect( new Rect( range ).getVisible(), {
						top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100
					} );
				} );

				it( 'keeps cropping outside the root after a clipping ancestor inside it', () => {
					const inner = document.createElement( 'div' );
					const element = document.createElement( 'div' );

					inner.setAttribute( 'style', 'overflow: hidden' );
					inner.appendChild( element );
					host.attachShadow( { mode } ).appendChild( inner );

					// Both the ancestor inside the root and the host clip, so the walk must cross the boundary
					// right after applying the inner crop.
					stubRect( host, { top: 0, right: 50, bottom: 50, left: 0, width: 50, height: 50 } );
					stubRect( inner, { top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100 } );
					stubRect( element, { top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200 } );

					assertRect( new Rect( element ).getVisible(), {
						top: 0, right: 50, bottom: 50, left: 0, width: 50, height: 50
					} );
				} );
			} );
		}

		describe( 'slotted content', () => {
			let host;

			beforeEach( () => {
				host = document.createElement( 'div' );
				document.body.appendChild( host );

				// The host itself does not clip, so anything cropping the rect has to come from the shadow tree.
				stubRect( host, { top: 0, right: 400, bottom: 400, left: 0, width: 400, height: 400 } );
			} );

			afterEach( () => {
				host.remove();
			} );

			it( 'crops the rect with the clipping element a slotted node renders inside', () => {
				const element = document.createElement( 'div' );
				const frame = document.createElement( 'div' );

				frame.setAttribute( 'style', 'overflow: hidden' );
				frame.appendChild( document.createElement( 'slot' ) );
				host.attachShadow( { mode: 'open' } ).appendChild( frame );
				host.appendChild( element );

				stubRect( frame, { top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100 } );
				stubRect( element, { top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200 } );

				// The element is a child of the host in the node tree, so only a walk over the flattened tree
				// visits the frame it renders inside.
				assertRect( new Rect( element ).getVisible(), {
					top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100
				} );
			} );

			it( 'keeps cropping outside the root after the clipping element inside it', () => {
				const element = document.createElement( 'div' );
				const frame = document.createElement( 'div' );

				frame.setAttribute( 'style', 'overflow: hidden' );
				frame.appendChild( document.createElement( 'slot' ) );
				host.attachShadow( { mode: 'open' } ).appendChild( frame );
				host.appendChild( element );

				// Both the frame in the shadow tree and the host clip, so the walk applies the inner crop and
				// then carries on out of the root. The frame is the tighter of the two, so a walk that skipped
				// it would answer with the host's 150px instead.
				host.setAttribute( 'style', 'overflow: hidden' );
				stubRect( host, { top: 0, right: 150, bottom: 150, left: 0, width: 150, height: 150 } );
				stubRect( frame, { top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100 } );
				stubRect( element, { top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200 } );

				assertRect( new Rect( element ).getVisible(), {
					top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100
				} );
			} );

			it( 'does not crop with a clipping element in a closed root, which does not expose its slot', () => {
				const element = document.createElement( 'div' );
				const frame = document.createElement( 'div' );

				frame.setAttribute( 'style', 'overflow: hidden' );
				frame.appendChild( document.createElement( 'slot' ) );
				host.attachShadow( { mode: 'closed' } ).appendChild( frame );
				host.appendChild( element );

				stubRect( frame, { top: 0, right: 100, bottom: 100, left: 0, width: 100, height: 100 } );
				stubRect( element, { top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200 } );

				// The walk falls back to the node tree and is cropped by the non-clipping host only.
				expect( element.assignedSlot ).toBeNull();
				assertRect( new Rect( element ).getVisible(), {
					top: 0, right: 200, bottom: 200, left: 0, width: 200, height: 200
				} );
			} );
		} );

		it( 'should not crop the rect by an ancestor that is not an HTML element', () => {
			const svg = document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' );
			const foreignObject = document.createElementNS( 'http://www.w3.org/2000/svg', 'foreignObject' );
			const htmlElement = document.createElement( 'div' );

			svg.setAttribute( 'width', '50' );
			svg.setAttribute( 'height', '50' );
			foreignObject.setAttribute( 'width', '50' );
			foreignObject.setAttribute( 'height', '50' );
			Object.assign( htmlElement.style, { width: '200px', height: '200px' } );

			foreignObject.appendChild( htmlElement );
			svg.appendChild( foreignObject );
			document.body.appendChild( svg );
			onTestFinished( () => svg.remove() );

			const visibleRect = new Rect( htmlElement ).getVisible();

			expect( visibleRect.width ).toBe( 200 );
			expect( visibleRect.height ).toBe( 200 );
		} );
	} );

	describe( 'getVisible() in an iframe', () => {
		let iframeData, container, element;

		beforeEach( async () => {
			iframeData = await createIframe();

			const { domDocument } = iframeData;

			container = domDocument.createElement( 'div' );
			Object.assign( container.style, { width: '100px', height: '100px', overflow: 'hidden' } );

			element = domDocument.createElement( 'div' );
			Object.assign( element.style, { width: '300px', height: '300px' } );

			container.appendChild( element );
			domDocument.body.appendChild( container );
		} );

		afterEach( () => {
			iframeData.destroy();
		} );

		it( 'should crop the rect of an element of an iframe by an ancestor with the overflow', () => {
			const visibleRect = new Rect( element ).getVisible();

			expect( visibleRect.width ).toBe( 100 );
			expect( visibleRect.height ).toBe( 100 );
		} );

		it( 'should not crop the rect of an absolutely positioned element of an iframe by a static ancestor', () => {
			element.style.position = 'absolute';

			const visibleRect = new Rect( element ).getVisible();

			expect( visibleRect.width ).toBe( 300 );
			expect( visibleRect.height ).toBe( 300 );
		} );
	} );

	describe( 'isEqual()', () => {
		it( 'returns `true` when rects are equal', () => {
			const rectA = new Rect( {
				top: 10,
				right: 20,
				bottom: 30,
				left: 40,
				width: 10,
				height: 20
			} );

			const rectB = new Rect( {
				top: 10,
				right: 20,
				bottom: 30,
				left: 40,
				width: 10,
				height: 20
			} );

			expect( rectA.isEqual( rectB ) ).toBe( true );
			expect( rectB.isEqual( rectA ) ).toBe( true );
			expect( rectA.isEqual( rectA ) ).toBe( true );
		} );

		it( 'returns `false` when rects are different', () => {
			const rectA = new Rect( {
				top: 10,
				right: 20,
				bottom: 30,
				left: 40,
				width: 10,
				height: 20
			} );

			const rectB = new Rect( {
				top: 10,
				right: 20,
				bottom: 30,
				left: 40,
				width: 10,
				height: 30 // !
			} );

			expect( rectA.isEqual( rectB ) ).toBe( false );
			expect( rectB.isEqual( rectA ) ).toBe( false );
		} );
	} );

	describe( 'contains()', () => {
		it( 'should return true if rects are the same', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			expect( rectA.isEqual( rectB ) ).toBe( true );
			expect( rectA.contains( rectB ) ).toBe( true );
			expect( rectB.contains( rectA ) ).toBe( true );
		} );

		it( 'should return true if rect is within', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 10,
				right: 90,
				bottom: 90,
				left: 10,
				width: 80,
				height: 80
			} );

			expect( rectA.contains( rectB ) ).toBe( true );
			expect( rectB.contains( rectA ) ).toBe( false );
		} );

		it( 'should return false if rect extends beyond the boundaries', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 10,
				right: 100,
				bottom: 110,
				left: 0,
				width: 100,
				height: 100
			} );

			expect( rectA.contains( rectB ) ).toBe( false );
			expect( rectB.contains( rectA ) ).toBe( false );
		} );

		it( 'should return false if rect is completely beyond the boundaries', () => {
			const rectA = new Rect( {
				top: 0,
				right: 100,
				bottom: 100,
				left: 0,
				width: 100,
				height: 100
			} );

			const rectB = new Rect( {
				top: 110,
				right: 100,
				bottom: 210,
				left: 0,
				width: 100,
				height: 100
			} );

			expect( rectA.contains( rectB ) ).toBe( false );
			expect( rectB.contains( rectA ) ).toBe( false );
		} );
	} );

	describe( 'toAbsoluteRect()', () => {
		it( 'should compensate for the positioned ancestor when source is a DOM element', () => {
			const positionedAncestor = document.createElement( 'div' );
			const element = document.createElement( 'div' );

			positionedAncestor.appendChild( element );
			document.body.appendChild( positionedAncestor );

			vi.spyOn( window, 'scrollX', 'get' ).mockReturnValue( 100 );
			vi.spyOn( window, 'scrollY', 'get' ).mockReturnValue( 200 );
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );
			vi.spyOn( positionedAncestor, 'getBoundingClientRect' ).mockReturnValue( {
				top: 4,
				right: 56,
				bottom: 34,
				left: 6,
				width: 50,
				height: 30
			} );
			// The ancestor must read as positioned, or the lookup rightly walks past it. Everything else is a
			// well-formed static box, so a lookup stepping over an extra element does not fall over an
			// `undefined` style.
			positionedAncestor.style.position = 'absolute';

			vi.spyOn( window, 'getComputedStyle' ).mockImplementation( target => {
				if ( target === positionedAncestor ) {
					return {
						position: 'absolute',
						borderTopWidth: '3px',
						borderRightWidth: '0px',
						borderBottomWidth: '0px',
						borderLeftWidth: '2px'
					};
				}

				return {
					position: 'static',
					borderTopWidth: '0px',
					borderRightWidth: '0px',
					borderBottomWidth: '0px',
					borderLeftWidth: '0px'
				};
			} );

			Object.defineProperty( positionedAncestor, 'scrollLeft', { value: 5 } );
			Object.defineProperty( positionedAncestor, 'scrollTop', { value: 7 } );
			Object.defineProperty( element, 'offsetParent', { value: positionedAncestor } );

			assertRect( new Rect( element ).toAbsoluteRect(), {
				top: 10,
				right: 37,
				bottom: 30,
				left: 17,
				width: 20,
				height: 20
			} );

			positionedAncestor.remove();
		} );

		it( 'should only use scroll offsets when source is not a DOM element', () => {
			vi.spyOn( window, 'scrollX', 'get' ).mockReturnValue( 100 );
			vi.spyOn( window, 'scrollY', 'get' ).mockReturnValue( 200 );

			assertRect( new Rect( geometry ).toAbsoluteRect(), {
				top: 210,
				right: 140,
				bottom: 230,
				left: 120,
				width: 20,
				height: 20
			} );
		} );

		it( 'should compensate for a positioned ancestor reached through a slot', () => {
			// The same compensation as above, except the positioned ancestor lives in a shadow tree and is
			// reached only because the element is assigned to a `<slot>` inside it. Over the node tree the
			// element leaves for its host straight into the light DOM, no ancestor is found, and the rect stays
			// in viewport coordinates.
			const host = document.createElement( 'div' );
			const positionedAncestor = document.createElement( 'div' );
			const element = document.createElement( 'div' );

			positionedAncestor.style.position = 'relative';
			positionedAncestor.appendChild( document.createElement( 'slot' ) );
			host.attachShadow( { mode: 'open' } ).appendChild( positionedAncestor );

			host.appendChild( element );
			document.body.appendChild( host );

			vi.spyOn( window, 'scrollX', 'get' ).mockReturnValue( 100 );
			vi.spyOn( window, 'scrollY', 'get' ).mockReturnValue( 200 );
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );
			vi.spyOn( positionedAncestor, 'getBoundingClientRect' ).mockReturnValue( {
				top: 4,
				right: 56,
				bottom: 34,
				left: 6,
				width: 50,
				height: 30
			} );

			assertRect( new Rect( element ).toAbsoluteRect(), {
				top: 6,
				right: 34,
				bottom: 26,
				left: 14,
				width: 20,
				height: 20
			} );

			host.remove();
		} );

		// The scenarios below use real layout and real window scroll. Each checks that the returned `top` and
		// `left`, set on the absolutely positioned element, keep it exactly where it was in the viewport.
		describe( 'on a scrolled page', () => {
			let spacer, element;

			beforeEach( () => {
				spacer = document.createElement( 'div' );
				spacer.style.height = '5000px';
				document.body.appendChild( spacer );

				element = document.createElement( 'div' );
				Object.assign( element.style, { position: 'absolute', top: '700px', left: '30px', width: '20px', height: '10px' } );
			} );

			afterEach( () => {
				window.scrollTo( 0, 0 );
				document.body.style.position = '';
				element.remove();
				spacer.remove();
			} );

			it( 'should not count the window scroll twice when <body> is positioned', () => {
				document.body.style.position = 'relative';
				document.body.appendChild( element );

				expectAbsoluteRectToKeepElementInPlace( element );
			} );

			it( 'should not count the window scroll twice when the positioned ancestor scrolls with the page', () => {
				const container = document.createElement( 'div' );

				Object.assign( container.style, { position: 'absolute', top: '100px', left: '10px' } );
				container.appendChild( element );
				document.body.appendChild( container );

				expectAbsoluteRectToKeepElementInPlace( element );

				container.remove();
			} );

			it( 'should compensate for the border and the scroll of a `position: fixed` ancestor', () => {
				const container = document.createElement( 'div' );

				Object.assign( container.style, {
					position: 'fixed',
					top: '20px',
					left: '15px',
					width: '200px',
					height: '200px',
					border: 'solid',
					borderWidth: '7px 0 0 5px',
					overflow: 'scroll'
				} );
				container.appendChild( element );
				document.body.appendChild( container );
				container.scrollTop = 300;

				expectAbsoluteRectToKeepElementInPlace( element );

				container.remove();
			} );

			it( 'should add the window scroll when the element is laid out against the document', () => {
				document.body.appendChild( element );

				expectAbsoluteRectToKeepElementInPlace( element );
			} );

			function expectAbsoluteRectToKeepElementInPlace( element ) {
				window.scrollTo( 0, 500 );

				expect( window.scrollY ).toBe( 500 );

				const viewportRect = element.getBoundingClientRect();
				const { top, left } = new Rect( element ).toAbsoluteRect();

				element.style.top = top + 'px';
				element.style.left = left + 'px';

				const rectAfter = element.getBoundingClientRect();

				expect( rectAfter.top ).toBeCloseTo( viewportRect.top );
				expect( rectAfter.left ).toBeCloseTo( viewportRect.left );
			}
		} );

		describe( 'in a scrolled iframe', () => {
			let iframeData, element;

			beforeEach( async () => {
				iframeData = await createIframe();

				const { iframe, domWindow, domDocument } = iframeData;
				const spacer = domDocument.createElement( 'div' );

				Object.assign( iframe.style, { width: '300px', height: '200px' } );
				spacer.style.height = '5000px';
				domDocument.body.appendChild( spacer );

				element = domDocument.createElement( 'div' );
				Object.assign( element.style, { position: 'absolute', top: '700px', left: '30px', width: '20px', height: '10px' } );
				domDocument.body.appendChild( element );

				domWindow.scrollTo( 0, 500 );
			} );

			afterEach( () => {
				iframeData.destroy();
			} );

			it( 'should add the scroll of the iframe window when the element is laid out against the document', () => {
				expect( iframeData.domWindow.scrollY ).toBe( 500 );
				expect( window.scrollY ).toBe( 0 );

				const viewportRect = element.getBoundingClientRect();
				const { top, left } = new Rect( element ).toAbsoluteRect();

				element.style.top = top + 'px';
				element.style.left = left + 'px';

				const rectAfter = element.getBoundingClientRect();

				expect( rectAfter.top ).toBeCloseTo( viewportRect.top );
				expect( rectAfter.left ).toBeCloseTo( viewportRect.left );
			} );

			it( 'should add the scroll of the iframe window for a range of the iframe document', () => {
				const range = iframeData.domDocument.createRange();

				range.selectNode( element );

				const rect = new Rect( range );

				expect( rect.toAbsoluteRect().top ).toBeCloseTo( rect.top + 500 );
			} );

			it( 'should add the scroll of the iframe window for a rect of the iframe window', () => {
				expect( new Rect( iframeData.domWindow ).toAbsoluteRect().top ).toBe( 500 );
			} );
		} );
	} );

	describe( 'excludeScrollbarsAndBorders()', () => {
		it( 'should exclude scrollbars and borders of a HTMLElement (dir="ltr")', () => {
			const element = document.createElement( 'div' );

			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );
			vi.spyOn( window, 'getComputedStyle' ).mockImplementation( target => {
				if ( target === element ) {
					return {
						borderTopWidth: '5px',
						borderRightWidth: '10px',
						borderLeftWidth: '5px',
						borderBottomWidth: '10px',
						direction: 'ltr'
					};
				}
			} );

			// Simulate 5px scrollbars.
			Object.defineProperties( element, {
				offsetWidth: {
					value: 20
				},
				offsetHeight: {
					value: 20
				},
				clientWidth: {
					value: 0
				},
				clientHeight: {
					value: 0
				}
			} );

			assertRect( new Rect( element ).excludeScrollbarsAndBorders(), {
				top: 15,
				right: 25,
				bottom: 15,
				left: 25,
				width: 0,
				height: 0
			} );
		} );

		it( 'should exclude scrollbars and borders of a HTMLElement (dir="rtl")', () => {
			const element = document.createElement( 'div' );

			element.setAttribute( 'dir', 'rtl' );
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );
			vi.spyOn( window, 'getComputedStyle' ).mockImplementation( target => {
				if ( target === element ) {
					return {
						borderTopWidth: '5px',
						borderRightWidth: '10px',
						borderLeftWidth: '5px',
						borderBottomWidth: '10px',
						direction: 'rtl'
					};
				}
			} );

			// Simulate 5px scrollbars.
			Object.defineProperties( element, {
				offsetWidth: {
					value: 20
				},
				offsetHeight: {
					value: 20
				},
				clientWidth: {
					value: 0
				},
				clientHeight: {
					value: 0
				}
			} );

			assertRect( new Rect( element ).excludeScrollbarsAndBorders(), {
				top: 15,
				right: 30,
				bottom: 15,
				left: 30,
				width: 0,
				height: 0
			} );
		} );

		it( 'should exclude scrollbars from viewport\'s rect (dir="ltr")', () => {
			vi.spyOn( window, 'innerWidth', 'get' ).mockReturnValue( 1000 );
			vi.spyOn( window, 'innerHeight', 'get' ).mockReturnValue( 500 );
			vi.spyOn( window, 'scrollX', 'get' ).mockReturnValue( 100 );
			vi.spyOn( window, 'scrollY', 'get' ).mockReturnValue( 200 );

			vi.spyOn( document, 'documentElement', 'get' ).mockReturnValue( {
				clientWidth: 990,
				clientHeight: 490
			} );

			vi.spyOn( window, 'getComputedStyle' ).mockImplementation( target => {
				if ( target === document.documentElement ) {
					return {
						direction: 'ltr'
					};
				}
			} );

			assertRect( new Rect( window ).excludeScrollbarsAndBorders(), {
				top: 0,
				right: 990,
				bottom: 490,
				left: 0,
				width: 990,
				height: 490
			} );
		} );

		it( 'should exclude scrollbars from viewport\'s rect (dir="rtl")', () => {
			vi.spyOn( window, 'innerWidth', 'get' ).mockReturnValue( 1000 );
			vi.spyOn( window, 'innerHeight', 'get' ).mockReturnValue( 500 );
			vi.spyOn( window, 'scrollX', 'get' ).mockReturnValue( 100 );
			vi.spyOn( window, 'scrollY', 'get' ).mockReturnValue( 200 );

			vi.spyOn( document, 'documentElement', 'get' ).mockReturnValue( {
				clientWidth: 990,
				clientHeight: 490
			} );

			vi.spyOn( window, 'getComputedStyle' ).mockImplementation( target => {
				if ( target === document.documentElement ) {
					return {
						direction: 'rtl'
					};
				}
			} );

			assertRect( new Rect( window ).excludeScrollbarsAndBorders(), {
				top: 0,
				right: 1000,
				bottom: 490,
				left: 10,
				width: 990,
				height: 490
			} );
		} );

		it( 'should work for a window in an iframe', async () => {
			const iframe = document.createElement( 'iframe' );

			// Mock the properties of the top window. Then make sure the ones
			// from the child are used.
			vi.spyOn( window, 'innerWidth', 'get' ).mockReturnValue( 1000 );
			vi.spyOn( window, 'innerHeight', 'get' ).mockReturnValue( 500 );
			vi.spyOn( window, 'scrollX', 'get' ).mockReturnValue( 100 );
			vi.spyOn( window, 'scrollY', 'get' ).mockReturnValue( 200 );
			vi.spyOn( document, 'documentElement', 'get' ).mockReturnValue( {
				clientWidth: 990,
				clientHeight: 490
			} );

			vi.spyOn( window, 'getComputedStyle' ).mockImplementation( target => {
				if ( target === document.documentElement ) {
					return {
						direction: 'ltr'
					};
				}
			} );

			await new Promise( resolve => {
				iframe.addEventListener( 'load', () => {
					const iframeWindow = iframe.contentWindow;

					vi.spyOn( iframeWindow, 'innerWidth', 'get' ).mockReturnValue( 500 );
					vi.spyOn( iframeWindow, 'innerHeight', 'get' ).mockReturnValue( 250 );
					vi.spyOn( iframeWindow, 'scrollX', 'get' ).mockReturnValue( 50 );
					vi.spyOn( iframeWindow, 'scrollY', 'get' ).mockReturnValue( 100 );

					vi.spyOn( iframeWindow.document, 'documentElement', 'get' ).mockReturnValue( {
						clientWidth: 480,
						clientHeight: 230
					} );

					vi.spyOn( iframeWindow, 'getComputedStyle' ).mockImplementation( target => {
						if ( target === iframeWindow.document.documentElement ) {
							return {
								direction: 'ltr'
							};
						}
					} );

					assertRect( new Rect( iframeWindow ).excludeScrollbarsAndBorders(), {
						top: 0,
						right: 480,
						bottom: 230,
						left: 0,
						width: 480,
						height: 230
					} );

					// Safari fails because of "afterEach()" hook tries to restore values from removed element.
					// We need to restore these values manually.
					// eslint-disable-next-line vitest/no-restricted-vi-methods -- must restore before removing the iframe
					vi.restoreAllMocks();
					iframe.remove();
					resolve();
				} );

				document.body.appendChild( iframe );
			} );
		} );
	} );

	describe( 'getDomRangeRects()', () => {
		it( 'should return rects for a Range (non–collapsed)', () => {
			const range = document.createRange();

			range.selectNode( document.body );
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ geometry ] );

			const rects = Rect.getDomRangeRects( range );
			expect( rects ).toHaveLength( 1 );
			assertRect( rects[ 0 ], geometry );
		} );

		// https://github.com/ckeditor/ckeditor5-utils/issues/153
		it( 'should return rects for a Range (collapsed)', () => {
			const range = document.createRange();
			const secondGeometry = { top: 20, right: 80, bottom: 60, left: 40, width: 40, height: 40 };

			range.collapse();
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ geometry, secondGeometry ] );

			const rects = Rect.getDomRangeRects( range );
			expect( rects ).toHaveLength( 2 );

			assertRect( rects[ 0 ], geometry );
			assertRect( rects[ 1 ], secondGeometry );
		} );

		// https://github.com/ckeditor/ckeditor5-utils/issues/153
		it( 'should return rects for a Range (collapsed, no Range rects available)', () => {
			const range = document.createRange();
			const element = document.createElement( 'div' );

			range.setStart( element, 0 );
			range.collapse();
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [] );
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );

			const expectedGeometry = Object.assign( {}, geometry );
			expectedGeometry.right = expectedGeometry.left;
			expectedGeometry.width = 0;

			const rects = Rect.getDomRangeRects( range );
			expect( rects ).toHaveLength( 1 );
			assertRect( rects[ 0 ], expectedGeometry );
		} );

		// https://github.com/ckeditor/ckeditor5-ui/issues/317
		it( 'should return rects for a text node\'s parent (collapsed, no Range rects available)', () => {
			const range = document.createRange();
			const element = document.createElement( 'div' );
			const textNode = document.createTextNode( 'abc' );
			element.appendChild( textNode );

			range.setStart( textNode, 3 );
			range.collapse();
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [] );
			vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( geometry );

			const expectedGeometry = Object.assign( {}, geometry );
			expectedGeometry.right = expectedGeometry.left;
			expectedGeometry.width = 0;

			const rects = Rect.getDomRangeRects( range );
			expect( rects ).toHaveLength( 1 );
			assertRect( rects[ 0 ], expectedGeometry );
		} );

		for ( const mode of [ 'open', 'closed' ] ) {
			it( `should return rects for the host of a text node at the top level of a ${ mode } shadow root`, () => {
				const range = document.createRange();
				const host = document.createElement( 'div' );
				const shadowRoot = host.attachShadow( { mode } );
				const textNode = document.createTextNode( 'abc' );

				shadowRoot.appendChild( textNode );

				range.setStart( textNode, 3 );
				range.collapse();
				vi.spyOn( range, 'getClientRects' ).mockReturnValue( [] );
				vi.spyOn( host, 'getBoundingClientRect' ).mockReturnValue( geometry );

				const expectedGeometry = Object.assign( {}, geometry );
				expectedGeometry.right = expectedGeometry.left;
				expectedGeometry.width = 0;

				const rects = Rect.getDomRangeRects( range );
				expect( rects ).toHaveLength( 1 );
				assertRect( rects[ 0 ], expectedGeometry );
			} );
		}

		it( 'should point the rect sources to the DOM range instead of of client rects to allow proper clipping calculations', () => {
			const range = document.createRange();

			range.selectNode( document.body );
			vi.spyOn( range, 'getClientRects' ).mockReturnValue( [ geometry, geometry ] );

			const rects = Rect.getDomRangeRects( range );

			rects.forEach( rect => {
				expect( rect._source ).toBe( range );
			} );
		} );
	} );

	describe( 'getDomElementRects()', () => {
		it( 'should return rects for an element with a single client rect', () => {
			const element = document.createElement( 'div' );

			vi.spyOn( element, 'getClientRects' ).mockReturnValue( [ geometry ] );

			const rects = Rect.getDomElementRects( element );
			expect( rects ).toHaveLength( 1 );
			assertRect( rects[ 0 ], geometry );
		} );

		it( 'should return multiple rects when element has multiple client rects', () => {
			const element = document.createElement( 'span' );
			const secondGeometry = Object.assign( {}, geometry, {
				top: 30,
				bottom: 50,
				height: 20
			} );

			vi.spyOn( element, 'getClientRects' ).mockReturnValue( [ geometry, secondGeometry ] );

			const rects = Rect.getDomElementRects( element );
			expect( rects ).toHaveLength( 2 );
			assertRect( rects[ 0 ], geometry );
			assertRect( rects[ 1 ], secondGeometry );
		} );

		it( 'should return empty array when element has no client rects', () => {
			const element = document.createElement( 'div' );

			vi.spyOn( element, 'getClientRects' ).mockReturnValue( [] );

			const rects = Rect.getDomElementRects( element );
			expect( rects ).toHaveLength( 0 );
			expect( Array.isArray( rects ) ).toBe( true );
		} );

		it( 'should point the rect sources to the DOM element instead of client rects to allow proper clipping in getVisible()', () => {
			const element = document.createElement( 'div' );

			vi.spyOn( element, 'getClientRects' ).mockReturnValue( [ geometry, geometry ] );

			const rects = Rect.getDomElementRects( element );

			rects.forEach( rect => {
				expect( rect._source ).toBe( element );
			} );
		} );
	} );

	describe( 'getBoundingRect()', () => {
		it( 'should not return a rect instance when no rectangles were given', () => {
			expect( Rect.getBoundingRect( [] ) ).toBeNull();
		} );

		it( 'should calculate proper rectangle when multiple rectangles were given', () => {
			const rects = [
				new Rect( geometry ),
				new Rect( {
					top: 10,
					right: 100,
					bottom: 20,
					left: 80,
					width: 20,
					height: 10
				} ),
				new Rect( {
					top: 50,
					right: 50,
					bottom: 60,
					left: 30,
					width: 20,
					height: 10
				} )
			];

			assertRect( Rect.getBoundingRect( rects ), {
				top: 10,
				right: 100,
				bottom: 60,
				left: 20,
				width: 80,
				height: 50
			} );
		} );

		it( 'should calculate proper rectangle when a single rectangles was given', () => {
			const rectangles = new Set( [ new Rect( geometry ) ] );
			assertRect( Rect.getBoundingRect( rectangles ), geometry );
		} );

		it( 'should return proper type', () => {
			const rectangles = new Set( [ new Rect( geometry ) ] );
			expect( Rect.getBoundingRect( rectangles ) ).toBeInstanceOf( Rect );
		} );
	} );
} );

function assertRect( rect, expected ) {
	expect( rect ).toEqual( expected );
}

function stubRect( element, rect ) {
	vi.spyOn( element, 'getBoundingClientRect' ).mockReturnValue( rect );
}
