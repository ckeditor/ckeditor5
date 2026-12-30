/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { onTestFinished } from 'vitest';

/**
 * Creates an iframe connected to `document.body` and returns its document. The iframe is removed when the test finishes.
 *
 * @returns {Document}
 */
export function createIframeDocument() {
	const iframe = document.createElement( 'iframe' );

	document.body.appendChild( iframe );
	onTestFinished( () => iframe.remove() );

	return iframe.contentDocument;
}

/**
 * Creates an iframe connected to `document.body` that hosts a part of the editor UI, and returns its document.
 * The iframe is removed when the test finishes.
 *
 * An element of the iframe document is registered in the editor UI's shadow root registry while it is still detached,
 * and is attached afterwards. So the iframe document becomes one of the registry's event roots only on its next
 * refresh, as for an editable mounted after the editor was created.
 *
 * @param {module:core/editor/editor~Editor} editor
 * @returns {Document}
 */
export function createEditorUIIframe( editor ) {
	const iframeDocument = createIframeDocument();
	const element = iframeDocument.createElement( 'div' );

	editor.ui.shadowRootRegistry.registerNode( element );
	iframeDocument.body.appendChild( element );
	editor.ui.shadowRootRegistry.refresh();

	return iframeDocument;
}

/**
 * Dispatches a bubbling `mousedown` event, created in the window of the given node, as a real click would.
 *
 * @param {Node} target
 */
export function dispatchMouseDown( target ) {
	const targetWindow = ( target.ownerDocument || target ).defaultView;

	target.dispatchEvent( new targetWindow.Event( 'mousedown', { bubbles: true, composed: true } ) );
}
