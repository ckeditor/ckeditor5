/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, expect, it, onTestFinished } from 'vitest';
import { setDataInElement } from '../../src/dom/setdatainelement.js';
import { getDataFromElement } from '../../src/dom/getdatafromelement.js';
import { createIframe } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

describe( 'setDataInElement', () => {
	[ 'textarea', 'template', 'div' ].forEach( elementName => {
		it( 'should set the content of a ' + elementName, () => {
			const el = document.createElement( elementName );
			const expectedData = '<b>foo</b>';

			setDataInElement( el, expectedData );

			const actualData = getDataFromElement( el );
			expect( actualData ).toEqual( expectedData );
		} );
	} );

	it( 'should not set the value of an element other than a textarea', () => {
		const element = document.createElement( 'div' );

		setDataInElement( element, '<b>foo</b>' );

		expect( Object.hasOwn( element, 'value' ) ).toBe( false );
	} );

	it( 'should set the value of a textarea of an iframe document', async () => {
		const { domDocument, destroy } = await createIframe();

		onTestFinished( destroy );

		const textarea = domDocument.createElement( 'textarea' );

		domDocument.body.appendChild( textarea );
		textarea.value = 'bar';

		setDataInElement( textarea, '<b>foo</b>' );

		expect( textarea.value ).toBe( '<b>foo</b>' );
	} );
} );
