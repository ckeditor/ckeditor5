/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module clipboard/utils/pastebin
 */

import { getSelection } from '@ckeditor/ckeditor5-utils';

/**
 * Lets the browser paste the clipboard content into a hidden editable element ("paste bin") and passes
 * that content to the callback as a native `DataTransfer`.
 *
 * It is meant for a `beforeinput` event of the `insertFromPaste` type that carries no clipboard data, which happens
 * in Firefox with the `dom.event.clipboardevents.enabled` preference set to `false`. The browser does not fire
 * the `paste` event then, so the content can be read only after the browser inserts it into the DOM.
 *
 * The function moves the DOM focus and selection to the paste bin synchronously, so it must be called before
 * the browser performs the default action of the event. The original focus and selection are restored
 * before the callback is called.
 *
 * @internal
 * @param domEditable The editable element the content was being pasted into.
 * @param callback The function called with the pasted content.
 */
export function pasteThroughPasteBin( domEditable: HTMLElement, callback: ( dataTransfer: DataTransfer ) => void ): void {
	const domDocument = domEditable.ownerDocument;
	// The selection is always found for a single node.
	const domSelection = getSelection( domEditable )!;
	const savedRanges = Array.from( { length: domSelection.rangeCount }, ( _, index ) => domSelection.getRangeAt( index ) );
	const pasteBin = createPasteBin( domDocument );

	let isDone = false;

	const finish = () => {
		if ( isDone ) {
			return;
		}

		isDone = true;

		const html = pasteBin.innerHTML;
		const text = pasteBin.innerText;

		pasteBin.remove();
		domEditable.focus( { preventScroll: true } );
		domSelection.removeAllRanges();

		for ( const range of savedRanges ) {
			domSelection.addRange( range );
		}

		if ( !html && !text ) {
			return;
		}

		const dataTransfer = new DataTransfer();

		dataTransfer.setData( 'text/html', html );
		dataTransfer.setData( 'text/plain', text );

		callback( dataTransfer );
	};

	const pasteBinRange = domDocument.createRange();

	// Mounting the paste bin next to the editable keeps it in the same (possibly shadow) root.
	domEditable.insertAdjacentElement( 'afterend', pasteBin );
	pasteBin.focus( { preventScroll: true } );
	pasteBinRange.selectNodeContents( pasteBin );
	domSelection.removeAllRanges();
	domSelection.addRange( pasteBinRange );

	// The browser inserts the content and fires the `input` event right after `beforeinput`.
	// The timeout cleans up in case the browser did not insert anything.
	pasteBin.addEventListener( 'input', finish, { once: true } );
	setTimeout( finish );
}

/**
 * Creates the hidden editable element the browser pastes the content into.
 */
function createPasteBin( domDocument: Document ): HTMLElement {
	const pasteBin = domDocument.createElement( 'div' );

	pasteBin.contentEditable = 'true';
	pasteBin.setAttribute( 'aria-hidden', 'true' );
	pasteBin.setAttribute( 'data-cke-paste-bin', 'true' );

	Object.assign( pasteBin.style, {
		position: 'fixed',
		top: '0',
		left: '-10000px',
		width: '1px',
		height: '1px',
		overflow: 'hidden',
		opacity: '0'
	} );

	return pasteBin;
}
