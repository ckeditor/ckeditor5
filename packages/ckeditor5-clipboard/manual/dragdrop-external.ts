/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { Essentials } from '@ckeditor/ckeditor5-essentials';
import { BlockQuote } from '@ckeditor/ckeditor5-block-quote';
import { Bold, Italic } from '@ckeditor/ckeditor5-basic-styles';
import { Heading } from '@ckeditor/ckeditor5-heading';
import { Image, ImageCaption, ImageToolbar } from '@ckeditor/ckeditor5-image';
import { List } from '@ckeditor/ckeditor5-list';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { Table, TableToolbar } from '@ckeditor/ckeditor5-table';
import { HorizontalLine } from '@ckeditor/ckeditor5-horizontal-line';

import { DragDrop } from '../src/index.js';

declare const CKEditorInspector: any;

declare global {
	interface Window {
		editor: any;
	}
}

const externalBlockDragCheckbox = document.querySelector( '#external-block-drag' ) as HTMLInputElement;

for ( const source of document.querySelectorAll<HTMLElement>( '.source' ) ) {
	source.addEventListener( 'dragstart', event => {
		const { html, text } = source.dataset;

		if ( html ) {
			event.dataTransfer!.setData( 'text/html', html );
		}

		event.dataTransfer!.setData( 'text/plain', text || source.textContent!.trim() );
		event.dataTransfer!.effectAllowed = 'copy';
	} );
}

ClassicEditor
	.create( {
		attachTo: document.querySelector( '#editor' ) as HTMLElement,
		plugins: [
			Essentials, BlockQuote, Bold, Italic, Heading, Image, ImageCaption, ImageToolbar,
			List, Paragraph, Table, TableToolbar, HorizontalLine, DragDrop
		],
		toolbar: [
			'heading', '|', 'bold', 'italic', '|', 'bulletedList', 'numberedList', 'blockQuote', 'insertTable', 'horizontalLine',
			'|', 'undo', 'redo'
		],
		image: {
			toolbar: [ 'toggleImageCaption', 'imageTextAlternative' ]
		},
		table: {
			contentToolbar: [ 'tableColumn', 'tableRow', 'mergeTableCells' ]
		},
		clipboard: {
			dragDrop: {
				isExternalBlockDrag: () => externalBlockDragCheckbox.checked
			}
		}
	} )
	.then( editor => {
		window.editor = editor;

		CKEditorInspector.attach( editor );
	} )
	.catch( err => {
		console.error( err.stack );
	} );
