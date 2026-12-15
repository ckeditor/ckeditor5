/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, afterEach } from 'vitest';
import { VirtualTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/virtualtesteditor.js';
import { _getModelData } from '@ckeditor/ckeditor5-engine';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { TableEditing } from '@ckeditor/ckeditor5-table';
import { Typing, AutoCapitalization } from '@ckeditor/ckeditor5-typing';
import { ClipboardPipeline } from '@ckeditor/ckeditor5-clipboard';

import { RestrictedEditingModeEditing } from '../../src/restrictededitingmodeediting.js';

describe( 'RestrictedEditingModeEditing AutoCapitalization integration', () => {
	let editor, model;

	afterEach( async () => {
		await editor?.destroy();
		editor = null;
	} );

	it( 'should capitalize in an inline exception and keep the exception around the word', async () => {
		await createEditor();

		editor.setData( '<p>foo</p><p><span class="restricted-editing-exception">x</span></p>' );

		const paragraph = model.document.getRoot().getChild( 1 );

		model.change( writer => {
			writer.setSelection( writer.createRangeIn( paragraph ) );
		} );

		type( 'apple ' );

		const markerRange = [ ...model.markers.getMarkersGroup( 'restrictedEditingException' ) ][ 0 ].getRange();

		expect( _getModelData( model, { withoutSelection: true } ) ).toBe( '<paragraph>foo</paragraph><paragraph>Apple </paragraph>' );
		expect( markerRange.start.path ).toEqual( [ 1, 0 ] );
		expect( markerRange.end.path ).toEqual( [ 1, 6 ] );
	} );

	it( 'should not capitalize in a block exception in a content table cell with the `contentTableCells` exception', async () => {
		await createEditor( { typing: { autoCapitalization: { exceptions: [ 'contentTableCells' ] } } } );

		editor.setData(
			'<figure class="table"><table><tbody><tr><td>' +
				'<div class="restricted-editing-exception"><p>&nbsp;</p></div>' +
			'</td></tr></tbody></table></figure>'
		);

		const paragraph = model.document.getRoot().getNodeByPath( [ 0, 0, 0, 0, 0 ] );

		model.change( writer => {
			writer.setSelection( writer.createRangeIn( paragraph ) );
		} );

		type( 'apple ' );

		expect( paragraph.getChild( 0 ).data ).toBe( 'apple ' );
	} );

	async function createEditor( config = {} ) {
		editor = await VirtualTestEditor.create( {
			plugins: [ Paragraph, TableEditing, Typing, ClipboardPipeline, RestrictedEditingModeEditing, AutoCapitalization ],
			...config
		} );

		model = editor.model;
	}

	function type( text ) {
		for ( const character of text ) {
			editor.execute( 'insertText', { text: character } );
		}
	}
} );
