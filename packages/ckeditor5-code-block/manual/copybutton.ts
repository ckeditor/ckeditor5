/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { ArticlePluginSet } from '@ckeditor/ckeditor5-core/tests/_utils/articlepluginset.js';
import { CodeBlock } from '../src/codeblock.js';

const alwaysShowLabelsCheckbox = document.querySelector( '#always-show-labels' ) as HTMLInputElement;
const searchParams = new URLSearchParams( window.location.search );

alwaysShowLabelsCheckbox.checked = searchParams.get( 'labelVisibility' ) === 'always';
alwaysShowLabelsCheckbox.addEventListener( 'change', () => {
	if ( alwaysShowLabelsCheckbox.checked ) {
		searchParams.set( 'labelVisibility', 'always' );
	} else {
		searchParams.delete( 'labelVisibility' );
	}

	window.location.search = searchParams.toString();
} );

ClassicEditor
	.create( {
		attachTo: document.querySelector( '#editor' ) as HTMLElement,
		image: { toolbar: [ 'toggleImageCaption', 'imageTextAlternative' ] },
		plugins: [ CodeBlock, ArticlePluginSet ],
		codeBlock: {
			labelVisibility: alwaysShowLabelsCheckbox.checked ? 'always' : 'hover'
		},
		toolbar: [ 'heading', '|', 'bold', 'italic', 'blockQuote', 'codeBlock', 'undo', 'redo' ]
	} )
	.then( editor => {
		window.editor = editor;

		const readOnlyCheckbox = document.querySelector( '#read-only' ) as HTMLInputElement;
		const stripPromptsCheckbox = document.querySelector( '#strip-prompts' ) as HTMLInputElement;

		readOnlyCheckbox.addEventListener( 'change', () => {
			if ( readOnlyCheckbox.checked ) {
				editor.enableReadOnlyMode( 'manual-test' );
			} else {
				editor.disableReadOnlyMode( 'manual-test' );
			}
		} );

		editor.plugins.get( 'CodeBlockEditing' ).on( 'copyCodeBlock', ( evt, data ) => {
			if ( stripPromptsCheckbox.checked ) {
				data.text = data.text.replace( /^\$ /gm, '' );
			}
		} );

		document.querySelector( '#toggle' )!.addEventListener( 'click', () => {
			const codeBlock = editor.model.document.selection.getFirstPosition()!.findAncestor( 'codeBlock' );

			if ( !codeBlock ) {
				return;
			}

			editor.model.change( writer => {
				if ( codeBlock.getAttribute( 'copyable' ) === false ) {
					writer.removeAttribute( 'copyable', codeBlock );
				} else {
					writer.setAttribute( 'copyable', false, codeBlock );
				}
			} );
		} );

		document.querySelector( '#log-data' )!.addEventListener( 'click', () => {
			console.log( editor.getData() );
		} );
	} )
	.catch( err => {
		console.error( err.stack );
	} );
