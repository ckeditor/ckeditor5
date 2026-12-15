/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ModelTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/modeltesteditor.js';
import { VirtualTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/virtualtesteditor.js';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { _setModelData, _getModelData } from '@ckeditor/ckeditor5-engine';
import { CKEditorError } from '@ckeditor/ckeditor5-utils';
import { expectToThrowCKEditorError } from '@ckeditor/ckeditor5-utils/tests/_utils/utils.js';
import { BoldEditing, ItalicEditing } from '@ckeditor/ckeditor5-basic-styles';
import { AlignmentEditing } from '@ckeditor/ckeditor5-alignment';
import { LinkEditing } from '@ckeditor/ckeditor5-link';

import { TableSelection } from '../src/tableselection.js';
import { TableEditing } from '../src/tableediting.js';
import { TableUtils } from '../src/tableutils.js';
import { TableColumnResize } from '../src/tablecolumnresize.js';
import { TableCellPropertiesEditing } from '../src/tablecellproperties/tablecellpropertiesediting.js';

import { modelTable } from './_utils/utils.js';
import { TableWalker } from '../src/tablewalker.js';

describe( 'TableUtils', () => {
	let editor, model, root, tableUtils;

	beforeEach( async () => {
		editor = await ModelTestEditor.create( {
			plugins: [ Paragraph, TableEditing, TableUtils, TableColumnResize ],
			table: {
				enableFooters: true
			}
		} );

		model = editor.model;
		root = model.document.getRoot( 'main' );
		tableUtils = editor.plugins.get( 'TableUtils' );

		model.schema.register( 'foo', {
			allowIn: 'table',
			allowContentOf: '$block',
			isLimit: true
		} );
		editor.conversion.elementToElement( {
			view: 'foo',
			model: 'foo'
		} );
	} );

	afterEach( () => {
		return editor.destroy();
	} );

	describe( '#pluginName', () => {
		it( 'should provide plugin name', () => {
			expect( TableUtils.pluginName ).toEqual( 'TableUtils' );
		} );

		it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
			expect( TableUtils.isOfficialPlugin ).toBe( true );
		} );

		it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
			expect( TableUtils.isPremiumPlugin ).toBe( false );
		} );
	} );

	describe( 'getCellLocation()', () => {
		it( 'should return proper table cell location', () => {
			_setModelData( model, modelTable( [
				[ { rowspan: 2, colspan: 2, contents: '00[]' }, '02' ],
				[ '12' ]
			] ) );

			expect( tableUtils.getCellLocation( root.getNodeByPath( [ 0, 0, 0 ] ) ) ).toEqual( { row: 0, column: 0 } );
			expect( tableUtils.getCellLocation( root.getNodeByPath( [ 0, 0, 1 ] ) ) ).toEqual( { row: 0, column: 2 } );
			expect( tableUtils.getCellLocation( root.getNodeByPath( [ 0, 1, 0 ] ) ) ).toEqual( { row: 1, column: 2 } );
		} );
	} );

	describe( 'insertRows()', () => {
		it( 'should be decorated', () => {
			const spy = vi.fn();

			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			tableUtils.on( 'insertRows', spy );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12' ],
				[ '', '' ],
				[ '21', '22' ]
			] ) );

			expect( spy ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'should insert row in given table at given index', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12' ],
				[ '', '' ],
				[ '21', '22' ]
			] ) );
		} );

		it( 'should insert row in given table at default index', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ) );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );
		} );

		it( 'should update table heading rows attribute when inserting row in headings section', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ],
				[ '31', '32' ]
			], { headingRows: 2 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12' ],
				[ '', '' ],
				[ '21', '22' ],
				[ '31', '32' ]
			], { headingRows: 3 } ) );
		} );

		it( 'should not update table heading rows attribute when inserting row after headings section', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ],
				[ '31', '32' ]
			], { headingRows: 2 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 2 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ],
				[ '', '' ],
				[ '31', '32' ]
			], { headingRows: 2 } ) );
		} );

		it( 'should expand rowspan of a cell that overlaps inserted rows', () => {
			// +----+----+----+----+
			// | 00      | 02 | 03 |
			// +----+----+----+----+ <-- heading rows
			// | 10      | 12 | 13 |
			// +         +----+----+
			// |         | 22 | 23 |
			// +----+----+----+----+
			//                     ^-- heading columns
			_setModelData( model, modelTable( [
				[ { contents: '00', colspan: 2 }, '02', '03' ],
				[ { contents: '10[]', colspan: 2, rowspan: 2 }, '12', '13' ],
				[ '22', '23' ]
			], { headingColumns: 3, headingRows: 1 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 2, rows: 3 } );

			// +----+----+----+----+
			// | 00      | 02 | 03 |
			// +----+----+----+----+ <-- heading rows
			// | 10      | 12 | 13 |
			// +         +----+----+
			// |         |    |    |
			// +         +----+----+
			// |         |    |    |
			// +         +----+----+
			// |         |    |    |
			// +         +----+----+
			// |         | 22 | 23 |
			// +----+----+----+----+
			//                     ^-- heading columns
			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', colspan: 2 }, '02', '03' ],
				[ { contents: '10[]', colspan: 2, rowspan: 5 }, '12', '13' ],
				[ '', '' ],
				[ '', '' ],
				[ '', '' ],
				[ '22', '23' ]
			], { headingColumns: 3, headingRows: 1 } ) );
		} );

		it( 'should not expand rowspan of a cell that does not overlaps inserted rows', () => {
			// +----+----+----+
			// | 00 | 01 | 02 |
			// +    +----+----+
			// |    | 11 | 12 |
			// +----+----+----+ <-- heading rows
			// | 20 | 21 | 22 |
			// +----+----+----+
			_setModelData( model, modelTable( [
				[ { contents: '00', rowspan: 2 }, '01', '02' ],
				[ '11[]', '12' ],
				[ '20', '21', '22' ]
			], { headingRows: 2 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 2, rows: 3 } );

			// +----+----+----+
			// | 00 | 01 | 02 |
			// +    +----+----+
			// |    | 11 | 12 |
			// +----+----+----+ <-- heading rows
			// |    |    |    |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+
			// | 20 | 21 | 22 |
			// +----+----+----+
			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', rowspan: 2 }, '01', '02' ],
				[ '11[]', '12' ],
				[ '', '', '' ],
				[ '', '', '' ],
				[ '', '', '' ],
				[ '20', '21', '22' ]
			], { headingRows: 2 } ) );
		} );

		it( 'should properly calculate columns if next row has colspans', () => {
			// +----+----+----+
			// | 00 | 01 | 02 |
			// +    +----+----+
			// |    | 11 | 12 |
			// +----+----+----+ <-- heading rows
			// | 20           |
			// +----+----+----+
			_setModelData( model, modelTable( [
				[ { contents: '00', rowspan: 2 }, '01', '02' ],
				[ '11[]', '12' ],
				[ { contents: '20', colspan: 3 } ]
			], { headingRows: 2 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 2, rows: 3 } );

			// +----+----+----+
			// | 00 | 01 | 02 |
			// +    +----+----+
			// |    | 11 | 12 |
			// +----+----+----+ <-- heading rows
			// |    |    |    |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+
			// | 20           |
			// +----+----+----+
			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', rowspan: 2 }, '01', '02' ],
				[ '11[]', '12' ],
				[ '', '', '' ],
				[ '', '', '' ],
				[ '', '', '' ],
				[ { contents: '20', colspan: 3 } ]
			], { headingRows: 2 } ) );
		} );

		it( 'should update table footer rows attribute when inserting row in footer section', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ],
				[ '31', '32' ]
			], { footerRows: 2 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 2 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ],
				[ '', '' ],
				[ '31', '32' ]
			], { footerRows: 3 } ) );
		} );

		it( 'should not update table footer rows attribute when inserting row before footer section', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ],
				[ '31', '32' ]
			], { footerRows: 2 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12' ],
				[ '', '' ],
				[ '21', '22' ],
				[ '31', '32' ]
			], { footerRows: 2 } ) );
		} );

		it( 'should expand rowspan of a cell that overlaps inserted rows (footer)', () => {
			// +----+----+----+----+
			// | 00      | 02 | 03 |
			// +         +----+----+
			// |         | 12 | 13 |
			// +----+----+----+----+ <-- footer rows begin
			// | 10      | 22 | 23 |
			// +----+----+----+----+
			//                     ^-- heading columns
			_setModelData( model, modelTable( [
				[ { contents: '00', colspan: 2, rowspan: 2 }, '02', '03' ],
				[ '12', '13' ],
				[ { contents: '10[]', colspan: 2 }, '22', '23' ]
			], { headingColumns: 3, footerRows: 1 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1, rows: 3 } );

			// +----+----+----+----+
			// | 00      | 02 | 03 |
			// +         +----+----+
			// |         |    |    |
			// +         +----+----+
			// |         |    |    |
			// +         +----+----+
			// |         |    |    |
			// +         +----+----+
			// |         | 12 | 13 |
			// +----+----+----+----+ <-- footer rows begin
			// | 10      | 22 | 23 |
			// +----+----+----+----+
			//                     ^-- heading columns
			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', colspan: 2, rowspan: 5 }, '02', '03' ],
				[ '', '' ],
				[ '', '' ],
				[ '', '' ],
				[ '12', '13' ],
				[ { contents: '10[]', colspan: 2 }, '22', '23' ]
			], { headingColumns: 3, footerRows: 1 } ) );
		} );

		it( 'should not expand rowspan of a cell that does not overlap inserted rows (footer)', () => {
			// +----+----+----+
			// | 00 | 01 | 02 |
			// +----+----+----+ <-- footer rows begin
			// | 10 | 11 | 12 |
			// +    +----+----+
			// |    | 21 | 22 |
			// +----+----+----+
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ { contents: '10[]', rowspan: 2 }, '11', '12' ],
				[ '21', '22' ]
			], { footerRows: 2 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1, rows: 3 } );

			// +----+----+----+
			// | 00 | 01 | 02 |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+ <-- footer rows begin
			// | 10 | 11 | 12 |
			// +    +----+----+
			// |    | 21 | 22 |
			// +----+----+----+
			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01', '02' ],
				[ '', '', '' ],
				[ '', '', '' ],
				[ '', '', '' ],
				[ { contents: '10[]', rowspan: 2 }, '11', '12' ],
				[ '21', '22' ]
			], { footerRows: 2 } ) );
		} );

		it( 'should properly calculate columns if previous row has colspans', () => {
			// +----+----+----+
			// | 00           |
			// +----+----+----+ <-- footer rows begin
			// | 10 | 11 | 12 |
			// +    +----+----+
			// |    | 21 | 22 |
			// +----+----+----+
			_setModelData( model, modelTable( [
				[ { contents: '00[]', colspan: 3 } ],
				[ { contents: '10', rowspan: 2 }, '11', '12' ],
				[ '21', '22' ]
			], { footerRows: 2 } ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1, rows: 3 } );

			// +----+----+----+
			// | 00           |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+
			// |    |    |    |
			// +----+----+----+ <-- footer rows begin
			// | 10 | 11 | 12 |
			// +    +----+----+
			// |    | 21 | 22 |
			// +----+----+----+
			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { contents: '00[]', colspan: 3 } ],
				[ '', '', '' ],
				[ '', '', '' ],
				[ '', '', '' ],
				[ { contents: '10', rowspan: 2 }, '11', '12' ],
				[ '21', '22' ]
			], { footerRows: 2 } ) );
		} );

		it( 'should insert rows at the end of a table', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 2, rows: 3 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ],
				[ '', '' ],
				[ '', '' ],
				[ '', '' ]
			] ) );
		} );

		it( 'should throw error when options.at is larger than the amount of rows in the table', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			expect(
				() => tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 3, rows: 3 } )
			).to.throw(
				CKEditorError,
				'tableutils-insertrows-insert-out-of-range'
			);

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );
		} );

		it( 'should insert rows into a table with a non-row element', () => {
			_setModelData( model,
				'<table>' +
					'<tableRow>' +
						'<tableCell><paragraph>00</paragraph></tableCell>' +
						'<tableCell><paragraph>01</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell><paragraph>[]10</paragraph></tableCell>' +
						'<tableCell><paragraph>11</paragraph></tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>'
			);

			tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 2, rows: 3 } );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<table>' +
					'<tableRow>' +
						'<tableCell><paragraph>00</paragraph></tableCell>' +
						'<tableCell><paragraph>01</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell><paragraph>[]10</paragraph></tableCell>' +
						'<tableCell><paragraph>11</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>'
			);
		} );

		describe( 'with copyStructureFrom enabled', () => {
			beforeEach( () => {
				// +----+----+----+----+----+----+
				// | 00 | 01      | 03 | 04 | 05 |
				// +----+         +    +----+----+
				// | 10 |         |    | 14      |
				// +----+----+----+----+----+----+
				_setModelData( model, modelTable( [
					[ '00', { contents: '01', colspan: 2, rowspan: 2 }, { contents: '03', rowspan: 2 }, '04', '05' ],
					[ '10', { contents: '14', colspan: 2 } ]
				] ) );
			} );

			it( 'should copy structure from the first row', () => {
				tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 0, rows: 1, copyStructureFromAbove: false } );

				// +----+----+----+----+----+----+
				// |    |         |    |    |    |
				// +----+----+----+----+----+----+
				// | 00 | 01      | 03 | 04 | 05 |
				// +----+         +    +----+----+
				// | 10 |         |    | 14      |
				// +----+----+----+----+----+----+
				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '', { contents: '', colspan: 2 }, '', '', '' ],
					[ '00', { contents: '01', colspan: 2, rowspan: 2 }, { contents: '03', rowspan: 2 }, '04', '05' ],
					[ '10', { contents: '14', colspan: 2 } ]
				] ) );
			} );

			it( 'should copy structure from the first row and properly handle row-spanned cells', () => {
				tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1, rows: 1, copyStructureFromAbove: true } );

				// +----+----+----+----+----+----+
				// | 00 | 01      | 03 | 04 | 05 |
				// +----+         +    +----+----+
				// |    |         |    |    |    |
				// +----+         +    +----+----+
				// | 10 |         |    | 14      |
				// +----+----+----+----+----+----+
				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', { contents: '01', colspan: 2, rowspan: 3 }, { contents: '03', rowspan: 3 }, '04', '05' ],
					[ '', '', '' ],
					[ '10', { contents: '14', colspan: 2 } ]
				] ) );
			} );

			it( 'should copy structure from the last row', () => {
				tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 2, rows: 1, copyStructureFromAbove: true } );

				// +----+----+----+----+----+----+
				// | 00 | 01      | 03 | 04 | 05 |
				// +----+         +    +----+----+
				// | 10 |         |    | 14      |
				// +----+----+----+----+----+----+
				// |    |         |    |         |
				// +----+----+----+----+----+----+
				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', { contents: '01', colspan: 2, rowspan: 2 }, { contents: '03', rowspan: 2 }, '04', '05' ],
					[ '10', { contents: '14', colspan: 2 } ],
					[ '', { contents: '', colspan: 2 }, '', { contents: '', colspan: 2 } ]
				] ) );
			} );

			it( 'should copy structure from the last row and properly handle row-spanned cells', () => {
				tableUtils.insertRows( root.getNodeByPath( [ 0 ] ), { at: 1, rows: 1, copyStructureFromAbove: false } );

				// +----+----+----+----+----+----+
				// | 00 | 01      | 03 | 04 | 05 |
				// +----+         +    +----+----+
				// |    |         |    |         |
				// +----+         +    +----+----+
				// | 10 |         |    | 14      |
				// +----+----+----+----+----+----+
				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', { contents: '01', colspan: 2, rowspan: 3 }, { contents: '03', rowspan: 3 }, '04', '05' ],
					[ '', { contents: '', colspan: 2 } ],
					[ '10', { contents: '14', colspan: 2 } ]
				] ) );
			} );
		} );
	} );

	describe( 'insertColumns()', () => {
		it( 'should be decorated', () => {
			const spy = vi.fn();

			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			tableUtils.on( 'insertColumns', spy );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '', '12' ],
				[ '21', '', '22' ]
			] ) );

			expect( spy ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'should insert column in given table at given index', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '', '12' ],
				[ '21', '', '22' ]
			] ) );
		} );

		it( 'should insert column in given table with default values', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ) );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '', '11[]', '12' ],
				[ '', '21', '22' ]
			] ) );
		} );

		it( 'should insert column in given table at default index', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ]
			] ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ) );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '', '11[]', '12' ],
				[ '', '21', '22' ]
			] ) );
		} );

		it( 'should insert columns at the end of a row', () => {
			_setModelData( model, modelTable( [
				[ '00[]', '01' ],
				[ { colspan: 2, contents: '10' } ],
				[ '20', { rowspan: 2, contents: '21' } ],
				[ '30' ]
			] ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 2, columns: 2 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00[]', '01', '', '' ],
				[ { colspan: 2, contents: '10' }, '', '' ],
				[ '20', { rowspan: 2, contents: '21' }, '', '' ],
				[ '30', '', '' ]
			] ) );
		} );

		it( 'should insert columns at the beginning of a row', () => {
			_setModelData( model, modelTable( [
				[ '00[]', '01' ],
				[ { colspan: 2, contents: '10' } ],
				[ '20', { rowspan: 2, contents: '21' } ],
				[ { rowspan: 2, contents: '30' } ],
				[ '41' ]
			] ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 0, columns: 2 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '', '', '00[]', '01' ],
				[ '', '', { colspan: 2, contents: '10' } ],
				[ '', '', '20', { rowspan: 2, contents: '21' } ],
				[ '', '', { rowspan: 2, contents: '30' } ],
				[ '', '', '41' ]
			] ) );
		} );

		it( 'should properly insert column at beginning of row-col-spanned cell', () => {
			_setModelData( model, modelTable( [
				[ '11', '12', '13' ],
				[ '21', { colspan: 2, rowspan: 2, contents: '22[]' } ],
				[ '31' ],
				[ '41', '42', '43' ]
			] ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 1, columns: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11', '', '12', '13' ],
				[ '21', '', { colspan: 2, rowspan: 2, contents: '22[]' } ],
				[ '31', '' ],
				[ '41', '', '42', '43' ]
			] ) );
		} );

		it( 'should update table heading columns attribute when inserting column in headings section', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12' ],
				[ '21', '22' ],
				[ '31', '32' ]
			], { headingColumns: 2 } ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '', '12' ],
				[ '21', '', '22' ],
				[ '31', '', '32' ]
			], { headingColumns: 3 } ) );
		} );

		it( 'should not update table heading columns attribute when inserting column after headings section', () => {
			_setModelData( model, modelTable( [
				[ '11[]', '12', '13' ],
				[ '21', '22', '23' ],
				[ '31', '32', '33' ]
			], { headingColumns: 2 } ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 2 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '11[]', '12', '', '13' ],
				[ '21', '22', '', '23' ],
				[ '31', '32', '', '33' ]
			], { headingColumns: 2 } ) );
		} );

		it( 'should expand spanned columns', () => {
			_setModelData( model, modelTable( [
				[ '00[]', '01' ],
				[ { colspan: 2, contents: '10' } ],
				[ '20', '21' ]
			], { headingColumns: 2 } ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00[]', '', '01' ],
				[ { colspan: 3, contents: '10' } ],
				[ '20', '', '21' ]
			], { headingColumns: 3 } ) );
		} );

		it( 'should skip wide spanned columns', () => {
			// +----+----+----+----+----+----+
			// | 00 | 01 | 02 | 03 | 04 | 05 |
			// +----+----+----+----+----+----+
			// | 10 | 11 | 12      | 14 | 15 |
			// +----+----+----+----+----+----+
			// | 20                | 24      |
			// +----+----+----+----+----+----+
			//                     ^-- heading columns
			_setModelData( model, modelTable( [
				[ '00', '01[]', '02', '03', '04', '05' ],
				[ '10', '11', { contents: '12', colspan: 2 }, '14', '15' ],
				[ { contents: '20', colspan: 4 }, { contents: '24', colspan: 2 } ]
			], { headingColumns: 4 } ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 2, columns: 2 } );

			// +----+----+----+----+----+----+----+----+
			// | 00 | 01 |    |    | 02 | 03 | 04 | 05 |
			// +----+----+----+----+----+----+----+----+
			// | 10 | 11 |    |    | 12      | 14 | 15 |
			// +----+----+----+----+----+----+----+----+
			// | 20                          | 24      |
			// +----+----+----+----+----+----+----+----+
			//                               ^-- heading columns
			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01[]', '', '', '02', '03', '04', '05' ],
				[ '10', '11', '', '', { contents: '12', colspan: 2 }, '14', '15' ],
				[ { contents: '20', colspan: 6 }, { contents: '24', colspan: 2 } ]
			], { headingColumns: 6 } ) );
		} );

		it( 'should skip row & column spanned cells', () => {
			// +----+----+----+
			// | 00      | 02 |
			// +         +----+
			// |         | 12 |
			// +----+----+----+
			// | 20 | 21 | 22 |
			// +----+----+----+
			_setModelData( model, modelTable( [
				[ { colspan: 2, rowspan: 2, contents: '00[]' }, '02' ],
				[ '12' ],
				[ '20', '21', '22' ]
			], { headingColumns: 2 } ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 1, columns: 2 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { colspan: 4, rowspan: 2, contents: '00[]' }, '02' ],
				[ '12' ],
				[ '20', '', '', '21', '22' ]
			], { headingColumns: 4 } ) );
		} );

		it( 'should properly insert column while table has row-spanned cells', () => {
			_setModelData( model, modelTable( [
				[ { rowspan: 4, contents: '00[]' }, { rowspan: 2, contents: '01' }, '02' ],
				[ '12' ],
				[ { rowspan: 2, contents: '21' }, '22' ],
				[ '32' ]
			], { headingColumns: 2 } ) );

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 1, columns: 1 } );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { rowspan: 4, contents: '00[]' }, '', { rowspan: 2, contents: '01' }, '02' ],
				[ '', '12' ],
				[ '', { rowspan: 2, contents: '21' }, '22' ],
				[ '', '32' ]
			], { headingColumns: 3 } ) );
		} );

		it( 'should ignore table element that is not a row', () => {
			_setModelData( model,
				'<table>' +
					'<tableRow>' +
						'<tableCell><paragraph>11[]</paragraph></tableCell>' +
						'<tableCell><paragraph>12</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell><paragraph>21</paragraph></tableCell>' +
						'<tableCell><paragraph>22</paragraph></tableCell>' +
					'</tableRow>' +
					'<foo>Bar</foo>' +
				'</table>'
			);

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 0 } );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<table>' +
					'<tableRow>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
						'<tableCell>' +
							'<paragraph>11[]</paragraph>' +
						'</tableCell>' +
						'<tableCell>' +
							'<paragraph>12</paragraph>' +
						'</tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
						'<tableCell>' +
							'<paragraph>21</paragraph>' +
						'</tableCell>' +
						'<tableCell>' +
							'<paragraph>22</paragraph>' +
						'</tableCell>' +
					'</tableRow>' +
					'<foo>Bar</foo>' +
				'</table>'
			);
		} );

		it( 'should insert columns into a table with a non-row element', () => {
			_setModelData( model,
				'<table>' +
					'<tableRow>' +
						'<tableCell><paragraph>00</paragraph></tableCell>' +
						'<tableCell><paragraph>01</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell><paragraph>[]10</paragraph></tableCell>' +
						'<tableCell><paragraph>11</paragraph></tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>'
			);

			tableUtils.insertColumns( root.getNodeByPath( [ 0 ] ), { at: 1, columns: 3 } );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<table>' +
					'<tableRow>' +
						'<tableCell><paragraph>00</paragraph></tableCell>' +
						'<tableCell><paragraph></paragraph></tableCell>' +
						'<tableCell><paragraph></paragraph></tableCell>' +
						'<tableCell><paragraph></paragraph></tableCell>' +
						'<tableCell><paragraph>01</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell><paragraph>[]10</paragraph></tableCell>' +
						'<tableCell><paragraph></paragraph></tableCell>' +
						'<tableCell><paragraph></paragraph></tableCell>' +
						'<tableCell><paragraph></paragraph></tableCell>' +
						'<tableCell><paragraph>11</paragraph></tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>'
			);
		} );
	} );

	describe( 'splitCellVertically()', () => {
		it( 'should split table cell to given table cells number', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '[]11', '12' ],
				[ '20', { colspan: 2, contents: '21' } ],
				[ { colspan: 2, contents: '30' }, '32' ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 1 ] ), 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', { colspan: 3, contents: '01' }, '02' ],
				[ '10', '[]11', '', '', '12' ],
				[ '20', { colspan: 4, contents: '21' } ],
				[ { colspan: 4, contents: '30' }, '32' ]
			] ) );
		} );

		it( 'should split table cell for two table cells as a default', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '[]11', '12' ],
				[ '20', { colspan: 2, contents: '21' } ],
				[ { colspan: 2, contents: '30' }, '32' ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 1 ] ) );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', { colspan: 2, contents: '01' }, '02' ],
				[ '10', '[]11', '', '12' ],
				[ '20', { colspan: 3, contents: '21' } ],
				[ { colspan: 3, contents: '30' }, '32' ]
			] ) );
		} );

		it( 'should split table cell if split is equal to colspan', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ],
				[ '20', { colspan: 2, contents: '21[]' } ],
				[ { colspan: 2, contents: '30' }, '32' ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 2, 1 ] ), 2 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ],
				[ '20', '21[]', '' ],
				[ { colspan: 2, contents: '30' }, '32' ]
			] ) );
		} );

		it( 'should properly split table cell if split is uneven', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ { colspan: 3, contents: '10[]' } ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 0 ] ), 2 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01', '02' ],
				[ { colspan: 2, contents: '10[]' }, '' ]
			] ) );
		} );

		it( 'should properly set colspan of inserted cells', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02', '03' ],
				[ { colspan: 4, contents: '10[]' } ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 0 ] ), 2 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01', '02', '03' ],
				[ { colspan: 2, contents: '10[]' }, { colspan: 2, contents: '' } ]
			] ) );
		} );

		it( 'should keep rowspan attribute for newly inserted cells', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02', '03', '04', '05' ],
				[ { colspan: 5, rowspan: 2, contents: '10[]' }, '15' ],
				[ '25' ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 0 ] ), 2 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01', '02', '03', '04', '05' ],
				[ { colspan: 3, rowspan: 2, contents: '10[]' }, { colspan: 2, rowspan: 2, contents: '' }, '15' ],
				[ '25' ]
			] ) );
		} );

		it( 'should keep rowspan attribute of for newly inserted cells if number of cells is bigger then curren colspan', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ { colspan: 2, rowspan: 2, contents: '10[]' }, '12' ],
				[ '22' ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 0 ] ), 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { colspan: 2, contents: '00' }, '01', '02' ],
				[ { rowspan: 2, contents: '10[]' }, { rowspan: 2, contents: '' }, { rowspan: 2, contents: '' }, '12' ],
				[ '22' ]
			] ) );
		} );

		it( 'should properly break a cell if it has colspan and number of created cells is bigger then colspan', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02', '03' ],
				[ { colspan: 4, contents: '10[]' } ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 0 ] ), 6 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { colspan: 3, contents: '00' }, '01', '02', '03' ],
				[ '10[]', '', '', '', '', '' ]
			] ) );
		} );

		it( 'should update heading columns is split cell is in heading section', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10[]', '11' ]
			], { headingColumns: 1 } ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 0 ] ), 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { colspan: 3, contents: '00' }, '01' ],
				[ '10[]', '', '', '11' ]
			], { headingColumns: 3 } ) );
		} );

		it( 'should split table cell from a footer section', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ],
				[ '20[]', '21', '22' ]
			], { footerRows: 1 } ) );

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 2, 0 ] ), 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ],
				[ '20[]', { rowspan: 3, contents: '21' }, { rowspan: 3, contents: '22' } ],
				[ '' ],
				[ '' ]
			], { footerRows: 3 } ) );
		} );

		it( 'should split cells in a table with a non-row element', () => {
			_setModelData( model,
				'<table>' +
					'<tableRow>' +
						'<tableCell><paragraph>00</paragraph></tableCell>' +
						'<tableCell><paragraph>01</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell><paragraph>[]10</paragraph></tableCell>' +
						'<tableCell><paragraph>11</paragraph></tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>'
			);

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 1, 0 ] ), 3 );

			expect( _getModelData( model ) ).toEqualMarkup(
				'<table>' +
					'<tableRow>' +
						'<tableCell colspan="3"><paragraph>00</paragraph></tableCell>' +
						'<tableCell><paragraph>01</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell><paragraph>[]10</paragraph></tableCell>' +
						'<tableCell><paragraph></paragraph></tableCell>' +
						'<tableCell><paragraph></paragraph></tableCell>' +
						'<tableCell><paragraph>11</paragraph></tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>'
			);
		} );
	} );

	describe( 'splitCellHorizontally()', () => {
		it( 'should split table cell to default table cells number', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '[]11', '12' ],
				[ '20', '21', '22' ]
			] ) );

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 1, 1 ] ) );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01', '02' ],
				[ { rowspan: 2, contents: '10' }, '[]11', { rowspan: 2, contents: '12' } ],
				[ '' ],
				[ '20', '21', '22' ]
			] ) );
		} );

		it( 'should split table cell to given table cells number', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '[]11', '12' ],
				[ '20', '21', '22' ]
			] ) );

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 1, 1 ] ), 4 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01', '02' ],
				[ { rowspan: 4, contents: '10' }, '[]11', { rowspan: 4, contents: '12' } ],
				[ '' ],
				[ '' ],
				[ '' ],
				[ '20', '21', '22' ]
			] ) );
		} );

		it( 'should properly update row-spanned cells overlapping selected cell', () => {
			_setModelData( model, modelTable( [
				[ { rowspan: 2, contents: '00' }, '01', { rowspan: 3, contents: '02' } ],
				[ '[]11' ],
				[ '20', '21' ]
			] ) );

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 1, 0 ] ), 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { rowspan: 4, contents: '00' }, '01', { rowspan: 5, contents: '02' } ],
				[ '[]11' ],
				[ '' ],
				[ '' ],
				[ '20', '21' ]
			] ) );
		} );

		it( 'should split row-spanned cell', () => {
			_setModelData( model, modelTable( [
				[ '00', { rowspan: 2, contents: '01[]' } ],
				[ '10' ],
				[ '20', '21' ]
			] ) );

			const tableCell = root.getNodeByPath( [ 0, 0, 1 ] );

			tableUtils.splitCellHorizontally( tableCell, 2 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', '01[]' ],
				[ '10', '' ],
				[ '20', '21' ]
			] ) );
		} );

		it( 'should copy colspan while splitting row-spanned cell', () => {
			_setModelData( model, modelTable( [
				[ '00', { rowspan: 2, colspan: 2, contents: '01[]' } ],
				[ '10' ],
				[ '20', '21', '22' ]
			] ) );

			const tableCell = root.getNodeByPath( [ 0, 0, 1 ] );

			tableUtils.splitCellHorizontally( tableCell, 2 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', { colspan: 2, contents: '01[]' } ],
				[ '10', { colspan: 2, contents: '' } ],
				[ '20', '21', '22' ]
			] ) );
		} );

		it( 'should properly split large table in two parts with odd amount of rows', () => {
			_setModelData( model, modelTable( [
				[ '00', { rowspan: 7, contents: '01[]' } ],
				[ '10' ],
				[ '20' ],
				[ '30' ],
				[ '40' ],
				[ '50' ],
				[ '60' ]
			] ) );

			const tableCell = root.getNodeByPath( [ 0, 0, 1 ] );

			tableUtils.splitCellHorizontally( tableCell, 2 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', { rowspan: 4, contents: '01[]' } ],
				[ '10' ],
				[ '20' ],
				[ '30' ],
				[ '40', { rowspan: 3, contents: '' } ],
				[ '50' ],
				[ '60' ]
			] ) );
		} );

		it( 'should not insert or modify rest of cells when splitting larger table rowspan with 7 cells', () => {
			_setModelData( model, modelTable( [
				[ { rowspan: 2, contents: '00' }, { colspan: 2, contents: '01' }, { colspan: 2, contents: '02' } ],
				[ '10', '11', '12', '13' ],
				[ { rowspan: 9, contents: '20[]' }, '21', '22', '23', '24' ],
				[ '30', '31', '32', '33' ],
				[ '40', '41', '42', '43' ],
				[ '50', '51', '52', '53' ],
				[ '60', '61', '62', '63' ],
				[ '70', '71', '72', '73' ],
				[ '80', '81', '82', '83' ],
				[ '90', '91', '92', '93' ],
				[ 'A0', 'A1', 'A2', 'A3' ],
				[ { colspan: 5, contents: 'B0' } ]
			] ) );

			const tableCell = root.getNodeByPath( [ 0, 2, 0 ] );

			tableUtils.splitCellHorizontally( tableCell, 2 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { rowspan: 2, contents: '00' }, { colspan: 2, contents: '01' }, { colspan: 2, contents: '02' } ],
				[ '10', '11', '12', '13' ],
				[ { rowspan: 5, contents: '20[]' }, '21', '22', '23', '24' ],
				[ '30', '31', '32', '33' ],
				[ '40', '41', '42', '43' ],
				[ '50', '51', '52', '53' ],
				[ '60', '61', '62', '63' ],
				[ { rowspan: 4, contents: '' }, '70', '71', '72', '73' ],
				[ '80', '81', '82', '83' ],
				[ '90', '91', '92', '93' ],
				[ 'A0', 'A1', 'A2', 'A3' ],
				[ { colspan: 5, contents: 'B0' } ]
			] ) );
		} );

		it( 'should evenly distribute rowspan attribute', () => {
			_setModelData( model, modelTable( [
				[ '00', { rowspan: 7, contents: '01[]' } ],
				[ '10' ],
				[ '20' ],
				[ '30' ],
				[ '40' ],
				[ '50' ],
				[ '60' ],
				[ '70', '71' ]
			] ) );

			const tableCell = root.getNodeByPath( [ 0, 0, 1 ] );

			tableUtils.splitCellHorizontally( tableCell, 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00', { rowspan: 3, contents: '01[]' } ],
				[ '10' ],
				[ '20' ],
				[ '30', { rowspan: 2, contents: '' } ],
				[ '40' ],
				[ '50', { rowspan: 2, contents: '' } ],
				[ '60' ],
				[ '70', '71' ]
			] ) );
		} );

		it( 'should split row-spanned cell and updated other cells rowspan when splitting to bigger number of cells', () => {
			_setModelData( model, modelTable( [
				[ '00', { rowspan: 2, contents: '01[]' } ],
				[ '10' ],
				[ '20', '21' ]
			] ) );

			const tableCell = root.getNodeByPath( [ 0, 0, 1 ] );

			tableUtils.splitCellHorizontally( tableCell, 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { rowspan: 2, contents: '00' }, '01[]' ],
				[ '' ],
				[ '10', '' ],
				[ '20', '21' ]
			] ) );
		} );

		it( 'should split row-spanned & col-spanned cell', () => {
			_setModelData( model, modelTable( [
				[ '00', { colspan: 2, contents: '01[]' } ],
				[ '10', '11', '12' ]
			] ) );

			const tableCell = root.getNodeByPath( [ 0, 0, 1 ] );

			tableUtils.splitCellHorizontally( tableCell, 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ { rowspan: 3, contents: '00' }, { colspan: 2, contents: '01[]' } ],
				[ { colspan: 2, contents: '' } ],
				[ { colspan: 2, contents: '' } ],
				[ '10', '11', '12' ]
			] ) );
		} );

		it( 'should split table cell from a heading section', () => {
			_setModelData( model, modelTable( [
				[ '00[]', '01', '02' ],
				[ '10', '11', '12' ],
				[ '20', '21', '22' ]
			], { headingRows: 1 } ) );

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 0, 0 ] ), 3 );

			expect( _getModelData( model ) ).toEqualMarkup( modelTable( [
				[ '00[]', { rowspan: 3, contents: '01' }, { rowspan: 3, contents: '02' } ],
				[ '' ],
				[ '' ],
				[ '10', '11', '12' ],
				[ '20', '21', '22' ]
			], { headingRows: 3 } ) );
		} );

		it( 'should split cells in a table with a non-row element', () => {
			_setModelData( model,
				'<table>' +
					'<tableRow>' +
						'<tableCell><paragraph>00</paragraph></tableCell>' +
						'<tableCell><paragraph>01</paragraph></tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>'
			);

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 0, 0 ] ), 3 );

			expect( _getModelData( model ) ).toEqualMarkup(
				'[<table>' +
					'<tableRow>' +
						'<tableCell>' +
							'<paragraph>00</paragraph>' +
						'</tableCell>' +
						'<tableCell rowspan="3">' +
							'<paragraph>01</paragraph>' +
						'</tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell>' +
							'<paragraph></paragraph>' +
						'</tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>]'
			);
		} );
	} );

	describe( 'getColumns()', () => {
		it( 'should return proper number of columns', () => {
			_setModelData( model, modelTable( [
				[ '00', { colspan: 3, contents: '01' }, '04' ]
			] ) );

			expect( tableUtils.getColumns( root.getNodeByPath( [ 0 ] ) ) ).toEqual( 5 );
		} );

		it( 'should ignore elements other than tableCell (e.g. $marker elements) when counting', () => {
			_setModelData( model, modelTable( [
				[ '00', '02', '03' ]
			] ) );

			model.change( writer => {
				const markerFakeStartElement = writer.createElement( 'fakeMarkerStart' );
				const markerFakeEndElement = writer.createElement( 'fakeMarkerEnd' );

				writer.insert( markerFakeStartElement, writer.createPositionAt( root.getNodeByPath( [ 0, 0 ] ), 0 ) );
				writer.insert( markerFakeEndElement, writer.createPositionAt( root.getNodeByPath( [ 0, 0 ] ), 3 ) );
			} );

			expect( tableUtils.getColumns( root.getNodeByPath( [ 0 ] ) ) ).toEqual( 3 );
		} );

		it( 'should count the columns of the first row when a $marker element precedes it', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ]
			] ) );

			model.change( writer => {
				writer.insert( writer.createElement( '$marker' ), writer.createPositionAt( root.getNodeByPath( [ 0 ] ), 0 ) );
			} );

			expect( tableUtils.getColumns( root.getNodeByPath( [ 0 ] ) ) ).toEqual( 3 );
		} );

		it( 'should return 0 for a table without rows', () => {
			const table = model.change( writer => writer.createElement( 'table' ) );

			expect( tableUtils.getColumns( table ) ).toEqual( 0 );
		} );

		it( 'should return 0 for a table that has only a column group', () => {
			const table = model.change( writer => {
				const table = writer.createElement( 'table' );

				writer.append( writer.createElement( 'tableColumnGroup' ), table );

				return table;
			} );

			expect( tableUtils.getColumns( table ) ).toEqual( 0 );
		} );
	} );

	describe( 'getRows()', () => {
		it( 'should return proper number of columns for simple table', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			] ) );

			expect( tableUtils.getRows( root.getNodeByPath( [ 0 ] ) ) ).toEqual( 2 );
		} );

		it( 'should return proper number of columns for a table with header', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			], { headingRows: 1 } ) );

			expect( tableUtils.getRows( root.getNodeByPath( [ 0 ] ) ) ).toEqual( 2 );
		} );

		it( 'should return proper number of columns for rowspan table', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ { rowspan: 2, contents: '10' }, '11' ],
				[ '21' ]
			] ) );

			expect( tableUtils.getRows( root.getNodeByPath( [ 0 ] ) ) ).toEqual( 3 );
		} );

		it( 'should return proper number of rows for a table with a non-row element', () => {
			_setModelData( model,
				'<table>' +
					'<tableRow>' +
						'<tableCell><paragraph>00</paragraph></tableCell>' +
						'<tableCell><paragraph>01</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableRow>' +
						'<tableCell><paragraph>[]10</paragraph></tableCell>' +
						'<tableCell><paragraph>11</paragraph></tableCell>' +
					'</tableRow>' +
					'<foo>An extra element</foo>' +
				'</table>'
			);

			expect( tableUtils.getRows( root.getNodeByPath( [ 0 ] ) ) ).toEqual( 2 );
		} );
	} );

	describe( 'removeRows()', () => {
		describe( 'single row', () => {
			it( 'should remove a given row from a table start', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '10', '11' ],
					[ '20', '21' ]
				] ) );
			} );

			it( 'should remove last row', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ]
				] ) );
			} );

			it( 'should change heading rows if removing a heading row', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				], { headingRows: 2 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ],
					[ '20', '21' ]
				], { headingRows: 1 } ) );
			} );

			it( 'should change heading rows if removing a heading row (and cell below is row-spanned)', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', { contents: '11', rowspan: 2 } ],
					[ '20' ]
				], { headingRows: 1 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '10', { contents: '11', rowspan: 2 } ],
					[ '20' ]
				] ) );
			} );

			it( 'should decrease rowspan of table cells from previous rows', () => {
				// +----+----+----+----+----+
				// | 00 | 01 | 02 | 03 | 04 |
				// +----+    +    +    +    +
				// | 10 |    |    |    |    |
				// +----+----+    +    +    +
				// | 20 | 21 |    |    |    |
				// +----+----+----+    +    +
				// | 30 | 31 | 32 |    |    |
				// +----+----+----+----+    +
				// | 40 | 41 | 42 | 43 |    |
				// +----+----+----+----+----+
				// | 50 | 51 | 52 | 53 | 54 |
				// +----+----+----+----+----+
				_setModelData( model, modelTable( [
					[ '00', { contents: '01', rowspan: 2 }, { contents: '02', rowspan: 3 }, { contents: '03', rowspan: 4 },
						{ contents: '04', rowspan: 5 } ],
					[ '10' ],
					[ '20', '21' ],
					[ '30', '31', '32' ],
					[ '40', '41', '42', '43' ],
					[ '50', '51', '52', '53', '54' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1, rows: 1 } );

				// +----+----+----+----+----+
				// | 00 | 01 | 02 | 03 | 04 |
				// +----+----+    +    +    +
				// | 20 | 21 |    |    |    |
				// +----+----+----+    +    +
				// | 30 | 31 | 32 |    |    |
				// +----+----+----+----+    +
				// | 40 | 41 | 42 | 43 |    |
				// +----+----+----+----+----+
				// | 50 | 51 | 52 | 53 | 54 |
				// +----+----+----+----+----+
				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01', { contents: '02', rowspan: 2 }, { contents: '03', rowspan: 3 }, { contents: '04', rowspan: 4 } ],
					[ '20', '21' ],
					[ '30', '31', '32' ],
					[ '40', '41', '42', '43' ],
					[ '50', '51', '52', '53', '54' ]
				] ) );
			} );

			it( 'should decrease rowspan of table cells from previous rows (row-spanned cells on different rows)', () => {
				_setModelData( model, modelTable( [
					[ { rowspan: 4, contents: '00' }, { rowspan: 3, contents: '01' }, { rowspan: 2, contents: '02' }, '03', '04' ],
					[ { rowspan: 2, contents: '13' }, '14' ],
					[ '22', '24' ],
					[ '31', '32', '33', '34' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { rowspan: 3, contents: '00' }, { rowspan: 2, contents: '01' }, { rowspan: 2, contents: '02' }, '03', '04' ],
					[ '13', '14' ],
					[ '31', '32', '33', '34' ]
				] ) );
			} );

			it( 'should move row-spanned cells to a row below removing it\'s row', () => {
				_setModelData( model, modelTable( [
					[ { rowspan: 3, contents: '00' }, { rowspan: 2, contents: '01' }, '02' ],
					[ '12' ],
					[ '21', '22' ],
					[ '30', '31', '32' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { rowspan: 2, contents: '00' }, '01', '12' ],
					[ '21', '22' ],
					[ '30', '31', '32' ]
				] ) );
			} );

			it( 'should move row-spanned cells to a row below removing it\'s row (other cell is overlapping removed row)', () => {
				_setModelData( model, modelTable( [
					[ '00', { rowspan: 3, contents: '01' }, '02', '03', '04' ],
					[ '10', { rowspan: 2, contents: '12' }, '13', '14' ],
					[ '20', '23', '24' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', { rowspan: 2, contents: '01' }, '02', '03', '04' ],
					[ '20', '12', '23', '24' ]
				] ) );
			} );

			it( 'should remove row in a table with a non-row element', () => {
				_setModelData( model,
					'<table>' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell><paragraph>[]10</paragraph></tableCell>' +
							'<tableCell><paragraph>11</paragraph></tableCell>' +
						'</tableRow>' +
						'<foo>An extra element</foo>' +
					'</table>'
				);

				tableUtils.removeRows( root.getChild( 0 ), { at: 1 } );

				expect( _getModelData( model ) ).toEqualMarkup(
					'<table>' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<foo>[]An extra element</foo>' +
					'</table>'
				);
			} );
		} );

		describe( 'many rows', () => {
			it( 'should properly remove middle rows', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ],
					[ '30', '31' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ],
					[ '30', '31' ]
				] ) );
			} );

			it( 'should properly remove tailing rows', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ],
					[ '30', '31' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 2, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ],
					[ '10', '11' ]
				] ) );
			} );

			it( 'should properly remove beginning rows', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ],
					[ '30', '31' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 0, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '20', '21' ],
					[ '30', '31' ]
				] ) );
			} );

			it( 'should support removing multiple headings (removed rows in heading section)', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ],
					[ '30', '31' ]
				], { headingRows: 3 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 0, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '20', '21' ],
					[ '30', '31' ]
				], { headingRows: 1 } ) );
			} );

			it( 'should support removing multiple headings (removed rows in heading and body section)', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ],
					[ '30', '31' ],
					[ '40', '41' ]
				], { headingRows: 3 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1, rows: 3 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ],
					[ '40', '41' ]
				], { headingRows: 1 } ) );
			} );

			it( 'should support removing mixed heading and cell rows', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				], { headingRows: 1 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 0, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '20', '21' ]
				] ) );
			} );

			it( 'should change footer rows if removing a footer row', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				], { footerRows: 2 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ],
					[ '20', '21' ]
				], { footerRows: 1 } ) );
			} );

			it( 'should change footer rows if removing a footer row (and cell above is row-spanned)', () => {
				_setModelData( model, modelTable( [
					[ '00', { contents: '01', rowspan: 2 } ],
					[ '10' ],
					[ '20', '21' ]
				], { footerRows: 1 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', { contents: '01', rowspan: 2 } ],
					[ '10' ]
				] ) );
			} );

			it( 'should support removing multiple footers (removed rows in footer section)', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ],
					[ '30', '31' ]
				], { footerRows: 3 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 2, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ],
					[ '10', '11' ]
				], { footerRows: 1 } ) );
			} );

			it( 'should support removing multiple footers (removed rows in footer and body section)', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ],
					[ '30', '31' ],
					[ '40', '41' ]
				], { footerRows: 3 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1, rows: 3 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ],
					[ '40', '41' ]
				], { footerRows: 1 } ) );
			} );

			it( 'should support removing mixed footer and cell rows', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				], { footerRows: 1 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01' ]
				] ) );
			} );

			it( 'should keep footer rows unchanged if removing a row entirely above the footer section', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				], { footerRows: 1 } ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '10', '11' ],
					[ '20', '21' ]
				], { footerRows: 1 } ) );
			} );

			it( 'should move row-spanned cells to a row after removed rows section', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02', '03' ],
					[ { rowspan: 4, contents: '10' }, { rowspan: 3, contents: '11' }, { rowspan: 2, contents: '12' }, '13' ],
					[ { rowspan: 3, contents: '23' } ],
					[ '32' ],
					[ '41', '42' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '01', '02', '03' ],
					[ { rowspan: 2, contents: '10' }, '11', '32', { rowspan: 2, contents: '23' } ],
					[ '41', '42' ]
				] ) );
			} );

			it( 'should decrease rowspan of table cells from rows before removed rows section', () => {
				_setModelData( model, modelTable( [
					[ { rowspan: 4, contents: '00' }, { rowspan: 3, contents: '01' }, { rowspan: 2, contents: '02' }, '03' ],
					[ '13' ],
					[ '22', '23' ],
					[ '31', '32', '33' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 1, rows: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { rowspan: 2, contents: '00' }, '01', '02', '03' ],
					[ '31', '32', '33' ]
				] ) );
			} );

			it( 'should decrease rowspan of table cells from previous rows', () => {
				// +----+----+----+----+----+
				// | 00 | 01 | 02 | 03 | 04 |
				// +----+    +    +    +    +
				// | 10 |    |    |    |    |
				// +----+----+    +    +    +
				// | 20 | 21 |    |    |    |
				// +----+----+----+    +    +
				// | 30 | 31 | 32 |    |    |
				// +----+----+----+----+    +
				// | 40 | 41 | 42 | 43 |    |
				// +----+----+----+----+----+
				// | 50 | 51 | 52 | 53 | 54 |
				// +----+----+----+----+----+
				_setModelData( model, modelTable( [
					[ '00', { contents: '01', rowspan: 2 }, { contents: '02', rowspan: 3 }, { contents: '03', rowspan: 4 },
						{ contents: '04', rowspan: 5 } ],
					[ '10' ],
					[ '20', '21' ],
					[ '30', '31', '32' ],
					[ '40', '41', '42', '43' ],
					[ '50', '51', '52', '53', '54' ]
				] ) );

				tableUtils.removeRows( root.getChild( 0 ), { at: 2, rows: 2 } );

				// +----+----+----+----+----+
				// | 00 | 01 | 02 | 03 | 04 |
				// +----+    +    +    +    +
				// | 10 |    |    |    |    |
				// +----+----+----+----+    +
				// | 40 | 41 | 42 | 43 |    |
				// +----+----+----+----+----+
				// | 50 | 51 | 52 | 53 | 54 |
				// +----+----+----+----+----+
				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', { contents: '01', rowspan: 2 }, { contents: '02', rowspan: 2 }, { contents: '03', rowspan: 2 },
						{ contents: '04', rowspan: 3 } ],
					[ '10' ],
					[ '40', '41', '42', '43' ],
					[ '50', '51', '52', '53', '54' ]
				] ) );
			} );

			it( 'should re-use batch to create one undo step', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ],
					[ '30', '31' ]
				], { headingRows: 3 } ) );

				const createdBatches = new Set();

				model.on( 'applyOperation', ( evt, args ) => {
					const operation = args[ 0 ];

					createdBatches.add( operation.batch );
				} );

				const batch = model.createBatch();

				tableUtils.removeRows( root.getChild( 0 ), { at: 0, rows: 2, batch } );

				expect( createdBatches.size ).toEqual( 1 );
			} );

			it( 'should throw the error when provided options point to a non-existent rows', () => {
				_setModelData( model,
					'<table>' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell><paragraph>[]10</paragraph></tableCell>' +
							'<tableCell><paragraph>11</paragraph></tableCell>' +
						'</tableRow>' +
					'<foo>An extra element</foo>' +
					'</table>'
				);

				expect(
					() => tableUtils.removeRows( root.getChild( 0 ), { at: 1, rows: 2 } )
				).to.throw(
					CKEditorError,
					'tableutils-removerows-row-index-out-of-range'
				);
			} );
		} );
	} );

	describe( 'removeColumns()', () => {
		describe( 'single row', () => {
			it( 'should remove a given column', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ],
					[ '20', '21', '22' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '02' ],
					[ '10', '12' ],
					[ '20', '22' ]
				] ) );
			} );

			it( 'should remove a given column from a table start', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '01' ],
					[ '11' ],
					[ '21' ]
				] ) );
			} );

			it( 'should change heading columns if removing a heading column', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				], { headingColumns: 2 } ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '01' ],
					[ '11' ],
					[ '21' ]
				], { headingColumns: 1 } ) );
			} );

			it( 'should decrease colspan of table cells from previous column', () => {
				_setModelData( model, modelTable( [
					[ { colspan: 4, contents: '00' }, '04' ],
					[ { colspan: 3, contents: '10' }, '13', '14' ],
					[ { colspan: 2, contents: '20' }, '22', '23', '24' ],
					[ '30', { colspan: 2, contents: '31' }, '33', '34' ],
					[ '40', '41', '42', '43', '44' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { colspan: 3, contents: '00' }, '04' ],
					[ { colspan: 2, contents: '10' }, '13', '14' ],
					[ { colspan: 2, contents: '20' }, '23', '24' ],
					[ '30', '31', '33', '34' ],
					[ '40', '41', '43', '44' ]

				] ) );
			} );

			it( 'should decrease colspan of cells that are on removed column', () => {
				_setModelData( model, modelTable( [
					[ { colspan: 3, contents: '00' }, '03' ],
					[ { colspan: 2, contents: '10' }, '12', '13' ],
					[ '20', '21', '22', '23' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { colspan: 2, contents: '00' }, '03' ],
					[ '10', '12', '13' ],
					[ '21', '22', '23' ]
				] ) );
			} );

			it( 'should remove column with rowspan (first column)', () => {
				_setModelData( model, modelTable( [
					[ { rowspan: 2, contents: '00' }, '01' ],
					[ '11' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '01' ],
					[ '11' ]
				] ) );
			} );

			it( 'should remove column with rowspan (last column)', () => {
				_setModelData( model, modelTable( [
					[ '00', { rowspan: 2, contents: '01' } ],
					[ '10' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00' ],
					[ '10' ]
				] ) );
			} );

			it( 'should remove column if other column is row-spanned (last column)', () => {
				_setModelData( model, modelTable( [
					[ '00', { rowspan: 2, contents: '01' } ],
					[ '10' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '01' ]
				] ) );
			} );

			it( 'should remove column if other column is row-spanned (first column)', () => {
				_setModelData( model, modelTable( [
					[ { rowspan: 2, contents: '00' }, '01' ],
					[ '11' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00' ]
				] ) );
			} );

			it( 'should remove column if removing row with one column - other columns are spanned', () => {
				_setModelData( model, modelTable( [
					[ '00', { rowspan: 2, contents: '01' }, { rowspan: 2, contents: '02' } ],
					[ '10' ],
					[ '20', '21', '22' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '01', '02' ],
					[ '21', '22' ]
				] ) );
			} );

			it( 'should remove the column properly when multiple rows should be removed (because of to row-spans)', () => {
				_setModelData( model, modelTable( [
					[ '00', { contents: '01', rowspan: 3 }, { contents: '02', rowspan: 3 } ],
					[ '10' ],
					[ '20' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '01', '02' ]
				] ) );
			} );

			it( 'should remove column in a table with a non-row element', () => {
				_setModelData( model,
					'<table>' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell><paragraph>[]10</paragraph></tableCell>' +
							'<tableCell><paragraph>11</paragraph></tableCell>' +
						'</tableRow>' +
					'<foo>An extra element</foo>' +
					'</table>'
				);

				tableUtils.removeColumns( root.getChild( 0 ), { at: 0 } );

				expect( _getModelData( model ) ).toEqualMarkup(
					'<table>' +
						'<tableRow>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell><paragraph>[]11</paragraph></tableCell>' +
						'</tableRow>' +
						'<foo>An extra element</foo>' +
					'</table>'
				);
			} );
		} );

		describe( 'multiple columns', () => {
			it( 'should properly remove two first columns', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ],
					[ '20', '21', '22' ],
					[ '30', '31', '32' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0, columns: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '02' ],
					[ '12' ],
					[ '22' ],
					[ '32' ]
				] ) );
			} );

			it( 'should properly remove two middle columns', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02', '03' ],
					[ '10', '11', '12', '13' ],
					[ '20', '21', '22', '23' ],
					[ '30', '31', '32', '33' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 1, columns: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '03' ],
					[ '10', '13' ],
					[ '20', '23' ],
					[ '30', '33' ]
				] ) );
			} );

			it( 'should properly remove two last columns', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ],
					[ '20', '21', '22' ],
					[ '30', '31', '32' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 1, columns: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00' ],
					[ '10' ],
					[ '20' ],
					[ '30' ]
				] ) );
			} );

			it( 'should properly remove multiple heading columns', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02', '03', '04' ],
					[ '10', '11', '12', '13', '14' ]
				], { headingColumns: 3 } ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 1, columns: 3 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00', '04' ],
					[ '10', '14' ]
				], { headingColumns: 1 } ) );
			} );

			it( 'should properly calculate truncated colspans', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', colspan: 3 } ],
					[ '10', '11', '12' ],
					[ '20', '21', '22' ]
				] ) );

				tableUtils.removeColumns( root.getNodeByPath( [ 0 ] ), { at: 0, columns: 2 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00' ],
					[ '12' ],
					[ '22' ]
				] ) );
			} );

			it( 'should remove column in a table with a non-row element', () => {
				_setModelData( model,
					'<table>' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell><paragraph>[]10</paragraph></tableCell>' +
							'<tableCell><paragraph>11</paragraph></tableCell>' +
						'</tableRow>' +
					'<foo>An extra element</foo>' +
					'</table>'
				);

				tableUtils.removeColumns( root.getChild( 0 ), { at: 1, columns: 1 } );

				expect( _getModelData( model ) ).toEqualMarkup(
					'<table>' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell><paragraph>[]10</paragraph></tableCell>' +
						'</tableRow>' +
						'<foo>An extra element</foo>' +
					'</table>'
				);
			} );
		} );
	} );

	describe( 'createTable()', () => {
		it( 'should create table', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 3, columns: 2 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ],
				[ '', '' ]
			] ) );
		} );

		it( 'should create table with heading rows', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 3, columns: 2, headingRows: 1 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ],
				[ '', '' ]
			], { headingRows: 1 } ) );
		} );

		it( 'should create table with heading columns', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 3, columns: 2, headingColumns: 1 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ],
				[ '', '' ]
			], { headingColumns: 1 } ) );
		} );

		it( 'should create table with heading rows and columns', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 3, columns: 2, headingRows: 2, headingColumns: 1 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ],
				[ '', '' ]
			], { headingRows: 2, headingColumns: 1 } ) );
		} );

		it( 'should clamp table heading rows and columns to the rows and columns number', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 2, columns: 2, headingRows: 3, headingColumns: 3 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ]
			], { headingRows: 2, headingColumns: 2 } ) );
		} );

		it( 'should not clamp heading rows/columns if their sum is equal to the rows/columns number', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 2, columns: 2, headingRows: 2, headingColumns: 2 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ]
			], { headingRows: 2, headingColumns: 2 } ) );
		} );

		it( 'should clamp heading rows/columns if their sum is greater than the rows/columns number', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 2, columns: 2, headingRows: 3, headingColumns: 3 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ]
			], { headingRows: 2, headingColumns: 2 } ) );
		} );

		it( 'should be possible to create table with the footer rows', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 3, columns: 2, footerRows: 1 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ],
				[ '', '' ]
			], { footerRows: 1 } ) );
		} );

		it( 'should be possible to create table with the heading and footer rows', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 4, columns: 2, headingRows: 1, footerRows: 1 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ],
				[ '', '' ],
				[ '', '' ]
			], { headingRows: 1, footerRows: 1 } ) );
		} );

		it( 'should reduce amount of footer rows when heading rows overlap', () => {
			_setModelData( model, '[]' );

			model.change( writer => {
				const table = tableUtils.createTable( writer, { rows: 3, columns: 2, headingRows: 2, footerRows: 2 } );

				model.insertContent( table, model.document.selection.focus );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '', '' ],
				[ '', '' ],
				[ '', '' ]
			], { headingRows: 2, footerRows: 1 } ) );
		} );
	} );
} );

