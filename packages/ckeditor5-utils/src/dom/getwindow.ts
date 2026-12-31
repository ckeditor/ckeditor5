/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/getwindow
 */

import { global } from './global.js';
import { isRange } from './isrange.js';

/**
 * Returns the window of the document the given node or range belongs to. For a document, it is the document's own window.
 *
 * Use it instead of the global `window` to measure, scroll or read the styles of something that may be rendered in
 * an iframe or in another window.
 *
 * A document that has no window, for example one created by `DOMParser`, gets the global `window`.
 *
 * @param nodeOrRange The node or range to get the window of.
 */
export function getWindow( nodeOrRange: Node | Range ): Window & typeof globalThis {
	const node = isRange( nodeOrRange ) ? nodeOrRange.startContainer : nodeOrRange;
	const domDocument = node.nodeType == Node.DOCUMENT_NODE ? node as Document : node.ownerDocument!;

	return domDocument.defaultView || global.window;
}
