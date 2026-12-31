/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { DecoupledEditor } from '@ckeditor/ckeditor5-editor-decoupled';
import { ArticlePluginSet } from '@ckeditor/ckeditor5-core/tests/_utils/articlepluginset.js';
import type { ModelDocumentChangeEvent } from '@ckeditor/ckeditor5-engine';

declare global {
	interface Window {
		editor: any;
	}
}

type Mode = 'iframe' | 'window';

// The editor code runs in this (main) window, but the editor (its editable and its UI) is rendered in another
// document: either in a same-origin iframe or in a window opened with `window.open()`. The editable element
// is already in that document when the editor is created, hence the decoupled editor.

const iframe = document.querySelector( '#editor-iframe' ) as HTMLIFrameElement;
const modeButtons = document.querySelectorAll<HTMLButtonElement>( '#mode button' );
const logElement = document.querySelector( '#log' ) as HTMLElement;

let current: {
	mode: Mode;
	editor: DecoupledEditor;
	targetWindow: Window;
	cleanup: () => void;
} | null = null;

for ( const button of modeButtons ) {
	button.addEventListener( 'click', () => attach( button.dataset.mode as Mode ) );
}

document.querySelector( '#get-data' )!.addEventListener( 'click', () => current && log( current.editor.getData() ) );
document.querySelector( '#clear-log' )!.addEventListener( 'click', () => {
	logElement.textContent = '';
} );

window.addEventListener( 'error', evt => log( `Error (main window): ${ evt.message }` ) );
window.addEventListener( 'pagehide', () => current && current.mode == 'window' && current.targetWindow.close() );

attach( 'iframe' );

async function attach( mode: Mode ) {
	setModeButtonsDisabled( true );

	try {
		await detach();

		const targetWindow = mode == 'window' ?
			window.open( '', 'ckeditor5-multi-window', 'popup,width=1000,height=700' ) :
			iframe.contentWindow;

		if ( !targetWindow ) {
			log( 'The window could not be opened. Is it blocked by the browser?' );

			return;
		}

		iframe.hidden = mode != 'iframe';

		const targetDocument = targetWindow.document;

		targetDocument.open();
		targetDocument.write( getEditorDocumentHtml( mode ) );
		targetDocument.close();

		const styleObserver = mirrorStyles( targetDocument );
		const onError = ( evt: ErrorEvent ) => log( `Error (${ mode }): ${ evt.message }` );

		targetWindow.addEventListener( 'error', onError );

		const editor = await DecoupledEditor.create( {
			root: {
				element: targetDocument.querySelector( '#editor' ) as HTMLElement
			},
			plugins: [ ArticlePluginSet ],
			toolbar: [
				'heading', '|', 'bold', 'italic', 'link', '|',
				'bulletedList', 'numberedList', 'blockQuote', 'insertTable', 'mediaEmbed', '|',
				'undo', 'redo'
			],
			image: {
				toolbar: [ 'imageStyle:inline', 'imageStyle:block', 'imageStyle:side', '|', 'imageTextAlternative' ]
			},
			table: {
				contentToolbar: [ 'tableColumn', 'tableRow', 'mergeTableCells' ]
			}
		} );

		const toolbarElement = editor.ui.view.toolbar.element!;

		targetDocument.querySelector( '#toolbar' )!.appendChild( toolbarElement );

		current = {
			mode,
			editor,
			targetWindow,
			cleanup() {
				toolbarElement.remove();
				styleObserver.disconnect();
				targetWindow.removeEventListener( 'error', onError );
			}
		};

		window.editor = editor;

		if ( mode == 'window' ) {
			// The user closed the window, so the editable element is gone. Destroy the editor too.
			targetWindow.addEventListener( 'pagehide', () => {
				if ( current && current.editor == editor ) {
					detach().then( () => log( 'The editor window was closed and the editor was destroyed.' ) );
				}
			} );
		}

		bindStatus( editor, targetWindow );
		bindLog( editor );

		log( `The editor is rendered in: ${ mode }` );
	} catch ( err: any ) {
		log( 'Editor initialization failed: ' + err.stack );
		console.error( err.stack );
	} finally {
		setModeButtonsDisabled( false );
	}
}