describe( 'TableUtils - selection methods', () => {
	let editor, model, tableSelection, modelRoot, tableUtils;

	beforeEach( async () => {
		editor = await VirtualTestEditor.create( {
			plugins: [ TableEditing, TableSelection, Paragraph ]
		} );

		model = editor.model;
		modelRoot = model.document.getRoot();
		tableSelection = editor.plugins.get( TableSelection );
		tableUtils = editor.plugins.get( TableUtils );

		_setModelData( model, modelTable( [
			[ '11[]', '12', '13' ],
			[ '21', '22', '23' ],
			[ '31', '32', '33' ]
		] ) );
	} );

	afterEach( async () => {
		await editor.destroy();
	} );

	describe( 'getSelectedTableCells()', () => {
		let selection;

		beforeEach( () => {
			selection = model.document.selection;
		} );

		it( 'should return an empty array when a collapsed selection is anchored in a cell', () => {
			const firstCell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRange( writer.createPositionAt( firstCell, 0 ) ) );
			} );

			expect( tableUtils.getSelectedTableCells( selection ) ).toHaveLength( 0 );
		} );

		it( 'should return an empty array when a non-collapsed selection is anchored in a cell', () => {
			const firstCell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRangeIn( firstCell ) );
			} );

			expect( tableUtils.getSelectedTableCells( selection ) ).toHaveLength( 0 );
		} );

		it( 'should return an empty array when a non-cell node is selected', () => {
			const paragraph = modelRoot.getNodeByPath( [ 0, 0, 0, 0 ] );

			expect( paragraph.is( 'element', 'paragraph' ) ).toBe( true );

			model.change( writer => {
				writer.setSelection( writer.createRangeOn( paragraph ) );
			} );

			expect( tableUtils.getSelectedTableCells( selection ) ).toHaveLength( 0 );
		} );

		it( 'should return an empty array when an entire table is selected', () => {
			const table = modelRoot.getNodeByPath( [ 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRangeOn( table ) );
			} );

			expect( tableUtils.getSelectedTableCells( selection ) ).toHaveLength( 0 );
		} );

		it( 'should return two table cells', () => {
			const firstCell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const lastCell = modelRoot.getNodeByPath( [ 0, 0, 1 ] );

			tableSelection.setCellSelection( firstCell, lastCell );

			expect( tableUtils.getSelectedTableCells( selection ) ).to.have.ordered.members( [
				firstCell, lastCell
			] );
		} );

		it( 'should return four table cells for diagonal selection', () => {
			const firstCell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const lastCell = modelRoot.getNodeByPath( [ 0, 1, 1 ] );

			tableSelection.setCellSelection( firstCell, lastCell );

			expect( tableUtils.getSelectedTableCells( selection ) ).to.have.ordered.members( [
				firstCell,
				modelRoot.getNodeByPath( [ 0, 0, 1 ] ),
				modelRoot.getNodeByPath( [ 0, 1, 0 ] ),
				lastCell
			] );
		} );

		it( 'should return row table cells', () => {
			const firstCell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const lastCell = modelRoot.getNodeByPath( [ 0, 0, 2 ] );

			tableSelection.setCellSelection( firstCell, lastCell );

			expect( tableUtils.getSelectedTableCells( selection ) ).to.have.ordered.members( [
				firstCell,
				modelRoot.getNodeByPath( [ 0, 0, 1 ] ),
				lastCell
			] );
		} );

		it( 'should return column table cells', () => {
			const firstCell = modelRoot.getNodeByPath( [ 0, 0, 1 ] );
			const lastCell = modelRoot.getNodeByPath( [ 0, 2, 1 ] );

			tableSelection.setCellSelection( firstCell, lastCell );

			expect( tableUtils.getSelectedTableCells( selection ) ).to.have.ordered.members( [
				firstCell,
				modelRoot.getNodeByPath( [ 0, 1, 1 ] ),
				lastCell
			] );
		} );

		it( 'should return cells in source order despite backward selection and forward ranges', () => {
			const leftCell = modelRoot.getNodeByPath( [ 0, 0, 1 ] );
			const rightCell = modelRoot.getNodeByPath( [ 0, 0, 2 ] );

			editor.model.change( writer => {
				writer.setSelection(
					[ writer.createRangeOn( leftCell ), writer.createRangeOn( rightCell ) ],
					{ backward: true }
				);
			} );

			expect( Array.from( tableSelection.getSelectedTableCells() ) ).toEqual( [
				leftCell, rightCell
			] );
		} );

		it( 'should return cells in source order despite backward selection and backward ranges', () => {
			const leftCell = modelRoot.getNodeByPath( [ 0, 0, 1 ] );
			const rightCell = modelRoot.getNodeByPath( [ 0, 0, 2 ] );

			editor.model.change( writer => {
				writer.setSelection(
					[ writer.createRangeOn( rightCell ), writer.createRangeOn( leftCell ) ],
					{ backward: true }
				);
			} );

			expect( Array.from( tableSelection.getSelectedTableCells() ) ).toEqual( [
				leftCell, rightCell
			] );
		} );

		// Backward direction does not have to equal ranges in the reversed order.
		it( 'should return cells in source order despite forward selection and backward ranges', () => {
			const leftCell = modelRoot.getNodeByPath( [ 0, 0, 1 ] );
			const rightCell = modelRoot.getNodeByPath( [ 0, 0, 2 ] );

			editor.model.change( writer => {
				writer.setSelection( [ writer.createRangeOn( rightCell ), writer.createRangeOn( leftCell ) ] );
			} );

			expect( Array.from( tableSelection.getSelectedTableCells() ) ).toEqual( [
				leftCell, rightCell
			] );
		} );

		it( 'should return cells in source order despite selection with mixed range order', () => {
			const leftCell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const midCell = modelRoot.getNodeByPath( [ 0, 0, 1 ] );
			const rightCell = modelRoot.getNodeByPath( [ 0, 0, 2 ] );

			editor.model.change( writer => {
				writer.setSelection( [
					writer.createRangeOn( rightCell ),
					writer.createRangeOn( leftCell ),
					writer.createRangeOn( midCell )
				] );
			} );

			expect( Array.from( tableSelection.getSelectedTableCells() ) ).toEqual( [
				leftCell, midCell, rightCell
			] );
		} );
	} );

	describe( 'getTableCellsContainingSelection()', () => {
		let selection;

		beforeEach( () => {
			selection = model.document.selection;
		} );

		it( 'should return an array with a cell when a selection is anchored in it', () => {
			const firstCell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRange( writer.createPositionAt( firstCell, 0 ) ) );
			} );

			expect( tableUtils.getTableCellsContainingSelection( selection ) ).to.have.ordered.members( [ firstCell ] );
		} );

		it( 'should return an array with a cell when a selection range is anchored in its descendant', () => {
			const cell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const paragraph = modelRoot.getNodeByPath( [ 0, 0, 0, 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRange(
					writer.createPositionAt( paragraph, 0 ),
					writer.createPositionAt( paragraph, 1 )
				) );
			} );

			expect( tableUtils.getTableCellsContainingSelection( selection ) ).to.have.ordered.members( [
				cell
			] );
		} );

		it( 'should return an array with cells when multiple collapsed selection ranges are anchored in them', () => {
			const cellA = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const cellB = modelRoot.getNodeByPath( [ 0, 1, 0 ] );

			model.change( writer => {
				writer.setSelection( [
					writer.createRange( writer.createPositionAt( cellA, 0 ) ),
					writer.createRange( writer.createPositionAt( cellB, 0 ) )
				] );
			} );

			expect( tableUtils.getTableCellsContainingSelection( selection ) ).to.have.ordered.members( [
				cellA,
				cellB
			] );
		} );

		it( 'should return an array with cells when multiple non–collapsed selection ranges are anchored in them', () => {
			const cellA = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const cellB = modelRoot.getNodeByPath( [ 0, 1, 0 ] );

			model.change( writer => {
				writer.setSelection( [
					writer.createRangeIn( cellA ),
					writer.createRangeIn( cellB )
				] );
			} );

			expect( tableUtils.getTableCellsContainingSelection( selection ) ).to.have.ordered.members( [
				cellA,
				cellB
			] );
		} );

		it( 'should return an empty array when an entire cell is selected', () => {
			const cell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRangeOn( cell ) );
			} );

			expect( tableUtils.getTableCellsContainingSelection( selection ) ).toHaveLength( 0 );
		} );

		it( 'should return an empty array when an entire table is selected', () => {
			const table = modelRoot.getNodeByPath( [ 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRangeOn( table ) );
			} );

			expect( tableUtils.getTableCellsContainingSelection( selection ) ).toHaveLength( 0 );
		} );

		it( 'should return an empty array when unrelated elements host selection ranges', () => {
			_setModelData( model, '<paragraph>foo</paragraph>' );

			const paragraph = modelRoot.getNodeByPath( [ 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRange( writer.createPositionAt( paragraph, 1 ) ) );
			} );

			expect( tableUtils.getTableCellsContainingSelection( selection ) ).toHaveLength( 0 );
		} );
	} );

	describe( 'getSelectionAffectedTableCells()', () => {
		let selection;

		beforeEach( () => {
			selection = model.document.selection;
		} );

		it( 'should return completely selected cells (if there are any)', () => {
			const firstCell = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const lastCell = modelRoot.getNodeByPath( [ 0, 0, 1 ] );

			tableSelection.setCellSelection( firstCell, lastCell );

			expect( Array.from( tableUtils.getSelectionAffectedTableCells( selection ) ) ).to.have.ordered.members( [
				firstCell, lastCell
			] );
		} );

		it( 'should return cells when selection ranges are starting in them', () => {
			const cellA = modelRoot.getNodeByPath( [ 0, 0, 0 ] );
			const cellB = modelRoot.getNodeByPath( [ 0, 1, 0 ] );

			model.change( writer => {
				writer.setSelection( [
					writer.createRange( writer.createPositionAt( cellA, 0 ) ),
					writer.createRange( writer.createPositionAt( cellB, 0 ) )
				] );
			} );

			expect( tableUtils.getSelectionAffectedTableCells( selection ) ).to.have.ordered.members( [
				cellA,
				cellB
			] );
		} );

		it( 'should return an empty array if no cells are selected and no selection ranges start in any cell', () => {
			const table = modelRoot.getNodeByPath( [ 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRangeOn( table ) );
			} );

			expect( tableUtils.getSelectionAffectedTableCells( selection ) ).toHaveLength( 0 );

			_setModelData( model, '<paragraph>foo</paragraph>' );

			const paragraph = modelRoot.getNodeByPath( [ 0 ] );

			model.change( writer => {
				writer.setSelection( writer.createRange( writer.createPositionAt( paragraph, 1 ) ) );
			} );

			expect( tableUtils.getSelectionAffectedTableCells( selection ) ).toHaveLength( 0 );
		} );
	} );

	describe( 'createTableWalker()', () => {
		// More tests for the table walker are available in tests/tablewalker.js.
		it( 'should create a table walker', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			] ) );

			const walker = tableUtils.createTableWalker( editor.model.document.getRoot().getChild( 0 ) );

			expect( walker ).to.be.instanceof( TableWalker );

			const result = [ ...walker ].map( tableSlot => {
				const { row, column, rowIndex, cell } = tableSlot;

				return {
					row,
					column,
					rowIndex,
					data: cell && cell.getChild( 0 ).getChild( 0 ).data,
					index: tableSlot.getPositionBefore().offset
				};
			} );

			expect( result ).toEqual( [
				{ row: 0, column: 0, rowIndex: 0, index: 0, data: '00' },
				{ row: 0, column: 1, rowIndex: 0, index: 1, data: '01' },
				{ row: 1, column: 0, rowIndex: 1, index: 0, data: '10' },
				{ row: 1, column: 1, rowIndex: 1, index: 1, data: '11' }
			] );
		} );
	} );
} );

