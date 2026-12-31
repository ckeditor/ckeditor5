/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach, onTestFinished } from 'vitest';

import { getDataFromElement } from '../../src/dom/getdatafromelement.js';
import { createIframe } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

describe( 'getDataFromElement', () => {
	let divEl;

	beforeEach( () => {
		divEl = document.createElement( 'div' );
		divEl.innerHTML = `<textarea id="getData-textarea">&lt;b&gt;foo&lt;/b&gt;</textarea>
<div id="getData-div"><b>foo</b></div>
<template id="getData-template"><b>foo</b></template>`;

		document.body.appendChild( divEl );
	} );

	afterEach( () => {
		divEl.parentElement.removeChild( divEl );
	} );

	[ 'textarea', 'template', 'div' ].forEach( elementName => {
		it( 'should return the content of a ' + elementName, () => {
			const data = getDataFromElement( document.getElementById( 'getData-' + elementName ) );
			expect( data ).toBe( '<b>foo</b>' );
		} );
	} );

	it( 'should return the value of a textarea of an iframe document', async () => {
		const { domDocument, destroy } = await createIframe();

		onTestFinished( destroy );

		const textarea = domDocument.createElement( 'textarea' );

		textarea.value = '<b>foo</b>';

		expect( getDataFromElement( textarea ) ).toBe( '<b>foo</b>' );
	} );
} );