async function detach() {
	if ( !current ) {
		return;
	}

	const { mode, editor, targetWindow, cleanup } = current;

	current = null;
	window.editor = null;

	for ( const statusElement of document.querySelectorAll( '.status span' ) ) {
		statusElement.textContent = '-';
	}

	cleanup();

	await editor.destroy();

	if ( mode == 'window' && !targetWindow.closed ) {
		targetWindow.close();
	}
}

function bindStatus( editor: DecoupledEditor, targetWindow: Window ) {
	const windowElement = document.querySelector( '#status-window' )!;
	const focusedElement = document.querySelector( '#status-focused' )!;
	const selectionElement = document.querySelector( '#status-selection' )!;

	const update = () => {
		const selection = editor.model.document.selection;
		const range = selection.getFirstRange();

		focusedElement.textContent = String( editor.editing.view.document.isFocused );
		selectionElement.textContent = range ?
			`[${ range.start.path }] - [${ range.end.path }] (ranges: ${ selection.rangeCount })` :
			'-';
	};

	windowElement.textContent = String( editor.ui.domWindow === targetWindow );

	editor.editing.view.document.on( 'change:isFocused', update );
	editor.model.document.selection.on( 'change', update );

	update();
}

function bindLog( editor: DecoupledEditor ) {
	editor.model.document.on<ModelDocumentChangeEvent>( 'change:data', ( evt, batch ) => {
		const operationTypes = batch.operations.map( operation => operation.type );

		log( `Data changed (batch operations: ${ operationTypes.join( ', ' ) })` );
	} );
}

// The editor styles are injected into the main document only, so copy them to the editor document
// and keep copying the ones added later on.
function mirrorStyles( targetDocument: Document ) {
	const isStyleNode = ( node: Node ) =>
		node.nodeName == 'STYLE' || ( node.nodeName == 'LINK' && ( node as HTMLLinkElement ).rel == 'stylesheet' );
	const copyNode = ( node: Node ) => targetDocument.head.appendChild( targetDocument.importNode( node, true ) );

	Array.from( document.head.childNodes ).filter( isStyleNode ).forEach( copyNode );

	const observer = new MutationObserver( mutations => {
		for ( const mutation of mutations ) {
			Array.from( mutation.addedNodes ).filter( isStyleNode ).forEach( copyNode );
		}
	} );

	observer.observe( document.head, { childList: true } );

	return observer;
}

function setModeButtonsDisabled( isDisabled: boolean ) {
	for ( const button of modeButtons ) {
		button.disabled = isDisabled;
	}
}

function log( message: string ) {
	logElement.textContent += message + '\n';
	logElement.scrollTop = logElement.scrollHeight;
}

function getEditorDocumentHtml( mode: Mode ) {
	return `<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<title>Editor in ${ mode == 'window' ? 'a new window' : 'an iframe' }</title>
	<style>
		body { margin: 0; padding: 20px; font-family: sans-serif; }
		#editor { border: 1px solid hsl( 0, 0%, 75% ); padding: 0 1em; }
	</style>
</head>
<body>
	<div id="toolbar"></div>
	<div id="editor">
		<h2>Editor in ${ mode == 'window' ? 'a new window' : 'an iframe' }, code in the main window</h2>
		<p>Paragraph with <strong>bold</strong> text and <a href="https://ckeditor.com">a link</a>.</p>
		<ul>
			<li>List item</li>
			<li>Another list item</li>
		</ul>
		<figure class="image">
			<img src="/images/sample.jpg" alt="Sample image">
			<figcaption>Image caption</figcaption>
		</figure>
		<blockquote><p>Block quote.</p></blockquote>
		<figure class="table">
			<table>
				<tbody>
					<tr><td>11</td><td>12</td><td>13</td></tr>
					<tr><td>21</td><td>22</td><td>23</td></tr>
				</tbody>
			</table>
		</figure>
		<p>Paragraph after the table.</p>
	</div>
</body>
</html>`;
}