describe( 'TableUtils with TableCellProperties', () => {
	let editor, model, root, tableUtils;

	beforeEach( async () => {
		editor = await ModelTestEditor.create( {
			plugins: [ Paragraph, TableEditing, TableUtils, TableCellPropertiesEditing ],
			table: {
				enableFooters: true
			}
		} );

		model = editor.model;
		root = model.document.getRoot( 'main' );
		tableUtils = editor.plugins.get( 'TableUtils' );
	} );

	afterEach( async () => {
		await editor.destroy();
	} );

	describe( 'setHeadingRowsCount()', () => {
		it( 'should add tableCellType="header" to new heading rows', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ],
				[ '20', '21' ]
			] ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingRowsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
				[ '10', '11' ],
				[ '20', '21' ]
			], { headingRows: 1 } ) );
		} );

		it( 'should remove tableCellType="header" from removed heading rows', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' } ],
				[ '20', '21' ]
			], { headingRows: 2 } ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingRowsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
				[ '10', '11' ],
				[ '20', '21' ]
			], { headingRows: 1 } ) );
		} );

		it( 'should accept writer as first argument', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			] ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingRowsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
				[ '10', '11' ]
			], { headingRows: 1 } ) );
		} );

		it( 'should stop changing cell types if a row is already not a header (when reducing heading rows)', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' } ],
				[ { contents: '20', tableCellType: 'header' }, { contents: '21', tableCellType: 'header' } ],
				[ '30', '31' ]
			], { headingRows: 3 } ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				// Manually change the middle row to body cells.
				writer.removeAttribute( 'tableCellType', table.getChild( 1 ).getChild( 0 ) );
				writer.removeAttribute( 'tableCellType', table.getChild( 1 ).getChild( 1 ) );

				tableUtils.setHeadingRowsCount( writer, table, 1 );
			} );

			// Row 0: Header (kept as header because headingRows=1)
			// Row 1: Body (manually changed)
			// Row 2: Header (should remain header because processing stopped at Row 1)
			// Row 3: Body
			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
				[ '10', '11' ],
				[ { contents: '20', tableCellType: 'header' }, { contents: '21', tableCellType: 'header' } ],
				[ '30', '31' ]
			], { headingRows: 1 } ) );
		} );

		it( 'should clamp heading rows to the number of rows in the table', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			] ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingRowsCount( writer, table, 5 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
				[ { contents: '10', tableCellType: 'header-column' }, { contents: '11', tableCellType: 'header-column' } ]
			], { headingRows: 2 } ) );
		} );

		it( 'should trim footer rows if heading rows + footer rows > total rows', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ],
				[ '20', '21' ]
			], { footerRows: 1 } ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingRowsCount( writer, table, 3 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
				[ { contents: '10', tableCellType: 'header-column' }, { contents: '11', tableCellType: 'header-column' } ],
				[ { contents: '20', tableCellType: 'header-column' }, { contents: '21', tableCellType: 'header-column' } ]
			], { headingRows: 3 } ) );
		} );
	} );

	describe( 'setHeadingColumnsCount()', () => {
		it( 'should add tableCellType="header" to new heading columns', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			] ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingColumnsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-row' }, '01' ],
				[ { contents: '10', tableCellType: 'header-row' }, '11' ]
			], { headingColumns: 1 } ) );
		} );

		it( 'should remove tableCellType="header" from removed heading columns', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' } ]
			], { headingColumns: 2 } ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingColumnsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-row' }, '01' ],
				[ { contents: '10', tableCellType: 'header-row' }, '11' ]
			], { headingColumns: 1 } ) );
		} );

		it( 'should accept writer as first argument', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			] ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingColumnsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-row' }, '01' ],
				[ { contents: '10', tableCellType: 'header-row' }, '11' ]
			], { headingColumns: 1 } ) );
		} );

		it( 'should stop changing cell types if a column is already not a header (when reducing heading columns)', () => {
			_setModelData( model, modelTable( [
				[
					{ contents: '00', tableCellType: 'header' },
					{ contents: '01', tableCellType: 'header' },
					{ contents: '02', tableCellType: 'header' },
					'03'
				],
				[
					{ contents: '10', tableCellType: 'header' },
					{ contents: '11', tableCellType: 'header' },
					{ contents: '12', tableCellType: 'header' },
					'13'
				]
			], { headingColumns: 3 } ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				// Manually change the middle column to body cells.
				writer.removeAttribute( 'tableCellType', table.getChild( 0 ).getChild( 1 ) );
				writer.removeAttribute( 'tableCellType', table.getChild( 1 ).getChild( 1 ) );

				tableUtils.setHeadingColumnsCount( writer, table, 1 );
			} );

			// Col 0: Header (kept as header because headingColumns=1)
			// Col 1: Body (manually changed)
			// Col 2: Header (should remain header because processing stopped at Col 1)
			// Col 3: Body
			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-row' }, '01', { contents: '02', tableCellType: 'header' }, '03' ],
				[ { contents: '10', tableCellType: 'header-row' }, '11', { contents: '12', tableCellType: 'header' }, '13' ]
			], { headingColumns: 1 } ) );
		} );

		it( 'should clamp heading columns to the number of columns in the table', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			] ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setHeadingColumnsCount( writer, table, 5 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-row' }, { contents: '01', tableCellType: 'header-row' } ],
				[ { contents: '10', tableCellType: 'header-row' }, { contents: '11', tableCellType: 'header-row' } ]
			], { headingColumns: 2 } ) );
		} );
	} );

	describe( 'setFooterRowsCount()', () => {
		it( 'should set proper `footerRows` attribute when adding footer rows', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			] ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setFooterRowsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			], { footerRows: 1 } ) );
		} );

		it( 'should set proper `footerRows` attribute when removing footer rows', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			], { footerRows: 2 } ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setFooterRowsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			], { footerRows: 1 } ) );
		} );

		it( 'should trim heading rows if footerRows + headingRows > total rows', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			], { headingRows: 2 } ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setFooterRowsCount( writer, table, 2 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			], { footerRows: 2 } ) );
		} );

		it( 'should remove "header" type from former heading rows when adjusting heading rows', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' } ],
				[ { contents: '20', tableCellType: 'header' }, { contents: '21', tableCellType: 'header' } ]
			], { headingRows: 3 } ) );

			const table = root.getChild( 0 );

			model.change( writer => {
				tableUtils.setFooterRowsCount( writer, table, 1 );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
				[ { contents: '10', tableCellType: 'header-column' }, { contents: '11', tableCellType: 'header-column' } ],
				[ '20', '21' ]
			], { headingRows: 2, footerRows: 1 } ) );
		} );
	} );

	describe( 'insertRows()', () => {
		it( 'should set tableCellType="header" when inserting at the beginning of table with heading rows', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ '10', '11' ]
			], { headingRows: 1 } ) );

			const table = root.getChild( 0 );

			tableUtils.insertRows( table, { at: 0, rows: 1 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '', tableCellType: 'header-column' }, { contents: '', tableCellType: 'header-column' } ],
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ '10', '11' ]
			], { headingRows: 2 } ) );
		} );

		it( 'should set tableCellType="header" for cells in heading columns when inserting at the beginning', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, '01' ],
				[ { contents: '10', tableCellType: 'header' }, '11' ]
			], { headingColumns: 1 } ) );

			const table = root.getChild( 0 );

			tableUtils.insertRows( table, { at: 0, rows: 1 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '', tableCellType: 'header-row' }, '' ],
				[ { contents: '00', tableCellType: 'header' }, '01' ],
				[ { contents: '10', tableCellType: 'header' }, '11' ]
			], { headingColumns: 1 } ) );
		} );

		it( 'should set tableCellType="header" for cells in heading columns when inserting at the end', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, '01' ],
				[ { contents: '10', tableCellType: 'header' }, '11' ]
			], { headingColumns: 1 } ) );

			const table = root.getChild( 0 );

			tableUtils.insertRows( table, { at: 2 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header' }, '01' ],
				[ { contents: '10', tableCellType: 'header' }, '11' ],
				[ { contents: '', tableCellType: 'header-row' }, '' ]
			], { headingColumns: 1 } ) );
		} );
	} );

	describe( 'insertColumns()', () => {
		it( 'should set tableCellType="header" when inserting at the beginning of table with heading columns', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, '01' ],
				[ { contents: '10', tableCellType: 'header' }, '11' ]
			], { headingColumns: 1 } ) );

			const table = root.getChild( 0 );

			tableUtils.insertColumns( table, { at: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '', tableCellType: 'header-row' }, { contents: '00', tableCellType: 'header' }, '01' ],
				[ { contents: '', tableCellType: 'header-row' }, { contents: '10', tableCellType: 'header' }, '11' ]
			], { headingColumns: 2 } ) );
		} );

		it( 'should set tableCellType="header" for cells in heading rows when inserting at the beginning', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ '10', '11' ]
			], { headingRows: 1 } ) );

			const table = root.getChild( 0 );

			tableUtils.insertColumns( table, { at: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[
					{ contents: '', tableCellType: 'header-column' },
					{ contents: '00', tableCellType: 'header' },
					{ contents: '01', tableCellType: 'header' }
				],
				[ '', '10', '11' ]
			], { headingRows: 1 } ) );
		} );

		it( 'should set tableCellType="header" for cells in heading rows when inserting at the end', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ '10', '11' ]
			], { headingRows: 1 } ) );

			const table = root.getChild( 0 );

			tableUtils.insertColumns( table, { at: 2 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[
					{ contents: '00', tableCellType: 'header' },
					{ contents: '01', tableCellType: 'header' },
					{ contents: '', tableCellType: 'header-column' }
				],
				[ '10', '11', '' ]
			], { headingRows: 1 } ) );
		} );
	} );

	describe( 'removeRows()', () => {
		it( 'should update headingRows when removing a row and the next one is all headers', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' } ],
				[ '20', '21' ]
			], { headingRows: 1 } ) );

			const table = root.getChild( 0 );

			tableUtils.removeRows( table, { at: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' } ],
				[ '20', '21' ]
			], { headingRows: 1 } ) );
		} );
	} );

	describe( 'removeColumns()', () => {
		it( 'should update headingColumns when removing a column and the next one is all headers', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' }, '02' ],
				[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' }, '12' ]
			], { headingColumns: 1 } ) );

			const table = root.getChild( 0 );

			tableUtils.removeColumns( table, { at: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '01', tableCellType: 'header' }, '02' ],
				[ { contents: '11', tableCellType: 'header' }, '12' ]
			], { headingColumns: 1 } ) );
		} );
	} );

	describe( 'with scoped headers enabled', () => {
		beforeEach( () => {
			editor.config.set( 'table.tableCellProperties.scopedHeaders', true );
		} );

		describe( 'setHeadingRowsCount()', () => {
			it( 'should set tableCellType="header-column" to cells in the header row', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				] ) );

				model.change( writer => {
					const table = root.getChild( 0 );

					tableUtils.setHeadingRowsCount( writer, table, 1 );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
					[ '10', '11' ],
					[ '20', '21' ]
				], { headingRows: 1 } ) );
			} );
		} );

		describe( 'setHeadingColumnsCount()', () => {
			it( 'should set tableCellType="header-row" to cells in the header column', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				] ) );

				model.change( writer => {
					const table = root.getChild( 0 );

					tableUtils.setHeadingColumnsCount( writer, table, 1 );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header-row' }, '01' ],
					[ { contents: '10', tableCellType: 'header-row' }, '11' ],
					[ { contents: '20', tableCellType: 'header-row' }, '21' ]
				], { headingColumns: 1 } ) );
			} );

			it( 'should set tableCellType="header-column" to cells in the intersection of header row and header column', () => {
				_setModelData( model, modelTable( [
					[ '00', '01' ],
					[ '10', '11' ],
					[ '20', '21' ]
				] ) );

				model.change( writer => {
					const table = root.getChild( 0 );

					tableUtils.setHeadingRowsCount( writer, table, 1 );
					tableUtils.setHeadingColumnsCount( writer, table, 1 );
				} );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
					[ { contents: '10', tableCellType: 'header-row' }, '11' ],
					[ { contents: '20', tableCellType: 'header-row' }, '21' ]
				], { headingRows: 1, headingColumns: 1 } ) );
			} );
		} );

		describe( 'insertRows()', () => {
			it( 'should set tableCellType="header-column" when inserting into header rows', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
					[ '10', '11' ]
				], { headingRows: 1 } ) );

				const table = root.getChild( 0 );

				tableUtils.insertRows( table, { at: 0, rows: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '', tableCellType: 'header-column' }, { contents: '', tableCellType: 'header-column' } ],
					[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
					[ '10', '11' ]
				], { headingRows: 2 } ) );
			} );
		} );

		describe( 'insertColumns()', () => {
			it( 'should set tableCellType="header-row" when inserting into header columns', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header-row' }, '01' ],
					[ { contents: '10', tableCellType: 'header-row' }, '11' ]
				], { headingColumns: 1 } ) );

				const table = root.getChild( 0 );

				tableUtils.insertColumns( table, { at: 0, columns: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '', tableCellType: 'header-row' }, { contents: '00', tableCellType: 'header-row' }, '01' ],
					[ { contents: '', tableCellType: 'header-row' }, { contents: '10', tableCellType: 'header-row' }, '11' ]
				], { headingColumns: 2 } ) );
			} );
		} );

		describe( 'with scoped headers disabled', () => {
			beforeEach( () => {
				editor.config.set( 'table.tableCellProperties.scopedHeaders', false );
			} );

			describe( 'setHeadingRowsCount()', () => {
				it( 'should set plain tableCellType="header" to cells in the header row', () => {
					_setModelData( model, modelTable( [
						[ '00', '01' ],
						[ '10', '11' ],
						[ '20', '21' ]
					] ) );

					model.change( writer => {
						const table = root.getChild( 0 );

						tableUtils.setHeadingRowsCount( writer, table, 1 );
					} );

					expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
						[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
						[ '10', '11' ],
						[ '20', '21' ]
					], { headingRows: 1 } ) );
				} );
			} );
		} );
	} );
} );

