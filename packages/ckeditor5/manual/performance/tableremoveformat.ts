/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { Essentials } from '@ckeditor/ckeditor5-essentials';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { RemoveFormat } from '@ckeditor/ckeditor5-remove-format';
import { Table, TableCellProperties, TableColumnResize, TableToolbar } from '@ckeditor/ckeditor5-table';

const CELL_STYLE = 'background-color:#ffd9d9;padding:3px;vertical-align:bottom;';

const NESTED_TABLE = createTable( {
	rows: 2,
	columnWidths: [ '70%', '30%' ],
	columns: 2
} );

const timeOutput = document.querySelector( '#remove-format-time' )!;

const contents: Record<string, string> = {
	plain: createTable( { rows: 213, columns: 9 } ),
	widths: createTable( { rows: 213, columns: 9, columnWidths: [ '20%', ...Array( 8 ).fill( '10%' ) ] } ),
	nested: createTable( { rows: 20, columns: 9, columnWidths: [ '20%', ...Array( 8 ).fill( '10%' ) ], cellContent: NESTED_TABLE } )
};

ClassicEditor
	.create( {
		attachTo: document.querySelector( '#editor' ) as HTMLElement,
		plugins: [ Essentials, Paragraph, RemoveFormat, Table, TableCellProperties, TableColumnResize, TableToolbar ],
		toolbar: [ 'removeFormat', '|', 'insertTable', '|', 'undo', 'redo' ],
		table: {
			contentToolbar: [ 'tableColumn', 'tableRow', 'mergeTableCells', 'tableCellProperties' ]
		}
	} )
	.then( editor => {
		// The editor is not exposed as `window.editor`, because CKEditor 5 Inspector would affect the measured time.
		measureRemoveFormat( editor );

		for ( const button of document.querySelectorAll<HTMLButtonElement>( '#test-controls button' ) ) {
			button.addEventListener( 'click', () => loadContent( editor, button.dataset.content! ) );
			button.disabled = false;
		}

		loadContent( editor, 'plain' );
	} )
	.catch( err => {
		console.error( err.stack );
	} );

function loadContent( editor: ClassicEditor, name: string ): void {
	editor.setData( contents[ name ] );

	editor.model.change( writer => {
		writer.setSelection( editor.model.document.getRoot()!.getChild( 0 )!, 'on' );
	} );

	editor.editing.view.focus();

	timeOutput.textContent = 'not run yet';
}

function measureRemoveFormat( editor: ClassicEditor ): void {
	const command = editor.commands.get( 'removeFormat' )!;
	let startTime = 0;

	command.on( 'execute', () => {
		startTime = performance.now();
	}, { priority: 'highest' } );

	command.on( 'execute', () => {
		timeOutput.textContent = `${ Math.round( performance.now() - startTime ) } ms`;
	}, { priority: 'lowest' } );
}

function createTable( { rows, columns, columnWidths = [], cellContent }: {
	rows: number;
	columns: number;
	columnWidths?: Array<string>;
	cellContent?: string;
} ): string {
	const columnGroup = columnWidths.length ?
		`<colgroup>${ columnWidths.map( width => `<col style="width:${ width }">` ).join( '' ) }</colgroup>` :
		'';

	const body = Array.from( { length: rows }, ( _, row ) => {
		const cells = Array.from( { length: columns }, ( _, column ) =>
			`<td style="${ CELL_STYLE }">${ cellContent || `R${ row + 1 }C${ column + 1 }` }</td>`
		);

		return `<tr>${ cells.join( '' ) }</tr>`;
	} );

	return `<table>${ columnGroup }<tbody>${ body.join( '' ) }</tbody></table>`;
}
