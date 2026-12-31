/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/ishtmlelement
 */

const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';

/**
 * Checks whether the given object is an HTML element.
 *
 * Use it instead of `instanceof HTMLElement`, which is `false` for an element from an iframe or another window.
 * It checks the namespace of the element: every element in the HTML namespace is an `HTMLElement`, and an SVG or
 * MathML element is not.
 *
 * @param obj The object to check.
 */
export function isHtmlElement( obj: unknown ): obj is HTMLElement {
	return !!obj &&
		( obj as Node ).nodeType === Node.ELEMENT_NODE &&
		( obj as Element ).namespaceURI === HTML_NAMESPACE;
}