describe( 'TableUtils - inheriting formatting from the reference cells', () => {
	let editor, model, root, tableUtils;

	const style = {
		tableCellBackgroundColor: 'red',
		tableCellBorderColor: 'blue',
		tableCellBorderStyle: 'solid',
		tableCellBorderWidth: '2px',
		tableCellHorizontalAlignment: 'center',
		tableCellPadding: '3px',
		tableCellVerticalAlignment: 'bottom'
	};

	const otherStyle = {
		tableCellBackgroundColor: 'green',
		tableCellPadding: '5px'
	};

	beforeEach( async () => {
		editor = await ModelTestEditor.create( {
			plugins: [
				Paragraph, TableEditing, TableUtils, TableCellPropertiesEditing, BoldEditing, ItalicEditing, AlignmentEditing, LinkEditing
			],
			table: {
				enableFooters: true
			}
		} );

		model = editor.model;
		root = model.document.getRoot( 'main' );
		tableUtils = editor.plugins.get( 'TableUtils' );
	} );

	afterEach( () => {
		return editor.destroy();
	} );

	describe( 'insertRows()', () => {
		it( 'should not inherit formatting when the reference row is not provided', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', ...style }, '01' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', ...style }, '01' ],
				[ '', '' ]
			] ) );
		} );

		it( 'should inherit table cell properties from the reference row above the inserted rows', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', ...style }, { contents: '01', ...otherStyle } ],
				[ '10', '11' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', ...style }, { contents: '01', ...otherStyle } ],
				[ { contents: '', ...style }, { contents: '', ...otherStyle } ],
				[ '10', '11' ]
			] ) );
		} );

		it( 'should inherit table cell properties from the reference row below the inserted rows', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ { contents: '10', ...style }, { contents: '11', ...otherStyle } ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: false, referenceRow: 1 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '00', '01' ],
				[ { contents: '', ...style }, { contents: '', ...otherStyle } ],
				[ { contents: '10', ...style }, { contents: '11', ...otherStyle } ]
			] ) );
		} );

		it( 'should inherit table cell properties in every inserted row', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', ...style }, '01' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, rows: 2, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', ...style }, '01' ],
				[ { contents: '', ...style }, '' ],
				[ { contents: '', ...style }, '' ]
			] ) );
		} );

		it( 'should inherit table cell properties when inserting at the beginning of the table without copying the structure', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', ...style }, '01' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 0, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '', ...style }, '' ],
				[ { contents: '00', ...style }, '01' ]
			] ) );
		} );

		it( 'should not inherit the cell type, width, height, and structural attributes', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellWidth: '100px', tableCellHeight: '50px', tableCellType: 'header', ...style }, '01' ],
				[ '10', '11' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellWidth: '100px', tableCellHeight: '50px', tableCellType: 'header', ...style }, '01' ],
				[ { contents: '', ...style }, '' ],
				[ '10', '11' ]
			] ) );
		} );

		it( 'should not inherit attributes that are not formatting attributes', () => {
			model.schema.extend( 'tableCell', { allowAttributes: [ 'data-id' ] } );

			_setModelData( model, modelTable( [
				[ { contents: '00', 'data-id': 'foo', ...style }, '01' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', 'data-id': 'foo', ...style }, '01' ],
				[ { contents: '', ...style }, '' ]
			] ) );
		} );

		it( 'should inherit formatting from a col-spanned reference cell in each inserted cell of the spanned columns', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', colspan: 2, ...style }, '02' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', colspan: 2, ...style }, '02' ],
				[ { contents: '', ...style }, { contents: '', ...style }, '' ]
			] ) );
		} );

		it( 'should keep the colspan of the copied structure next to the inherited formatting', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', colspan: 2, ...style }, '02' ],
				[ '10', '11', '12' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', colspan: 2, ...style }, '02' ],
				[ { contents: '', colspan: 2, ...style }, '' ],
				[ '10', '11', '12' ]
			] ) );
		} );

		it( 'should inherit formatting from a row-spanned cell anchored above that ends in the reference row', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', rowspan: 2, ...style }, '01' ],
				[ { contents: '11', ...otherStyle } ],
				[ '20', '21' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 2, copyStructureFromAbove: true, referenceRow: 1 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', rowspan: 2, ...style }, '01' ],
				[ { contents: '11', ...otherStyle } ],
				[ { contents: '', ...style }, { contents: '', ...otherStyle } ],
				[ '20', '21' ]
			] ) );
		} );

		it( 'should expand a row-spanned cell overlapping the inserted rows instead of creating an inheriting cell', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', rowspan: 2, ...style }, { contents: '01', ...otherStyle } ],
				[ '11' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', rowspan: 3, ...style }, { contents: '01', ...otherStyle } ],
				[ { contents: '', ...otherStyle } ],
				[ '11' ]
			] ) );
		} );

		it( 'should inherit the block formatting and the text formatting found at the start of the reference cell', () => {
			_setModelData( model, modelTable( [
				[
					'<paragraph alignment="right"><$text bold="true" italic="true">foo</$text><$text bold="true">bar</$text></paragraph>',
					'<paragraph>baz<$text bold="true">qux</$text></paragraph>'
				]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );

			const newRow = root.getNodeByPath( [ 0, 1 ] );

			expect( Array.from( newRow.getChild( 0 ).getChild( 0 ).getAttributes() ) ).toEqual( [
				[ 'alignment', 'right' ],
				[ 'selection:bold', true ],
				[ 'selection:italic', true ]
			] );
			expect( Array.from( newRow.getChild( 1 ).getChild( 0 ).getAttributes() ) ).toEqual( [] );
		} );

		it( 'should not inherit block formatting attributes that are not allowed on a paragraph', () => {
			model.schema.register( 'customBlock', { inheritAllFrom: '$block', allowAttributes: [ 'customFormat' ] } );
			model.schema.setAttributeProperties( 'customFormat', { isFormatting: true } );
			editor.conversion.elementToElement( { model: 'customBlock', view: 'div' } );

			_setModelData( model, modelTable( [
				[ '<customBlock customFormat="foo">00</customBlock>' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );

			expect( Array.from( root.getNodeByPath( [ 0, 1, 0, 0 ] ).getAttributes() ) ).toEqual( [] );
		} );

		it( 'should not inherit text attributes that do not continue on enter (for example, links)', () => {
			_setModelData( model, modelTable( [
				[ '<paragraph><$text bold="true" linkHref="https://example.com">foo</$text></paragraph>' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );

			expect( Array.from( root.getNodeByPath( [ 0, 1, 0, 0 ] ).getAttributes() ) ).toEqual( [
				[ 'selection:bold', true ]
			] );
		} );

		it( 'should inherit the text formatting stored in an empty reference cell', () => {
			_setModelData( model, modelTable( [
				[ '<paragraph><$text italic="true">foo</$text></paragraph>' ]
			] ) );

			const table = root.getChild( 0 );

			tableUtils.insertRows( table, { at: 1, referenceRow: 0 } );
			tableUtils.insertRows( table, { at: 2, referenceRow: 1 } );

			expect( Array.from( root.getNodeByPath( [ 0, 2, 0, 0 ] ).getAttributes() ) ).toEqual( [
				[ 'selection:italic', true ]
			] );
		} );

		it( 'should ignore the text formatting stored in a non-empty reference cell', () => {
			_setModelData( model, modelTable( [
				[ 'foo' ]
			] ) );

			model.change( writer => {
				writer.setAttribute( 'selection:italic', true, root.getNodeByPath( [ 0, 0, 0, 0 ] ) );
			} );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );

			expect( Array.from( root.getNodeByPath( [ 0, 1, 0, 0 ] ).getAttributes() ) ).toEqual( [] );
		} );

		it( 'should not inherit the content formatting when the first block of the reference cell does not allow text', () => {
			_setModelData( model, modelTable( [
				[ { contents: modelTable( [ [ '<paragraph><$text bold="true">foo</$text></paragraph>' ] ] ), ...style } ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: modelTable( [ [ '<paragraph><$text bold="true">foo</$text></paragraph>' ] ] ), ...style } ],
				[ { contents: '', ...style } ]
			] ) );
		} );

		it( 'should not affect the outer table when inserting a row in a nested table', () => {
			_setModelData( model, modelTable( [
				[ { contents: modelTable( [ [ { contents: 'a', ...otherStyle } ] ] ), ...style } ]
			] ) );

			tableUtils.insertRows( root.getNodeByPath( [ 0, 0, 0, 0 ] ), { at: 1, referenceRow: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: modelTable( [ [ { contents: 'a', ...otherStyle } ], [ { contents: '', ...otherStyle } ] ] ), ...style } ]
			] ) );
		} );

		it( 'should let typing in the new cell continue the inherited text formatting', () => {
			_setModelData( model, modelTable( [
				[ '<paragraph><$text bold="true">foo</$text></paragraph>' ]
			] ) );

			tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );

			model.change( writer => {
				writer.setSelection( root.getNodeByPath( [ 0, 1, 0, 0 ] ), 0 );
			} );

			expect( model.document.selection.getAttribute( 'bold' ) ).toBe( true );

			model.change( writer => {
				model.insertContent( writer.createText( 'x', model.document.selection.getAttributes() ) );
			} );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '<paragraph><$text bold="true">foo</$text></paragraph>' ],
				[ '<paragraph><$text bold="true">x</$text></paragraph>' ]
			] ) );
		} );

		it( 'should throw an error when the reference row does not exist', () => {
			_setModelData( model, modelTable( [ [ '00' ] ] ) );

			expectToThrowCKEditorError( () => {
				tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 1 } );
			}, 'tableutils-insertrows-reference-row-out-of-range' );

			expectToThrowCKEditorError( () => {
				tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: -1 } );
			}, 'tableutils-insertrows-reference-row-out-of-range' );
		} );

		describe( 'heading and footer sections', () => {
			it( 'should add rows inserted below the last heading row to the heading section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ],
					[ '10' ]
				], { headingRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ],
					[ { contents: '', tableCellType: 'header-column', ...style } ],
					[ '10' ]
				], { headingRows: 2 } ) );
			} );

			it( 'should add all rows inserted below the last heading row to the heading section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ],
					[ '10' ]
				], { headingRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 1, rows: 2, copyStructureFromAbove: true, referenceRow: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ],
					[ { contents: '', tableCellType: 'header-column', ...style } ],
					[ { contents: '', tableCellType: 'header-column', ...style } ],
					[ '10' ]
				], { headingRows: 3 } ) );
			} );

			it( 'should add rows inserted below a table made of heading rows only to the body section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ]
				], { headingRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ],
					[ { contents: '', ...style } ]
				], { headingRows: 1 } ) );
			} );

			it( 'should add rows inserted above the first body row to the body section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ],
					[ { contents: '10', ...otherStyle } ]
				], { headingRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: false, referenceRow: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ],
					[ { contents: '', ...otherStyle } ],
					[ { contents: '10', ...otherStyle } ]
				], { headingRows: 1 } ) );
			} );

			it( 'should add rows inserted above the first footer row to the footer section', () => {
				_setModelData( model, modelTable( [
					[ '00' ],
					[ { contents: '10', ...style } ]
				], { footerRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: false, referenceRow: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00' ],
					[ { contents: '', ...style } ],
					[ { contents: '10', ...style } ]
				], { footerRows: 2 } ) );
			} );

			it( 'should add rows inserted above a table made of footer rows only to the body section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', ...style } ]
				], { footerRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 0, copyStructureFromAbove: false, referenceRow: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '', ...style } ],
					[ { contents: '00', ...style } ]
				], { footerRows: 1 } ) );
			} );

			it( 'should add rows inserted below the last body row to the body section', () => {
				_setModelData( model, modelTable( [
					[ '00' ],
					[ '10' ]
				], { footerRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ '00' ],
					[ '' ],
					[ '10' ]
				], { footerRows: 1 } ) );
			} );

			it( 'should add rows to the section of the reference row when there are no body rows', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' } ],
					[ '10' ]
				], { headingRows: 1, footerRows: 1 } ) );

				const table = root.getChild( 0 );

				tableUtils.insertRows( table, { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

				expect( table.getAttribute( 'headingRows' ) ).toBe( 2 );
				expect( table.getAttribute( 'footerRows' ) ).toBe( 1 );

				tableUtils.insertRows( table, { at: 2, copyStructureFromAbove: false, referenceRow: 2 } );

				expect( table.getAttribute( 'headingRows' ) ).toBe( 2 );
				expect( table.getAttribute( 'footerRows' ) ).toBe( 2 );
			} );

			it( 'should not change sections at the boundary when the reference row is not provided', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' } ],
					[ '10' ],
					[ '20' ]
				], { headingRows: 1, footerRows: 1 } ) );

				const table = root.getChild( 0 );

				tableUtils.insertRows( table, { at: 1 } );
				tableUtils.insertRows( table, { at: 3 } );

				expect( table.getAttribute( 'headingRows' ) ).toBe( 1 );
				expect( table.getAttribute( 'footerRows' ) ).toBe( 1 );
			} );

			it( 'should set the header cell type in all rows inserted inside the heading section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' } ],
					[ { contents: '10', tableCellType: 'header' } ],
					[ '20' ]
				], { headingRows: 2 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 1, rows: 3 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header' } ],
					[ { contents: '', tableCellType: 'header-column' } ],
					[ { contents: '', tableCellType: 'header-column' } ],
					[ { contents: '', tableCellType: 'header-column' } ],
					[ { contents: '10', tableCellType: 'header' } ],
					[ '20' ]
				], { headingRows: 5 } ) );
			} );

			it( 'should not expand the heading section over rows that are header cells only because of the heading columns', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' } ],
					[ { contents: '10', tableCellType: 'header' } ],
					[ { contents: '20', tableCellType: 'header' } ]
				], { headingRows: 1, headingColumns: 1, footerRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 1, copyStructureFromAbove: true, referenceRow: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header' } ],
					[ { contents: '', tableCellType: 'header-column' } ],
					[ { contents: '10', tableCellType: 'header' } ],
					[ { contents: '20', tableCellType: 'header' } ]
				], { headingRows: 2, headingColumns: 1, footerRows: 1 } ) );
			} );

			it( 'should not expand the heading section over rows that are header cells only because of the heading columns ' +
				'when inserting inside the heading section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' } ],
					[ { contents: '10', tableCellType: 'header' } ],
					[ { contents: '20', tableCellType: 'header' } ]
				], { headingRows: 1, headingColumns: 1, footerRows: 1 } ) );

				tableUtils.insertRows( root.getChild( 0 ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '', tableCellType: 'header-column' } ],
					[ { contents: '00', tableCellType: 'header' } ],
					[ { contents: '10', tableCellType: 'header' } ],
					[ { contents: '20', tableCellType: 'header' } ]
				], { headingRows: 2, headingColumns: 1, footerRows: 1 } ) );
			} );
		} );
	} );

	describe( 'insertColumns()', () => {
		it( 'should not inherit formatting when the reference column is not provided', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', ...style } ]
			] ) );

			tableUtils.insertColumns( root.getChild( 0 ), { at: 1 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', ...style }, '' ]
			] ) );
		} );

		it( 'should inherit table cell properties from the reference column on the left of the inserted columns', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', ...style }, '01' ],
				[ { contents: '10', ...otherStyle }, '11' ]
			] ) );

			tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', ...style }, { contents: '', ...style }, '01' ],
				[ { contents: '10', ...otherStyle }, { contents: '', ...otherStyle }, '11' ]
			] ) );
		} );

		it( 'should inherit table cell properties from the reference column on the right of the inserted columns', () => {
			_setModelData( model, modelTable( [
				[ '00', { contents: '01', ...style } ],
				[ '10', { contents: '11', ...otherStyle } ]
			] ) );

			tableUtils.insertColumns( root.getChild( 0 ), { at: 1, columns: 2, referenceColumn: 1 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ '00', { contents: '', ...style }, { contents: '', ...style }, { contents: '01', ...style } ],
				[ '10', { contents: '', ...otherStyle }, { contents: '', ...otherStyle }, { contents: '11', ...otherStyle } ]
			] ) );
		} );

		it( 'should inherit table cell properties when inserting at the beginning and at the end of the table', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', ...style }, { contents: '01', ...otherStyle } ]
			] ) );

			const table = root.getChild( 0 );

			tableUtils.insertColumns( table, { at: 0, referenceColumn: 0 } );
			tableUtils.insertColumns( table, { at: 3, referenceColumn: 2 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[
					{ contents: '', ...style },
					{ contents: '00', ...style },
					{ contents: '01', ...otherStyle },
					{ contents: '', ...otherStyle }
				]
			] ) );
		} );

		it( 'should inherit formatting from the row-spanned cell covering each row of the reference column', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', rowspan: 2, ...style }, '01' ],
				[ '11' ],
				[ { contents: '20', ...otherStyle }, '21' ]
			] ) );

			tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', rowspan: 2, ...style }, { contents: '', ...style }, '01' ],
				[ { contents: '', ...style }, '11' ],
				[ { contents: '20', ...otherStyle }, { contents: '', ...otherStyle }, '21' ]
			] ) );
		} );

		it( 'should expand a col-spanned cell overlapping the inserted columns instead of creating an inheriting cell', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', colspan: 2, ...style } ],
				[ { contents: '10', ...otherStyle }, '11' ]
			] ) );

			tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 0 } );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', colspan: 3, ...style } ],
				[ { contents: '10', ...otherStyle }, { contents: '', ...otherStyle }, '11' ]
			] ) );
		} );

		it( 'should inherit the content formatting of the reference cell in the same row', () => {
			_setModelData( model, modelTable( [
				[ '<paragraph alignment="center"><$text italic="true">foo</$text></paragraph>', '01' ],
				[ '10', '11' ]
			] ) );

			tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 0 } );

			expect( Array.from( root.getNodeByPath( [ 0, 0, 1, 0 ] ).getAttributes() ) ).toEqual( [
				[ 'alignment', 'center' ],
				[ 'selection:italic', true ]
			] );
			expect( Array.from( root.getNodeByPath( [ 0, 1, 1, 0 ] ).getAttributes() ) ).toEqual( [] );
		} );

		it( 'should throw an error when the reference column does not exist', () => {
			_setModelData( model, modelTable( [ [ '00' ] ] ) );

			expectToThrowCKEditorError( () => {
				tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 1 } );
			}, 'tableutils-insertcolumns-reference-column-out-of-range' );
		} );

		describe( 'heading section', () => {
			it( 'should add columns inserted to the right of the last heading column to the heading section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style }, '01' ]
				], { headingColumns: 1 } ) );

				tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[
						{ contents: '00', tableCellType: 'header', ...style },
						{ contents: '', tableCellType: 'header-row', ...style },
						'01'
					]
				], { headingColumns: 2 } ) );
			} );

			it( 'should add columns inserted to the right of a table made of heading columns only to the body section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style } ]
				], { headingColumns: 1 } ) );

				tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style }, { contents: '', ...style } ]
				], { headingColumns: 1 } ) );
			} );

			it( 'should add columns inserted left of the first body column to the body section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' }, '01' ]
				], { headingColumns: 1 } ) );

				tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[ { contents: '00', tableCellType: 'header' }, '', '01' ]
				], { headingColumns: 1 } ) );
			} );

			it( 'should set the header cell type in all columns inserted inside the heading section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' }, '02' ]
				], { headingColumns: 2 } ) );

				tableUtils.insertColumns( root.getChild( 0 ), { at: 1, columns: 3 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [ [
					{ contents: '00', tableCellType: 'header' },
					{ contents: '', tableCellType: 'header-row' },
					{ contents: '', tableCellType: 'header-row' },
					{ contents: '', tableCellType: 'header-row' },
					{ contents: '01', tableCellType: 'header' },
					'02'
				] ], { headingColumns: 5 } ) );
			} );

			it( 'should not expand the heading section over columns that are header cells only because of the heading rows', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
					[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' } ]
				], { headingRows: 2, headingColumns: 1 } ) );

				tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[
						{ contents: '00', tableCellType: 'header' },
						{ contents: '', tableCellType: 'header-column' },
						{ contents: '01', tableCellType: 'header' }
					],
					[
						{ contents: '10', tableCellType: 'header' },
						{ contents: '', tableCellType: 'header-column' },
						{ contents: '11', tableCellType: 'header' }
					]
				], { headingRows: 2, headingColumns: 2 } ) );
			} );

			it( 'should not expand the heading section over columns that are header cells only because of the heading rows ' +
				'when inserting inside the heading section', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
					[ { contents: '10', tableCellType: 'header' }, { contents: '11', tableCellType: 'header' } ]
				], { headingRows: 2, headingColumns: 1 } ) );

				tableUtils.insertColumns( root.getChild( 0 ), { at: 0 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[
						{ contents: '', tableCellType: 'header-column' },
						{ contents: '00', tableCellType: 'header' },
						{ contents: '01', tableCellType: 'header' }
					],
					[
						{ contents: '', tableCellType: 'header-column' },
						{ contents: '10', tableCellType: 'header' },
						{ contents: '11', tableCellType: 'header' }
					]
				], { headingRows: 2, headingColumns: 2 } ) );
			} );

			it( 'should set the header cell type in heading rows crossed by the inserted column', () => {
				_setModelData( model, modelTable( [
					[ { contents: '00', tableCellType: 'header', ...style }, { contents: '01', tableCellType: 'header' } ],
					[ '10', { contents: '11', ...otherStyle } ]
				], { headingRows: 1 } ) );

				tableUtils.insertColumns( root.getChild( 0 ), { at: 2, referenceColumn: 1 } );

				expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
					[
						{ contents: '00', tableCellType: 'header', ...style },
						{ contents: '01', tableCellType: 'header' },
						{ contents: '', tableCellType: 'header-column' }
					],
					[ '10', { contents: '11', ...otherStyle }, { contents: '', ...otherStyle } ]
				], { headingRows: 1 } ) );
			} );
		} );
	} );

	describe( 'splitCellVertically()', () => {
		it( 'should create cells inheriting the formatting of the split cell', () => {
			_setModelData( model, modelTable( [
				[ { contents: '<paragraph alignment="right"><$text bold="true">00</$text></paragraph>', ...style }, '01' ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 0, 0 ] ), 3 );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [ [
				{ contents: '<paragraph alignment="right"><$text bold="true">00</$text></paragraph>', ...style },
				{ contents: '<paragraph alignment="right" selection:bold="true"></paragraph>', ...style },
				{ contents: '<paragraph alignment="right" selection:bold="true"></paragraph>', ...style },
				'01'
			] ] ) );
		} );

		it( 'should create cells inheriting the formatting of a col-spanned split cell', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', colspan: 2, ...style } ],
				[ '10', '11' ]
			] ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 0, 0 ] ), 2 );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', ...style }, { contents: '', ...style } ],
				[ '10', '11' ]
			] ) );
		} );

		it( 'should create header cells when splitting a header cell in the heading row', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ '10', '11' ]
			], { headingRows: 1 } ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 0, 0 ] ), 2 );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[
					{ contents: '00', tableCellType: 'header' },
					{ contents: '', tableCellType: 'header' },
					{ contents: '01', tableCellType: 'header' }
				],
				[ { contents: '10', colspan: 2 }, '11' ]
			], { headingRows: 1 } ) );
		} );

		it( 'should create cells with the scoped header cell type of the split header cell', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header-column' }, { contents: '01', tableCellType: 'header-column' } ],
				[ '10', '11' ]
			], { headingRows: 1 } ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 0, 0 ] ), 2 );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[
					{ contents: '00', tableCellType: 'header-column' },
					{ contents: '', tableCellType: 'header-column' },
					{ contents: '01', tableCellType: 'header-column' }
				],
				[ { contents: '10', colspan: 2 }, '11' ]
			], { headingRows: 1 } ) );
		} );

		it( 'should extend the heading section when splitting a header cell in the heading column', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, '01' ],
				[ { contents: '10', tableCellType: 'header' }, '11' ]
			], { headingColumns: 1 } ) );

			tableUtils.splitCellVertically( root.getNodeByPath( [ 0, 0, 0 ] ), 2 );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '', tableCellType: 'header' }, '01' ],
				[ { contents: '10', colspan: 2, tableCellType: 'header' }, '11' ]
			], { headingColumns: 2 } ) );
		} );
	} );

	describe( 'splitCellHorizontally()', () => {
		it( 'should create cells inheriting the formatting of the split cell', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', ...style }, '01' ]
			] ) );

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 0, 0 ] ), 2 );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', ...style }, { contents: '01', rowspan: 2 } ],
				[ { contents: '', ...style } ]
			] ) );
		} );

		it( 'should extend the heading section when splitting a header cell in the heading row', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', tableCellType: 'header' } ],
				[ '10', '11' ]
			], { headingRows: 1 } ) );

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 0, 0 ] ), 2 );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', tableCellType: 'header' }, { contents: '01', rowspan: 2, tableCellType: 'header' } ],
				[ { contents: '', tableCellType: 'header' } ],
				[ '10', '11' ]
			], { headingRows: 2 } ) );
		} );

		it( 'should create cells inheriting the formatting of a row-spanned split cell', () => {
			_setModelData( model, modelTable( [
				[ { contents: '00', rowspan: 2, ...style }, '01' ],
				[ '11' ]
			] ) );

			tableUtils.splitCellHorizontally( root.getNodeByPath( [ 0, 0, 0 ] ), 2 );

			expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
				[ { contents: '00', ...style }, '01' ],
				[ { contents: '', ...style }, '11' ]
			] ) );
		} );
	} );
} );

