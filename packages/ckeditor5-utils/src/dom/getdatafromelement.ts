/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/getdatafromelement
 */

/**
 * Gets data from a given source element.
 *
 * @param el The element from which the data will be retrieved.
 * @returns The data string.
 */
export function getDataFromElement( el: HTMLElement ): string {
	// Checked by the name, as `instanceof` is `false` for an element from an iframe or another window.
	if ( el.localName == 'textarea' ) {
		return ( el as HTMLTextAreaElement ).value;
	}

	return el.innerHTML;
}
