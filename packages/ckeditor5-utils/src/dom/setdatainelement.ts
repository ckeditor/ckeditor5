/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/setdatainelement
 */

import { trustedHtml } from './trustedtypes.js';

/**
 * Sets data in a given element.
 *
 * @param el The element in which the data will be set.
 * @param data The data string.
 */
export function setDataInElement( el: HTMLElement, data: string ): void {
	// Checked by the name, as `instanceof` is `false` for an element from an iframe or another window.
	if ( el.localName == 'textarea' ) {
		( el as HTMLTextAreaElement ).value = data;
	}

	el.innerHTML = trustedHtml( data );
}