describe( 'TableUtils - inheriting formatting without the table cell properties feature', () => {
	let editor, model, root, tableUtils;

	beforeEach( async () => {
		editor = await ModelTestEditor.create( {
			plugins: [ Paragraph, TableEditing, TableUtils, BoldEditing ]
		} );

		model = editor.model;
		root = model.document.getRoot( 'main' );
		tableUtils = editor.plugins.get( 'TableUtils' );
	} );

	afterEach( () => {
		return editor.destroy();
	} );

	it( 'should inherit the text formatting of the reference cell', () => {
		_setModelData( model, modelTable( [
			[ '<paragraph><$text bold="true">foo</$text></paragraph>', '01' ]
		] ) );

		tableUtils.insertRows( root.getChild( 0 ), { at: 1, referenceRow: 0 } );
		tableUtils.insertColumns( root.getChild( 0 ), { at: 1, referenceColumn: 0 } );

		expect( _getModelData( model, { withoutSelection: true } ) ).toEqualMarkup( modelTable( [
			[
				'<paragraph><$text bold="true">foo</$text></paragraph>',
				'<paragraph selection:bold="true"></paragraph>',
				'01'
			],
			[
				'<paragraph selection:bold="true"></paragraph>',
				'<paragraph selection:bold="true"></paragraph>',
				''
			]
		] ) );
	} );
} );
