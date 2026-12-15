/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { ArticlePluginSet } from '@ckeditor/ckeditor5-core/tests/_utils/articlepluginset.js';
import { Code } from '@ckeditor/ckeditor5-basic-styles';
import { CodeBlock } from '@ckeditor/ckeditor5-code-block';
import { TodoList } from '@ckeditor/ckeditor5-list';
import { AutoLink } from '@ckeditor/ckeditor5-link';
import { ImageInline } from '@ckeditor/ckeditor5-image';
import { TableLayout } from '@ckeditor/ckeditor5-table';
import { TextTransformation } from '../src/texttransformation.js';
import { AutoCapitalization } from '../src/autocapitalization.js';

declare global {
	interface Window { editors: any }
}

const config = {
	plugins: [ ArticlePluginSet, Code, CodeBlock, TodoList, AutoLink, ImageInline, TableLayout, TextTransformation, AutoCapitalization ],
	toolbar: [
		'heading',
		'|', 'bulletedList', 'numberedList', 'todoList', 'blockQuote', 'codeBlock',
		'|', 'bold', 'italic', 'code', 'link',
		'|', 'insertTable', 'insertTableLayout',
		'|', 'undo', 'redo'
	],
	image: {
		toolbar: [ 'imageStyle:inline', 'imageStyle:block', 'toggleImageCaption', '|', 'imageTextAlternative' ]
	}
};

window.editors = {};

ClassicEditor
	.create( {
		...config,
		attachTo: document.querySelector( '#editor-default' ) as HTMLElement
	} )
	.then( editor => {
		window.editors.default = editor;
	} )
	.catch( err => {
		console.error( err.stack );
	} );

ClassicEditor
	.create( {
		...config,
		attachTo: document.querySelector( '#editor-custom' ) as HTMLElement,
		language: {
			content: 'tr'
		},
		typing: {
			autoCapitalization: {
				afterSoftBreak: true,
				exceptions: [ 'contentTableCells', ( { block } ) => block.name == 'heading1' ]
			}
		}
	} )
	.then( editor => {
		window.editors.custom = editor;
	} )
	.catch( err => {
		console.error( err.stack );
	} );
