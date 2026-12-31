/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * Creates a same-origin iframe connected to `document.body`. Its document is in the standards mode and gets copies of
 * the `<style>` and `<link rel="stylesheet">` elements of the main document, so the editor styles apply in it too.
 * The copied `<link>` elements may still be loading when the returned promise resolves.
 *
 * Call `destroy()` to remove the iframe.
 *
 * @returns {Promise<{ iframe: HTMLIFrameElement, domWindow: Window, domDocument: Document, destroy: Function }>}
 */
export async function createIframe() {
	const iframe = document.createElement( 'iframe' );

	// A document set by `srcdoc` has a doctype, unlike the initial `about:blank` one, which is in the quirks mode.
	iframe.srcdoc = '<!DOCTYPE html><html><head></head><body></body></html>';

	await new Promise( resolve => {
		iframe.addEventListener( 'load', resolve, { once: true } );
		document.body.appendChild( iframe );
	} );

	const domWindow = iframe.contentWindow;
	const domDocument = iframe.contentDocument;

	for ( const styleElement of document.head.querySelectorAll( 'style, link[rel="stylesheet"]' ) ) {
		domDocument.head.appendChild( styleElement.cloneNode( true ) );
	}

	return {
		iframe,
		domWindow,
		domDocument,
		destroy() {
			iframe.remove();
		}
	};
}

/**
 * Creates an editor on a `<div>` element in a same-origin iframe made by {@link #createIframe}. The editor code runs in
 * the main window, as in an integration that renders the editor in an iframe.
 *
 * Call `destroy()` to destroy the editor and remove the iframe.
 *
 * ```js
 * const { editor, domDocument, destroy } = await createIframeEditor(
 * 	element => InlineEditor.create( { root: { element }, plugins: [ Paragraph ] } )
 * );
 * ```
 *
 * @param {Function} createEditor Creates the editor on the given element of the iframe document and returns a promise
 * resolved with the editor.
 * @returns {Promise<{ editor: module:core/editor/editor~Editor, element: HTMLElement, iframe: HTMLIFrameElement,
 * domWindow: Window, domDocument: Document, destroy: Function }>}
 */
export async function createIframeEditor( createEditor ) {
	const iframeData = await createIframe();
	const element = iframeData.domDocument.createElement( 'div' );

	iframeData.domDocument.body.appendChild( element );

	let editor;

	try {
		editor = await createEditor( element );
	} catch ( error ) {
		iframeData.destroy();

		throw error;
	}

	return {
		...iframeData,
		editor,
		element,
		async destroy() {
			try {
				await editor.destroy();
			} finally {
				iframeData.destroy();
			}
		}
	};
}
