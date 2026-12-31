/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { global } from '../../src/dom/global.js';
import { ResizeObserver } from '../../src/dom/resizeobserver.js';
import { createIframe } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

describe( 'ResizeObserver()', () => {
	let elementA, elementB;

	beforeEach( () => {
		// Make sure other tests of the editor do not affect tests that follow.
		// Without it, if an instance of ResizeObserver already exists somewhere undestroyed
		// in DOM, any DOM mock will have no effect.
		ResizeObserver._observerInstances = null;

		elementA = document.createElement( 'div' );
		elementA.id = 'A';
		elementB = document.createElement( 'div' );
		elementB.id = 'B';

		document.body.appendChild( elementA );
		document.body.appendChild( elementB );
	} );

	afterEach( () => {
		// Make it look like the module was loaded from scratch.
		ResizeObserver._observerInstances = null;
		ResizeObserver._observedElements = null;

		elementA.remove();
		elementB.remove();
	} );

	describe( 'constructor()', () => {
		it( 'should use the native implementation if available', () => {
			const spy = vi.fn();

			vi.spyOn( global.window, 'ResizeObserver' ).mockImplementation( function() {
				return {
					observe: spy,
					unobserve: vi.fn()
				};
			} );

			const observer = new ResizeObserver( elementA, () => {} );

			expect( spy ).toHaveBeenCalledTimes( 1 );

			observer.destroy();
		} );

		it( 'should re-use the same native observer instance over and over again', () => {
			const elementA = document.createElement( 'div' );
			const elementB = document.createElement( 'div' );

			vi.spyOn( global.window, 'ResizeObserver' ).mockImplementation( function() {
				return {
					observe() {},
					unobserve() {}
				};
			} );

			const observerA = new ResizeObserver( elementA, () => {} );
			const observerB = new ResizeObserver( elementB, () => {} );

			expect( global.window.ResizeObserver ).toHaveBeenCalledTimes( 1 );

			observerA.destroy();
			observerB.destroy();
		} );

		it( 'should react to resizing of an element', () => {
			const callbackA = vi.fn();
			let resizeCallback;

			vi.spyOn( global.window, 'ResizeObserver' ).mockImplementation( function( callback ) {
				resizeCallback = callback;

				return {
					observe() {},
					unobserve() {}
				};
			} );

			const observerA = new ResizeObserver( elementA, callbackA );

			resizeCallback( [
				{ target: elementA }
			] );

			expect( callbackA ).toHaveBeenCalledTimes( 1 );
			expect( callbackA ).toHaveBeenNthCalledWith( 1, { target: elementA } );

			observerA.destroy();
		} );

		it( 'should be able to observe the same element along with other observers', () => {
			const callbackA = vi.fn();
			const callbackB = vi.fn();
			let resizeCallback;

			vi.spyOn( global.window, 'ResizeObserver' ).mockImplementation( function( callback ) {
				resizeCallback = callback;

				return {
					observe() {},
					unobserve() {}
				};
			} );

			const observerA = new ResizeObserver( elementA, callbackA );
			const observerB = new ResizeObserver( elementA, callbackB );

			resizeCallback( [
				{ target: elementA }
			] );

			expect( callbackA ).toHaveBeenCalledTimes( 1 );
			expect( callbackA ).toHaveBeenCalledWith( { target: elementA } );
			expect( callbackB ).toHaveBeenCalledTimes( 1 );
			expect( callbackB ).toHaveBeenCalledWith( { target: elementA } );

			observerA.destroy();
			observerB.destroy();
		} );

		it( 'should not be affected by other observers being destroyed', () => {
			const callbackA = vi.fn();
			const callbackB = vi.fn();
			let resizeCallback;

			vi.spyOn( global.window, 'ResizeObserver' ).mockImplementation( function( callback ) {
				resizeCallback = callback;

				return {
					observe() {},
					unobserve() {}
				};
			} );

			const observerA = new ResizeObserver( elementA, callbackA );
			const observerB = new ResizeObserver( elementA, callbackB );

			resizeCallback( [
				{ target: elementA }
			] );

			expect( callbackA ).toHaveBeenCalledTimes( 1 );
			expect( callbackA ).toHaveBeenCalledWith( { target: elementA } );
			expect( callbackB ).toHaveBeenCalledTimes( 1 );
			expect( callbackB ).toHaveBeenCalledWith( { target: elementA } );

			observerB.destroy();

			resizeCallback( [
				{ target: elementA }
			] );

			expect( callbackA ).toHaveBeenCalledTimes( 2 );
			expect( callbackA ).toHaveBeenNthCalledWith( 2, { target: elementA } );
			expect( callbackB ).toHaveBeenCalledTimes( 1 );
			expect( callbackB ).toHaveBeenCalledWith( { target: elementA } );

			observerA.destroy();
		} );
	} );

	describe( 'element', () => {
		it( 'should return observed element', () => {
			const observer = new ResizeObserver( elementA, () => {} );

			expect( observer.element ).toBe( elementA );
		} );
	} );

	describe( 'destroy()', () => {
		it( 'should make the observer stop responding to resize of an element', () => {
			const callbackA = vi.fn();
			let resizeCallback;

			vi.spyOn( global.window, 'ResizeObserver' ).mockImplementation( function( callback ) {
				resizeCallback = callback;

				return {
					observe() {},
					unobserve() {}
				};
			} );

			const observerA = new ResizeObserver( elementA, callbackA );

			resizeCallback( [
				{ target: elementA }
			] );

			expect( callbackA ).toHaveBeenCalledTimes( 1 );

			observerA.destroy();

			resizeCallback( [
				{ target: elementA }
			] );

			expect( callbackA ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'should not throw if called multiple times', () => {
			const callbackA = vi.fn();
			const observerA = new ResizeObserver( elementA, callbackA );

			expect( () => {
				observerA.destroy();
				observerA.destroy();
			} ).not.toThrow();
		} );
	} );

	describe( 'in other windows', () => {
		let iframeData, iframeElement;

		beforeEach( async () => {
			iframeData = await createIframe();
			iframeElement = iframeData.domDocument.createElement( 'div' );
			iframeData.domDocument.body.appendChild( iframeElement );
		} );

		afterEach( () => {
			iframeData.destroy();
		} );

		it( 'should observe an element of an iframe with a native observer created in the iframe window', () => {
			const observe = vi.fn();

			vi.spyOn( global.window, 'ResizeObserver' );
			vi.spyOn( iframeData.domWindow, 'ResizeObserver' ).mockImplementation( function() {
				return { observe, unobserve() {} };
			} );

			const observer = new ResizeObserver( iframeElement, () => {} );

			expect( global.window.ResizeObserver ).not.toHaveBeenCalled();
			expect( iframeData.domWindow.ResizeObserver ).toHaveBeenCalledOnce();
			expect( observe ).toHaveBeenCalledExactlyOnceWith( iframeElement );

			observer.destroy();
		} );

		it( 'should use one native observer for each document', () => {
			stubNativeObservers();

			const secondIframeElement = iframeData.domDocument.createElement( 'div' );

			iframeData.domDocument.body.appendChild( secondIframeElement );

			const observers = [
				new ResizeObserver( elementA, () => {} ),
				new ResizeObserver( elementB, () => {} ),
				new ResizeObserver( iframeElement, () => {} ),
				new ResizeObserver( secondIframeElement, () => {} )
			];

			expect( global.window.ResizeObserver ).toHaveBeenCalledOnce();
			expect( iframeData.domWindow.ResizeObserver ).toHaveBeenCalledOnce();

			for ( const observer of observers ) {
				observer.destroy();
			}
		} );

		it( 'should call the callbacks of an element of an iframe', () => {
			const callback = vi.fn();
			let resizeCallback;

			vi.spyOn( iframeData.domWindow, 'ResizeObserver' ).mockImplementation( function( callback ) {
				resizeCallback = callback;

				return { observe() {}, unobserve() {} };
			} );

			const observer = new ResizeObserver( iframeElement, callback );

			resizeCallback( [ { target: iframeElement } ] );

			expect( callback ).toHaveBeenCalledExactlyOnceWith( { target: iframeElement } );

			observer.destroy();
		} );

		it( 'should unobserve an element with the native observer of its document', () => {
			const { mainUnobserve, iframeUnobserve } = stubNativeObservers();
			const mainObserver = new ResizeObserver( elementA, () => {} );
			const iframeObserver = new ResizeObserver( iframeElement, () => {} );

			iframeObserver.destroy();

			expect( iframeUnobserve ).toHaveBeenCalledExactlyOnceWith( iframeElement );
			expect( mainUnobserve ).not.toHaveBeenCalled();

			mainObserver.destroy();
		} );

		it( 'should create a new native observer for a document once the previous one was released', () => {
			stubNativeObservers();

			const mainObserver = new ResizeObserver( elementA, () => {} );

			new ResizeObserver( iframeElement, () => {} ).destroy();

			const nextIframeObserver = new ResizeObserver( iframeElement, () => {} );

			expect( iframeData.domWindow.ResizeObserver ).toHaveBeenCalledTimes( 2 );
			expect( global.window.ResizeObserver ).toHaveBeenCalledOnce();

			nextIframeObserver.destroy();
			mainObserver.destroy();
		} );

		it( 'should keep the native observer of a document while another element of that document is observed', () => {
			stubNativeObservers();

			const secondIframeElement = iframeData.domDocument.createElement( 'div' );

			iframeData.domDocument.body.appendChild( secondIframeElement );

			const firstObserver = new ResizeObserver( iframeElement, () => {} );
			const secondObserver = new ResizeObserver( secondIframeElement, () => {} );

			firstObserver.destroy();

			const thirdObserver = new ResizeObserver( iframeElement, () => {} );

			expect( iframeData.domWindow.ResizeObserver ).toHaveBeenCalledOnce();

			secondObserver.destroy();
			thirdObserver.destroy();
		} );

		it( 'should unobserve an element with the native observer it was observed with after the element moved to another document', () => {
			const { mainUnobserve, iframeUnobserve } = stubNativeObservers();
			const observer = new ResizeObserver( elementA, () => {} );

			iframeData.domDocument.body.appendChild( elementA );
			observer.destroy();

			expect( mainUnobserve ).toHaveBeenCalledExactlyOnceWith( elementA );
			expect( iframeUnobserve ).not.toHaveBeenCalled();
		} );

		it( 'should release the native observer of an iframe removed before its elements are no longer observed', () => {
			stubNativeObservers();

			const mainObserver = new ResizeObserver( elementA, () => {} );
			const iframeObserver = new ResizeObserver( iframeElement, () => {} );

			iframeData.iframe.remove();
			expect( iframeElement.ownerDocument.defaultView ).toBe( null );

			iframeObserver.destroy();

			// A new element of the main document does not need a new native observer, while a new iframe gets one.
			const nextMainObserver = new ResizeObserver( elementB, () => {} );

			expect( global.window.ResizeObserver ).toHaveBeenCalledOnce();
			expect( ResizeObserver._observerInstances.size ).toBe( 1 );

			nextMainObserver.destroy();
			mainObserver.destroy();
		} );

		it( 'should observe an element of a new document of an iframe with a new native observer', async () => {
			const callback = vi.fn();
			const firstObserver = new ResizeObserver( iframeElement, () => {} );

			// Loading a new document keeps the window of the iframe, but not the realm of its interfaces.
			await new Promise( resolve => {
				iframeData.iframe.addEventListener( 'load', resolve, { once: true } );
				iframeData.iframe.srcdoc = '<!DOCTYPE html><html><body><div style="width: 100px; height: 50px"></div></body></html>';
			} );

			const newElement = iframeData.iframe.contentDocument.body.firstChild;
			const secondObserver = new ResizeObserver( newElement, callback );

			try {
				await vi.waitFor( () => expect( callback ).toHaveBeenCalled() );
				callback.mockClear();

				newElement.style.width = '200px';

				await vi.waitFor( () => expect( callback ).toHaveBeenCalled() );
			} finally {
				firstObserver.destroy();
				secondObserver.destroy();
			}
		} );

		it( 'should not throw when its element is no longer observed after the native observers were reset', () => {
			const observer = new ResizeObserver( iframeElement, () => {} );

			ResizeObserver._observerInstances = null;

			expect( () => observer.destroy() ).not.toThrow();
		} );

		it( 'should notify about resizing of an element in a pop-out window', async () => {
			const popup = window.open( '', '_blank', 'width=400,height=300' );
			const callback = vi.fn();
			let observer;

			try {
				const popupElement = popup.document.createElement( 'div' );

				popupElement.style.width = '100px';
				popupElement.style.height = '50px';
				popup.document.body.appendChild( popupElement );

				vi.spyOn( popup, 'ResizeObserver' );

				observer = new ResizeObserver( popupElement, callback );

				// A native observer of the main window does not get notifications reliably for an element in a pop-out.
				expect( popup.ResizeObserver ).toHaveBeenCalledOnce();

				// The first notification comes after the element is observed.
				await vi.waitFor( () => expect( callback ).toHaveBeenCalled() );
				callback.mockClear();

				popupElement.style.width = '200px';

				await vi.waitFor( () => expect( callback ).toHaveBeenCalled() );
				expect( callback.mock.calls[ 0 ][ 0 ].contentRect.width ).toBe( 200 );
			} finally {
				observer?.destroy();
				popup?.close();
			}
		} );

		function stubNativeObservers() {
			const mainUnobserve = vi.fn();
			const iframeUnobserve = vi.fn();

			vi.spyOn( global.window, 'ResizeObserver' ).mockImplementation( function() {
				return { observe() {}, unobserve: mainUnobserve };
			} );
			vi.spyOn( iframeData.domWindow, 'ResizeObserver' ).mockImplementation( function() {
				return { observe() {}, unobserve: iframeUnobserve };
			} );

			return { mainUnobserve, iframeUnobserve };
		}
	} );
} );
