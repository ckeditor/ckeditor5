/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { Essentials } from '@ckeditor/ckeditor5-essentials';
import { Autoformat } from '@ckeditor/ckeditor5-autoformat';
import { Bold, Italic } from '@ckeditor/ckeditor5-basic-styles';
import { BlockQuote } from '@ckeditor/ckeditor5-block-quote';
import { CodeBlock } from '@ckeditor/ckeditor5-code-block';
import { HorizontalLine } from '@ckeditor/ckeditor5-horizontal-line';
import { HtmlEmbed } from '@ckeditor/ckeditor5-html-embed';
import { Image, ImageInsertViaUrl } from '@ckeditor/ckeditor5-image';
import { MediaEmbed } from '@ckeditor/ckeditor5-media-embed';
import { PageBreak } from '@ckeditor/ckeditor5-page-break';
import { Heading } from '@ckeditor/ckeditor5-heading';
import { Indent } from '@ckeditor/ckeditor5-indent';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { SourceEditing } from '@ckeditor/ckeditor5-source-editing';
import { Table, TableToolbar } from '@ckeditor/ckeditor5-table';

import { List } from '../src/list.js';
import { ListProperties } from '../src/listproperties.js';

declare global {
	interface Window { editor: any }
}

declare const CKEditorInspector: any;

ClassicEditor
	.create( {
		attachTo: document.querySelector( '#editor' ) as HTMLElement,
		plugins: [
			Autoformat, Essentials, Bold, Italic, Heading, Indent, Paragraph, SourceEditing, Table, TableToolbar, List, ListProperties,
			BlockQuote, CodeBlock, HorizontalLine, HtmlEmbed, Image, ImageInsertViaUrl, MediaEmbed, PageBreak
		],
		toolbar: [
			'sourceEditing', '|',
			'numberedList', 'bulletedList', '|',
			'outdent', 'indent', '|',
			'heading', '|',
			'bold', 'italic', '|',
			'insertTable', 'blockQuote', 'codeBlock', 'insertImage', 'mediaEmbed', 'horizontalLine', 'pageBreak', 'htmlEmbed', '|',
			'undo', 'redo'
		],
		list: {
			properties: {
				styles: true,
				startIndex: true,
				reversed: true,
				continueNumbering: true
			}
		}
	} )
	.then( editor => {
		const dataElement = document.getElementById( 'editor-data' )!;
		const updateData = () => {
			dataElement.textContent = editor.getData();
		};

		window.editor = editor;
		CKEditorInspector.attach( editor );

		editor.model.document.on( 'change:data', updateData );
		updateData();
	} )
	.catch( err => {
		console.error( err.stack );
	} );
