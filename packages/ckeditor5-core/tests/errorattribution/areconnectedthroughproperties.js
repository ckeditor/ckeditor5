/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';

import { areConnectedThroughProperties } from '../../src/errorattribution/areconnectedthroughproperties.js';
import { createIframe } from '../_utils/iframe.js';

// This function and the `getSubNodes()` it walks with exist for as long as error attribution has to search
// object graphs. The cases below cover the paths that attribution itself never reaches — the rest is
// exercised through `resolveErrorSources()`.
describe( 'areConnectedThroughProperties()', () => {
	it( 'should return true for one and the same object', () => {
		const shared = { foo: 'bar' };

		expect( areConnectedThroughProperties( shared, shared ) ).toBe( true );
	} );

	it( 'should return false for the same primitive, which cannot connect anything', () => {
		expect( areConnectedThroughProperties( 'foo', 'foo' ) ).toBe( false );
		expect( areConnectedThroughProperties( null, null ) ).toBe( false );
	} );

	it( 'should return true for two objects holding the same object', () => {
		const shared = {};

		expect( areConnectedThroughProperties( { shared }, { shared } ) ).toBe( true );
	} );

	it( 'should return false for two objects that share nothing', () => {
		expect( areConnectedThroughProperties( { foo: {} }, { bar: {} } ) ).toBe( false );
	} );

	// The protobuf library shares this one property between editors, so a value found under it must not
	// count as a connection.
	it( 'should not connect two objects through a `defaultValue` property', () => {
		const shared = {};

		expect( areConnectedThroughProperties( { defaultValue: shared }, { defaultValue: shared } ) ).toBe( false );
	} );

	it( 'should still connect through another property holding the same object', () => {
		const shared = {};

		expect( areConnectedThroughProperties(
			{ defaultValue: shared, other: shared },
			{ defaultValue: shared, other: shared }
		) ).toBe( true );
	} );

	it( 'should respect the excluded nodes', () => {
		const shared = {};

		expect( areConnectedThroughProperties( { shared }, { shared }, new Set( [ shared ] ) ) ).toBe( false );
	} );

	describe( 'with DOM objects of an iframe', () => {
		let iframeData;

		beforeEach( async () => {
			iframeData = await createIframe();
		} );

		afterEach( () => {
			iframeData.destroy();
		} );

		it( 'should not connect two objects through elements of the same iframe document', () => {
			const { domDocument } = iframeData;
			const elementA = domDocument.createElement( 'div' );
			const elementB = domDocument.createElement( 'div' );

			domDocument.body.append( elementA, elementB );

			expect( areConnectedThroughProperties( { element: elementA }, { element: elementB } ) ).toBe( false );
		} );

		it( 'should not connect two objects through the window, the document or an event of an iframe', () => {
			const { domWindow, domDocument } = iframeData;
			const evt = new domWindow.Event( 'click' );

			expect( areConnectedThroughProperties(
				{ domWindow, domDocument, evt },
				{ domWindow, domDocument, evt }
			) ).toBe( false );
		} );
	} );

	// Only a native event is skipped, so an object with some of the methods of an event, such as
	// the editor's own `DomEventData`, still connects.
	for ( const methods of [
		[ 'preventDefault', 'stopPropagation' ],
		[ 'composedPath', 'stopPropagation' ],
		[ 'composedPath', 'preventDefault' ]
	] ) {
		it( `should connect two objects through an object with only the ${ methods.join( '() and ' ) }() methods of an event`, () => {
			const shared = Object.fromEntries( methods.map( method => [ method, () => {} ] ) );

			expect( areConnectedThroughProperties( { shared }, { shared } ) ).toBe( true );
		} );
	}
} );
