/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/isnode
 */

/**
 * Checks if the object is a native DOM Node.
 *
 * It is correct for a node of an iframe or another window too, and for a node created in this window and then moved
 * to the document of another one.
 */
export function isNode( obj: any ): obj is Node {
	if ( obj ) {
		if ( obj.defaultView ) {
			return obj instanceof obj.defaultView.Document;
		} else if ( obj.ownerDocument && obj.ownerDocument.defaultView ) {
			// A node moved to the document of another window keeps the prototype of the window it was created in.
			return obj instanceof obj.ownerDocument.defaultView.Node || obj instanceof Node;
		}
	}

	return false;
}
