/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TableColumnResizeEditing, applyContainerWidthResistance } from '../../src/tablecolumnresize/tablecolumnresizeediting.js';
import { TableColumnResize } from '../../src/tablecolumnresize.js';
import { TableScrollEditing } from '../../src/tablescroll/tablescrollediting.js';
import { TableCaption } from '../../src/tablecaption.js';
import { TableToolbar } from '../../src/tabletoolbar.js';
import { Table } from '../../src/table.js';
import { TableProperties } from '../../src/tableproperties.js';
import { PlainTableOutput } from '../../src/plaintableoutput.js';

// ClassicTestEditor can't be used, as it doesn't handle the focus, which is needed to test resizer visual cues.
import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { _getModelData, _setModelData } from '@ckeditor/ckeditor5-engine';
import { Bold } from '@ckeditor/ckeditor5-basic-styles';
import { LinkEditing } from '@ckeditor/ckeditor5-link';
import { HighlightEditing } from '@ckeditor/ckeditor5-highlight';
import { GeneralHtmlSupport, HtmlComment } from '@ckeditor/ckeditor5-html-support';
import { ClipboardPipeline } from '@ckeditor/ckeditor5-clipboard';
import { BlockQuote } from '@ckeditor/ckeditor5-block-quote';

import { focusEditor } from '@ckeditor/ckeditor5-widget/tests/widgetresize/_utils/utils.js';
import { modelTable } from '../_utils/utils.js';
import {
	getComputedStyle,
	getDomTable,
	getModelTable,
	getViewTable,
	getColumnWidth,
	getViewColumnWidthsPx,
	getModelColumnWidthsPc,
	getViewColumnWidthsPc,
	getDomTableRects,
	getDomTableCellRects,
	tableColumnResizeMouseSimulator,
	getDomResizer
} from './_utils/utils.js';
import {
	COLUMN_MIN_WIDTH_IN_PIXELS,
	TABLE_WIDTH_SNAP_THRESHOLD_IN_PIXELS,
	TABLE_WIDTH_GROWTH_RESISTANCE_IN_PIXELS
} from '../../src/tablecolumnresize/constants.js';
import { RESIZE_DISTANCE_THRESHOLD } from '../../src/utils/resize.js';
import {
	clamp,
	getDomCellOuterWidth,
	getTableColumnsWidths,
	getColumnGroupElement,
	isTableWidthInPixels
} from '../../src/tablecolumnresize/utils.js';
import { TableWidthsCommand } from '../../src/tablecolumnresize/tablewidthscommand.js';
import { WidgetResize } from '@ckeditor/ckeditor5-widget';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { Undo } from '@ckeditor/ckeditor5-undo';
import { MultiRootEditor } from '@ckeditor/ckeditor5-editor-multi-root';
import { Rect } from '@ckeditor/ckeditor5-utils';

describe( 'TableColumnResizeEditing', () => {
	let model, editor, view, editorElement, contentDirection, resizePlugin;
	const PERCENTAGE_PRECISION = 0.001;
	const PIXEL_PRECISION = 1;

	beforeEach( async () => {
		editorElement = document.createElement( 'div' );
		document.body.appendChild( editorElement );
		editor = await createEditor();

		model = editor.model;
		view = editor.editing.view;
		contentDirection = editor.locale.contentLanguageDirection;
		resizePlugin = editor.plugins.get( 'TableColumnResizeEditing' );
	} );

	afterEach( async () => {
		if ( editorElement ) {
			editorElement.remove();
		}

		if ( editor ) {
			await editor.destroy();
		}
	} );

	it( 'should have a proper name', () => {
		expect( TableColumnResizeEditing.pluginName ).toBe( 'TableColumnResizeEditing' );
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( TableColumnResizeEditing.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `true`', () => {
		expect( TableColumnResizeEditing.isPremiumPlugin ).toBe( true );
	} );

	it( 'should have `licenseFeatureCode` static flag set to `TCR`', () => {
		expect( TableColumnResizeEditing.licenseFeatureCode ).toBe( 'TCR' );
	} );

	describe( 'resizing with the editable\'s own scrollbar (#20117)', () => {
		function stubScrollbar( domElement, scrollbarWidthInPx ) {
			Object.defineProperty( domElement, 'clientWidth', {
				configurable: true,
				value: domElement.offsetWidth - scrollbarWidthInPx
			} );
		}

		function setUpScrollableEditable( boxSizing ) {
			const domRoot = view.getDomRoot();

			domRoot.style.boxSizing = boxSizing;
			domRoot.style.border = '0';
			domRoot.style.padding = '0';
			domRoot.style.width = '300px';

			return domRoot;
		}

		it( 'should not skew a 100% table\'s width when the `border-box` editable has a scrollbar', () => {
			const domRoot = setUpScrollableEditable( 'border-box' );

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ]
			], { columnWidths: '20%,30%,50%', tableWidth: '100%' } ) );

			const table = model.document.getRoot().getChild( 0 );
			const viewFigure = editor.editing.mapper.toViewElement( table );
			const domTable = getDomTable( view );
			const tableWidthBeforeDrag = getDomTableRects( domTable ).width;

			// Simulate a classic (space-consuming) 17px vertical scrollbar on the editable.
			stubScrollbar( domRoot, 17 );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( domTable, 0, 0 ) );
			tableColumnResizeMouseSimulator.move(
				editor, getDomResizer( domTable, 0, 0 ), { x: RESIZE_DISTANCE_THRESHOLD, y: 0 }
			);

			const availableWidth = domRoot.offsetWidth - 17;
			const expectedFigureWidthPercent = tableWidthBeforeDrag / availableWidth * 100;

			expect( parseFloat( viewFigure.getStyle( 'width' ) ) ).toBeCloseTo( expectedFigureWidthPercent, 0 );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		it( 'should not double-subtract the scrollbar for a `content-box` editable', () => {
			const domRoot = setUpScrollableEditable( 'content-box' );

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ]
			], { columnWidths: '20%,30%,50%', tableWidth: '100%' } ) );

			const table = model.document.getRoot().getChild( 0 );
			const viewFigure = editor.editing.mapper.toViewElement( table );
			const domTable = getDomTable( view );
			const tableWidthBeforeDrag = getDomTableRects( domTable ).width;

			stubScrollbar( domRoot, 17 );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( domTable, 0, 0 ) );
			tableColumnResizeMouseSimulator.move(
				editor, getDomResizer( domTable, 0, 0 ), { x: RESIZE_DISTANCE_THRESHOLD, y: 0 }
			);

			const expectedFigureWidthPercent = tableWidthBeforeDrag / domRoot.offsetWidth * 100;

			expect( parseFloat( viewFigure.getStyle( 'width' ) ) ).toBeCloseTo( expectedFigureWidthPercent, 0 );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		it( 'should behave exactly as before when there is no scrollbar (`clientWidth` === `offsetWidth`)', () => {
			const domRoot = setUpScrollableEditable( 'border-box' );

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ]
			], { columnWidths: '20%,30%,50%', tableWidth: '100%' } ) );

			const table = model.document.getRoot().getChild( 0 );
			const viewFigure = editor.editing.mapper.toViewElement( table );
			const domTable = getDomTable( view );

			stubScrollbar( domRoot, 0 );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( domTable, 0, 0 ) );
			tableColumnResizeMouseSimulator.move(
				editor, getDomResizer( domTable, 0, 0 ), { x: RESIZE_DISTANCE_THRESHOLD, y: 0 }
			);

			expect( parseFloat( viewFigure.getStyle( 'width' ) ) ).toBeCloseTo( 100, 0 );

			tableColumnResizeMouseSimulator.up( editor );
		} );
	} );

	describe( 'getColumnIndexesForCells()', () => {
		function getCell( row, column ) {
			return model.document.getRoot().getChild( 0 ).getChild( row ).getChild( column );
		}

		function getColumns() {
			return resizePlugin.getTableColumnElements( model.document.getRoot().getChild( 0 ) );
		}

		it( 'should return the column index covered by a single cell', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ]
			], { columnWidths: '20%,30%,50%', tableWidth: '80%' } ) );

			expect( resizePlugin.getColumnIndexesForCells( [ getCell( 0, 1 ) ] ).columnIndexes ).toEqual( [ 1 ] );
		} );

		it( 'should expand a colspan cell to every column it covers', () => {
			_setModelData( model, modelTable( [
				[ { colspan: 2, contents: '00' }, '02' ]
			], { columnWidths: '20%,30%,50%', tableWidth: '80%' } ) );

			expect( resizePlugin.getColumnIndexesForCells( [ getCell( 0, 0 ) ] ).columnIndexes ).toEqual( [ 0, 1 ] );
		} );

		it( 'should return the sorted, unique union of columns for multiple cells', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02', '03' ]
			], { columnWidths: '25%,25%,25%,25%', tableWidth: '80%' } ) );

			expect( resizePlugin.getColumnIndexesForCells( [ getCell( 0, 2 ), getCell( 0, 0 ) ] ).columnIndexes )
				.toEqual( [ 0, 2 ] );
		} );

		it( 'should return null for an empty cell list', () => {
			expect( resizePlugin.getColumnIndexesForCells( [] ) ).toBeNull();
		} );

		it( 'should return null for a non-resized table', () => {
			_setModelData( model, modelTable( [ [ '00', '01' ] ] ) );

			expect( resizePlugin.getColumnIndexesForCells( [ getCell( 0, 0 ) ] ) ).toBeNull();
		} );

		it( 'should return null when the column group does not match the table', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ]
			], { columnWidths: '20%,30%,50%', tableWidth: '80%' } ) );

			model.change( writer => {
				// Drop one column element so the column group no longer matches the grid.
				writer.remove( getColumns()[ 0 ] );

				expect( resizePlugin.getColumnIndexesForCells( [ getCell( 0, 0 ) ] ) ).toBeNull();
			} );
		} );

		it( 'should return null for an irregular column group (a column with a colSpan)', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ]
			], { columnWidths: '20%,30%,50%', tableWidth: '80%' } ) );

			model.change( writer => {
				writer.setAttribute( 'colSpan', 2, getColumns()[ 0 ] );

				expect( resizePlugin.getColumnIndexesForCells( [ getCell( 0, 0 ) ] ) ).toBeNull();
			} );
		} );
	} );

	describe( 'reconciling column units on a table width change', () => {
		beforeEach( async () => {
			await editor.destroy();
			editor = await createEditor( null, [ TableProperties ] );
			model = editor.model;
			resizePlugin = editor.plugins.get( 'TableColumnResizeEditing' );
		} );

		function getColumnWidths() {
			const table = model.document.getRoot().getChild( 0 );
			const columnGroup = resizePlugin.getColumnGroupElement( table );

			return resizePlugin.getTableColumnElements( columnGroup ).map( column => column.getAttribute( 'columnWidth' ) );
		}

		it( 'should convert percentage columns to pixels when the table width becomes pixels', () => {
			_setModelData( model, modelTable( [ [ '[]a', 'b' ] ], { columnWidths: '40%,60%', tableWidth: '80%' } ) );

			editor.execute( 'tableWidth', { value: '300px' } );

			expect( model.document.getRoot().getChild( 0 ).getAttribute( 'tableWidth' ) ).toEqual( '300px' );
			expect( getColumnWidths() ).toEqual( [ '120px', '180px' ] );
		} );

		it( 'should convert pixel columns to percentages when the table width becomes a percentage', () => {
			_setModelData( model, modelTable( [ [ '[]a', 'b' ] ], { columnWidths: '100px,200px', tableWidth: '300px' } ) );

			editor.execute( 'tableWidth', { value: '90%' } );

			expect( model.document.getRoot().getChild( 0 ).getAttribute( 'tableWidth' ) ).toEqual( '90%' );
			expect( getColumnWidths() ).toEqual( [ '33.33%', '66.67%' ] );
		} );

		it( 'should leave the columns untouched when the width unit does not change', () => {
			_setModelData( model, modelTable( [ [ '[]a', 'b' ] ], { columnWidths: '40%,60%', tableWidth: '80%' } ) );

			editor.execute( 'tableWidth', { value: '50%' } );

			expect( getColumnWidths() ).toEqual( [ '40%', '60%' ] );
		} );

		it( 'should convert pixel columns to percentages when the table width is removed', () => {
			_setModelData( model, modelTable( [ [ '[]a', 'b' ] ], { columnWidths: '100px,200px', tableWidth: '300px' } ) );

			// Executing with no options removes the table width (and covers the default path when no options are passed).
			editor.execute( 'tableWidth' );

			expect( model.document.getRoot().getChild( 0 ).hasAttribute( 'tableWidth' ) ).toBe( false );
			expect( getColumnWidths() ).toEqual( [ '33.33%', '66.67%' ] );
		} );

		it( 'should do nothing for a non-resized table', () => {
			_setModelData( model, modelTable( [ [ '[]a', 'b' ] ] ) );

			editor.execute( 'tableWidth', { value: '300px' } );

			const table = model.document.getRoot().getChild( 0 );

			expect( table.getAttribute( 'tableWidth' ) ).toEqual( '300px' );
			expect( resizePlugin.getColumnGroupElement( table ) ).toBeUndefined();
		} );

		it( 'should undo the width change and the column reconciliation as a single step', () => {
			_setModelData( model, modelTable( [ [ '[]a', 'b' ] ], { columnWidths: '40%,60%', tableWidth: '80%' } ) );

			// Executed without a batch, the width change and the column-unit conversion must still share one batch,
			// so a single undo reverts both instead of leaving a pixel table with percentage columns.
			editor.execute( 'tableWidth', { value: '300px' } );

			expect( model.document.getRoot().getChild( 0 ).getAttribute( 'tableWidth' ) ).toEqual( '300px' );
			expect( getColumnWidths() ).toEqual( [ '120px', '180px' ] );

			editor.execute( 'undo' );

			expect( model.document.getRoot().getChild( 0 ).getAttribute( 'tableWidth' ) ).toEqual( '80%' );
			expect( getColumnWidths() ).toEqual( [ '40%', '60%' ] );
		} );

		it( 'should reconcile within a caller-provided batch, keeping it a single undo step', () => {
			_setModelData( model, modelTable( [ [ '[]a', 'b' ] ], { columnWidths: '40%,60%', tableWidth: '80%' } ) );

			// When the caller passes a batch, the width change and the reconciliation join it (no new batch is created).
			const batch = model.createBatch();

			editor.execute( 'tableWidth', { value: '300px', batch } );

			expect( model.document.getRoot().getChild( 0 ).getAttribute( 'tableWidth' ) ).toEqual( '300px' );
			expect( getColumnWidths() ).toEqual( [ '120px', '180px' ] );

			editor.execute( 'undo' );

			expect( model.document.getRoot().getChild( 0 ).getAttribute( 'tableWidth' ) ).toEqual( '80%' );
			expect( getColumnWidths() ).toEqual( [ '40%', '60%' ] );
		} );
	} );

	it( 'should have defined column widths in model', () => {
		_setModelData( model, modelTable( [
			[ '00', '01', '02' ],
			[ '10', '11', '12' ]
		], { columnWidths: '25%,25%,50%' } ) );

		expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '25%', '25%', '50%' ] );
	} );

	it( 'should have defined col widths in view', () => {
		_setModelData( model, modelTable( [
			[ '00', '01', '02' ],
			[ '10', '11', '12' ]
		], { columnWidths: '25%,25%,50%' } ) );

		const viewColWidths = [];

		for ( const item of view.createRangeIn( view.document.getRoot() ) ) {
			if ( item.item.is( 'element', 'col' ) ) {
				viewColWidths.push( item.item.getStyle( 'width' ) );
			}
		}

		expect( viewColWidths ).toEqual( [ '25%', '25%', '50%' ] );
	} );

	it( 'adds `resizeTableWidth` command', () => {
		expect( editor.commands.get( 'resizeTableWidth' ) ).toBeInstanceOf( TableWidthsCommand );
	} );

	it( 'adds `resizeColumnWidths` command', () => {
		expect( editor.commands.get( 'resizeColumnWidths' ) ).toBeInstanceOf( TableWidthsCommand );
	} );

	it( 'registers schema attributes as formatting', () => {
		expect( editor.model.schema.getAttributeProperties( 'columnWidth' ).isFormatting ).toBe( true );
	} );

	describe( 'conversion', () => {
		describe( 'upcast', () => {
			it( 'the table width style set on <figure> element to tableWidth attribute correctly', () => {
				editor.setData(
					`<figure class="table" style="width: 100%">
						<table>
							<colgroup>
								<col style="width:50%;">
								<col style="width:50%;">
							</colgroup>
							<tbody>
								<tr>
									<td>11</td>
									<td>12</td>
								</tr>
							</tbody>
						</table>
					</figure>`
				);

				expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
					'<table tableWidth="100%">' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>11</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>12</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="50%"></tableColumn>' +
							'<tableColumn columnWidth="50%"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>'
				);
			} );

			it( 'the pixel <col> widths to columnWidth attributes correctly', () => {
				editor.setData(
					`<figure class="table" style="width: 300px">
						<table>
							<colgroup>
								<col style="width:100px;">
								<col style="width:200px;">
							</colgroup>
							<tbody>
								<tr>
									<td>11</td>
									<td>12</td>
								</tr>
							</tbody>
						</table>
					</figure>`
				);

				expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
					'<table tableWidth="300px">' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>11</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>12</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="100px"></tableColumn>' +
							'<tableColumn columnWidth="200px"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>'
				);
			} );

			it( 'should not treat a nested width-less table as a pixel table (ignores the outer table width)', () => {
				// The inner table has no width of its own; the outer table's pixel width must not leak in and make
				// the inner pixel '<col>'s be treated as pixels.
				editor.setData(
					`<figure class="table" style="width:500px">
						<table>
							<tbody>
								<tr>
									<td>
										<table>
											<colgroup>
												<col style="width:100px;">
												<col style="width:100px;">
											</colgroup>
											<tbody><tr><td>a</td><td>b</td></tr></tbody>
										</table>
									</td>
									<td>x</td>
								</tr>
							</tbody>
						</table>
					</figure>`
				);

				const outerTable = model.document.getRoot().getChild( 0 );
				const nestedTable = [ ...model.createRangeIn( outerTable ).getItems() ]
					.find( item => item.is( 'element', 'table' ) && item !== outerTable );

				// The nested pixel columns are not kept as pixels (the outer 500px width does not leak in).
				expect( getTableColumnsWidths( nestedTable ).every( width => width.endsWith( '%' ) ) ).toBe( true );
			} );

			it( 'the table width style set on <table> element to tableWidth attribute correctly', () => {
				editor.setData(
					`<table class="table" style="width: 100%">
						<colgroup>
							<col style="width:50%;">
							<col style="width:50%;">
						</colgroup>
						<tbody>
							<tr>
								<td>11</td>
								<td>12</td>
							</tr>
						</tbody>
					</table>`
				);

				expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
					'<table tableWidth="100%">' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>11</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>12</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="50%"></tableColumn>' +
							'<tableColumn columnWidth="50%"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>'
				);
			} );

			it( 'the table width style set on <figure> element and on <table> should be convert to tableWidth attribute correctly', () => {
				editor.setData(
					`<figure class="table" style="width: 200px">
						<table style="width:100px">
							<colgroup>
								<col style="width:50%;">
								<col style="width:50%;">
							</colgroup>
							<tbody>
								<tr>
									<td>11</td>
									<td>12</td>
								</tr>
							</tbody>
						</table>
					</figure>`
				);

				expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
					'<table tableWidth="200px">' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>11</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>12</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="50%"></tableColumn>' +
							'<tableColumn columnWidth="50%"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>'
				);
			} );

			describe( 'when upcasting <colgroup> element', () => {
				it( 'should handle the correct number of <col> elements', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:33.33%;">
									<col style="width:33.33%;">
									<col style="width:33.34%;">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.34%"></tableColumn>' +
						'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should handle too small number of <col> elements', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:33.33%;">
									<col style="width:33.33%;">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.34%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should handle too big number of <col> elements', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:33.33%;">
									<col style="width:33.33%;">
									<col style="width:33.34%;">
									<col style="width:33.33%;">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.34%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should handle <col> with pixel width', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:33.33%;">
									<col style="width:33.33%;">
									<col style="width:450px">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.34%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should handle <col> with pt width', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:30pt;">
									<col style="width:30pt;">
									<col style="width:60pt">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="25%"></tableColumn>' +
								'<tableColumn columnWidth="25%"></tableColumn>' +
								'<tableColumn columnWidth="50%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should handle <col> with pt width summing to less than 100', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:15pt;">
									<col style="width:15pt;">
									<col style="width:30pt">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="25%"></tableColumn>' +
								'<tableColumn columnWidth="25%"></tableColumn>' +
								'<tableColumn columnWidth="50%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should adjust the missing column widths proportionally', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:50%;">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="50%"></tableColumn>' +
								'<tableColumn columnWidth="25%"></tableColumn>' +
								'<tableColumn columnWidth="25%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should handle the incorrect elements inside', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<p style="width:33.33%;"></p>
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.34%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should not convert if colgroup was already converted', () => {
					editor.conversion.for( 'upcast' ).add( dispatcher => {
						dispatcher.on( 'element:colgroup', ( evt, data, conversionApi ) => {
							conversionApi.consumable.consume( data.viewItem, { name: true } );
							data.modelRange = conversionApi.writer.createRange( data.modelCursor );
						}, { priority: 'highest' } );
					} );

					editor.setData(
						`<figure class="table" style="width: 100%">
							<table>
								<colgroup>
									<col style="width:50%;">
									<col style="width:50%;">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table tableWidth="100%">' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
						'</table>'
					);
				} );

				it( 'should apply auto width if <col> element does not have style specified', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col>
									<col style="width:33.33%;">
									<col style="width:33.34%;">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.33%"></tableColumn>' +
								'<tableColumn columnWidth="33.34%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should convert the `col[span]` attribute', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:10%;" span="2">
									<col style="width:50%;">
									<col style="width:10%;" span="3">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
										<td>14</td>
										<td>15</td>
										<td>16</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>14</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>15</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>16</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="10%"></tableColumn>' +
								'<tableColumn columnWidth="10%"></tableColumn>' +
								'<tableColumn columnWidth="50%"></tableColumn>' +
								'<tableColumn columnWidth="10%"></tableColumn>' +
								'<tableColumn columnWidth="10%"></tableColumn>' +
								'<tableColumn columnWidth="10%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should handle the `col[span]` attribute and missing cols', () => {
					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:10%;" span="2">
									<col style="width:50%;">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
										<td>14</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>14</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="10%"></tableColumn>' +
								'<tableColumn columnWidth="10%"></tableColumn>' +
								'<tableColumn columnWidth="50%"></tableColumn>' +
								'<tableColumn columnWidth="30%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'should keep all columns when <col> elements have marker boundaries', () => {
					editor.conversion.for( 'upcast' ).dataToMarker( { view: 'foo' } );

					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:20%;">
									<col style="width:30%;" data-foo-start-before="bar">
									<col style="width:50%;" data-foo-end-after="bar">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>11</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>12</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>13</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="20%"></tableColumn>' +
								'<tableColumn columnWidth="30%"></tableColumn>' +
								'<tableColumn columnWidth="50%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);

					const tableColumnGroup = model.document.getRoot().getNodeByPath( [ 0, 1 ] );
					const markerRange = model.markers.get( 'foo:bar' ).getRange();

					expect( markerRange.start.isEqual( model.createPositionAt( tableColumnGroup, 1 ) ) ).toBe( true );
					expect( markerRange.end.isEqual( model.createPositionAt( tableColumnGroup, 3 ) ) ).toBe( true );
				} );

				it( 'should not add the missing columns to a marker that ends after the last <col> element', () => {
					editor.conversion.for( 'upcast' ).dataToMarker( { view: 'foo' } );

					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:20%;" data-foo-start-before="bar">
									<col style="width:30%;" data-foo-end-after="bar">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					const table = model.document.getRoot().getChild( 0 );
					const tableColumnGroup = table.getChild( 1 );
					const markerRange = model.markers.get( 'foo:bar' ).getRange();

					expect( resizePlugin.getTableColumnsWidths( table ) ).toEqual( [ '20%', '30%', '50%' ] );
					expect( markerRange.start.isEqual( model.createPositionAt( tableColumnGroup, 0 ) ) ).toBe( true );
					expect( markerRange.end.isEqual( model.createPositionAt( tableColumnGroup, 2 ) ) ).toBe( true );
				} );

				it( 'should keep all columns when the first <tr> element has marker boundaries', () => {
					editor.conversion.for( 'upcast' ).dataToMarker( { view: 'foo' } );

					editor.setData(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:20%;">
									<col style="width:30%;">
									<col style="width:50%;">
								</colgroup>
								<tbody>
									<tr data-foo-start-before="bar" data-foo-end-after="bar">
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					const table = model.document.getRoot().getChild( 0 );
					const markerRange = model.markers.get( 'foo:bar' ).getRange();

					expect( resizePlugin.getTableColumnsWidths( table ) ).toEqual( [ '20%', '30%', '50%' ] );
					expect( markerRange.start.isEqual( model.createPositionAt( table, 0 ) ) ).toBe( true );
					expect( markerRange.end.isEqual( model.createPositionAt( table, 1 ) ) ).toBe( true );
				} );

				it( 'should keep all columns and the marker range when <col> elements with marker boundaries are parsed', () => {
					editor.conversion.for( 'upcast' ).dataToMarker( { view: 'foo' } );

					const fragment = editor.data.parse(
						`<figure class="table">
							<table>
								<colgroup>
									<col style="width:20%;">
									<col style="width:30%;" data-foo-start-before="bar">
									<col style="width:50%;" data-foo-end-after="bar">
								</colgroup>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
										<td>13</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					const tableColumnGroup = fragment.getNodeByPath( [ 0, 1 ] );
					const markerRange = fragment.markers.get( 'foo:bar' );

					expect( Array.from( tableColumnGroup.getChildren(), column => column.getAttribute( 'columnWidth' ) ) )
						.toEqual( [ '20%', '30%', '50%' ] );
					expect( markerRange.start.isEqual( model.createPositionAt( tableColumnGroup, 1 ) ) ).toBe( true );
					expect( markerRange.end.isEqual( model.createPositionAt( tableColumnGroup, 3 ) ) ).toBe( true );
				} );

				describe( 'with HTML comments', () => {
					let htmlCommentEditor;

					beforeEach( async () => {
						htmlCommentEditor = await createEditor( {}, [ HtmlComment ] );
					} );

					afterEach( async () => {
						await htmlCommentEditor.destroy();
					} );

					it( 'should keep all columns when HTML comments separate <col> elements', () => {
						htmlCommentEditor.setData(
							'<figure class="table">' +
								'<table>' +
									'<colgroup>' +
										'<col style="width:20%;">' +
										'<!-- c -->' +
										'<col style="width:30%;">' +
										'<col style="width:50%;">' +
									'</colgroup>' +
									'<tbody>' +
										'<tr>' +
											'<td>11</td>' +
											'<td>12</td>' +
											'<td>13</td>' +
										'</tr>' +
									'</tbody>' +
								'</table>' +
							'</figure>'
						);

						const table = htmlCommentEditor.model.document.getRoot().getChild( 0 );

						expect( htmlCommentEditor.plugins.get( 'TableColumnResizeEditing' ).getTableColumnsWidths( table ) )
							.toEqual( [ '20%', '30%', '50%' ] );
					} );
				} );
			} );

			it( 'should consume ck-table-resized class during table conversion', () => {
				const upcastSpy = vi.fn( ( evt, data, conversionApi ) => {
					expect( conversionApi.consumable.test( data.viewItem, { classes: 'ck-table-resized' } ) ).toBe( false );
				} );

				editor.data.upcastDispatcher.on( 'element:table', upcastSpy, { priority: 'lowest' } );
				editor.setData( '<figure class="table"><table class="ck-table-resized">xyz</table></figure>' );

				expect( upcastSpy ).toHaveBeenCalled();
			} );

			describe( 'table nested in another element', () => {
				let blockQuoteEditor;

				beforeEach( async () => {
					blockQuoteEditor = await createEditor( {}, [ BlockQuote ] );
				} );

				afterEach( async () => {
					await blockQuoteEditor.destroy();
				} );

				it( 'should remove a leading empty row instead of placing it after the column group', () => {
					blockQuoteEditor.setData(
						'<blockquote><table><colgroup><col></colgroup><tr></tr><tr><td>a</td></tr></table></blockquote>'
					);

					expect( _getModelData( blockQuoteEditor.model, { withoutSelection: true } ) ).toBe(
						'<blockQuote>' +
							'<table>' +
								'<tableRow>' +
									'<tableCell>' +
										'<paragraph>a</paragraph>' +
									'</tableCell>' +
								'</tableRow>' +
								'<tableColumnGroup>' +
									'<tableColumn columnWidth="100%"></tableColumn>' +
								'</tableColumnGroup>' +
							'</table>' +
						'</blockQuote>'
					);
				} );
			} );
		} );

		describe( 'downcast', () => {
			it( 'the tableWidth attribute correctly', () => {
				_setModelData( model, modelTable( [
					[ '11', '12' ]
				], { columnWidths: '50%,50%', tableWidth: '100%' } ) );

				expect( editor.getData() ).toBe(
					'<figure class="table" style="width:100%;">' +
						'<table class="ck-table-resized">' +
							'<colgroup>' +
								'<col style="width:50%;">' +
								'<col style="width:50%;">' +
							'</colgroup>' +
							'<tbody>' +
								'<tr>' +
									'<td>11</td>' +
									'<td>12</td>' +
								'</tr>' +
							'</tbody>' +
						'</table>' +
					'</figure>'
				);
			} );

			it( 'should remove <colgroup> element if <tableColumnGroup> element was removed', () => {
				_setModelData( model, modelTable( [
					[ '11', '12' ]
				], { columnWidths: '50%,50%', tableWidth: '100%' } ) );

				model.change( writer => {
					const tableColumnGroup = resizePlugin.getColumnGroupElement( model.document.getRoot().getChild( 0 ) );

					writer.remove( tableColumnGroup );
				} );

				expect( editor.getData() ).toBe(
					'<figure class="table" style="width:100%;">' +
						'<table>' +
							'<tbody>' +
								'<tr>' +
									'<td>11</td>' +
									'<td>12</td>' +
								'</tr>' +
							'</tbody>' +
						'</table>' +
					'</figure>'
				);
			} );
		} );

		describe( 'model change integration', () => {
			describe( 'and the widhtStrategy is "manualWidth"', () => {
				it( 'should create resizers when table is inserted', () => {
					editor.execute( 'insertTable' );

					model.change( writer => {
						const table = model.document.getRoot().getChild( 0 );

						writer.setAttribute( 'widthStrategy', 'manualWidth', table );
					} );

					const domTable = getDomTable( view );
					const resizers = Array.from( domTable.querySelectorAll( '.ck-table-column-resizer' ) );

					expect( resizers.length ).toBe( 4 );
				} );

				it( 'should create resizers when row is inserted', () => {
					_setModelData( model, modelTable( [
						[ '00', '01', '02' ],
						[ '10', '11', '[12]' ]
					], { columnWidths: '25%,25%,50%' } ) );

					editor.execute( 'insertTableRowBelow' );

					const domTable = getDomTable( view );
					const resizers = Array.from( domTable.querySelectorAll( '.ck-table-column-resizer' ) );

					expect( resizers.length ).toBe( 9 );
				} );

				it( 'should create resizers when cell from splitting is inserted', () => {
					_setModelData( model, modelTable( [
						[ '00', '01', '02' ],
						[ '10', '11', '[12]' ]
					], { columnWidths: '25%,25%,50%' } ) );

					editor.execute( 'splitTableCellVertically' );

					const domTable = getDomTable( view );
					const resizers = Array.from( domTable.querySelectorAll( '.ck-table-column-resizer' ) );

					expect( resizers.length ).toBe( 7 );
				} );
			} );
		} );
	} );

	describe( 'post-fixer', () => {
		it( 'should find and allow for resizing nested tables', () => {
			editor.setData(
				`<figure class="table">
					<table>
						<tbody
							<tr>
								<td>
									<figure class="table">
										<table>
											<tbody>
												<tr>
													<td>20</td>
													<td>21</td>
												</tr>
											</tbody>
										</table>
									</figure>
								</td>
								<td>11</td>
							</tr>
						</tbody>
					</table>
				</figure>`
			);

			expect( document.getElementsByClassName( 'ck-table-column-resizer' ).length ).toBe( 4 );
		} );
	} );

	describe( '_isResizingAllowed property', () => {
		describe( 'should be set to "false"', () => {
			it( 'if editor is in the read-only mode', () => {
				editor.enableReadOnlyMode( 'test' );

				expect( resizePlugin._isResizingAllowed ).toBe( false );
			} );

			it( 'if the TableColumnResize plugin is disabled', () => {
				editor.plugins.get( 'TableColumnResize' ).isEnabled = false;

				expect( resizePlugin._isResizingAllowed ).toBe( false );
			} );

			it( 'if resizeTableWidth command is disabled', () => {
				editor.commands.get( 'resizeTableWidth' ).isEnabled = false;

				expect( resizePlugin._isResizingAllowed ).toBe( false );
			} );

			it( 'if resizeColumnWidths command is disabled', () => {
				editor.commands.get( 'resizeColumnWidths' ).isEnabled = false;

				expect( resizePlugin._isResizingAllowed ).toBe( false );
			} );
		} );

		describe( 'should be set to "true"', () => {
			it( 'if the editor is not read-only and plugin and commands are enabled', () => {
				editor.plugins.get( 'TableColumnResize' ).isEnabled = true;
				editor.commands.get( 'resizeTableWidth' ).isEnabled = true;
				editor.commands.get( 'resizeColumnWidths' ).isEnabled = true;

				expect( resizePlugin._isResizingAllowed ).toBe( true );
			} );
		} );

		describe( 'should change value to "false"', () => {
			it( 'if editor was switched to the read-only mode at runtime', () => {
				const spy = vi.fn();
				editor.listenTo( resizePlugin, 'change:_isResizingAllowed', spy );

				editor.enableReadOnlyMode( 'test' );

				expect( spy, 'Property value should have changed once' ).toHaveBeenCalledTimes( 1 );
				expect( resizePlugin._isResizingAllowed ).toBe( false );
			} );

			it( 'if the TableResizeEditing plugin was disabled at runtime', () => {
				const spy = vi.fn();

				editor.listenTo( resizePlugin, 'change:_isResizingAllowed', spy );

				editor.plugins.get( 'TableColumnResize' ).isEnabled = false;

				expect( spy, 'Property value should have changed once' ).toHaveBeenCalledTimes( 1 );
				expect( resizePlugin._isResizingAllowed ).toBe( false );
			} );

			it( 'if resizeTableWidth command was disabled at runtime', () => {
				const spy = vi.fn();

				editor.listenTo( resizePlugin, 'change:_isResizingAllowed', spy );

				editor.commands.get( 'resizeTableWidth' ).isEnabled = false;

				expect( spy, 'Property value should have changed once' ).toHaveBeenCalledTimes( 1 );
				expect( resizePlugin._isResizingAllowed ).toBe( false );
			} );

			it( 'if resizeColumnWidths command was disabled at runtime', () => {
				const spy = vi.fn();

				editor.listenTo( resizePlugin, 'change:_isResizingAllowed', spy );

				editor.commands.get( 'resizeColumnWidths' ).isEnabled = false;

				expect( spy, 'Property value should have changed once' ).toHaveBeenCalledTimes( 1 );
				expect( resizePlugin._isResizingAllowed ).toBe( false );
			} );
		} );

		describe( 'should change value to "true"', () => {
			it( 'if read-only mode was disabled at runtime', () => {
				editor.enableReadOnlyMode( 'test' );

				const spy = vi.fn();

				editor.listenTo( resizePlugin, 'change:_isResizingAllowed', spy );

				editor.disableReadOnlyMode( 'test' );

				expect( spy, 'Property value should have changed once' ).toHaveBeenCalledTimes( 1 );
				expect( resizePlugin._isResizingAllowed ).toBe( true );
			} );

			it( 'if the TableResizeEditing plugin was enabled at runtime', () => {
				editor.plugins.get( 'TableColumnResize' ).isEnabled = false;

				const spy = vi.fn();

				editor.listenTo( resizePlugin, 'change:_isResizingAllowed', spy );

				editor.plugins.get( 'TableColumnResize' ).isEnabled = true;

				expect( spy, 'Property value should have changed once' ).toHaveBeenCalledTimes( 1 );
				expect( resizePlugin._isResizingAllowed ).toBe( true );
			} );

			it( 'if resizeTableWidth command was enabled at runtime', () => {
				editor.commands.get( 'resizeTableWidth' ).isEnabled = false;

				const spy = vi.fn();

				editor.listenTo( resizePlugin, 'change:_isResizingAllowed', spy );

				editor.commands.get( 'resizeTableWidth' ).isEnabled = true;

				expect( spy, 'Property value should have changed once' ).toHaveBeenCalledTimes( 1 );
				expect( resizePlugin._isResizingAllowed ).toBe( true );
			} );

			it( 'if resizeColumnWidths command was enabled at runtime', () => {
				editor.commands.get( 'resizeColumnWidths' ).isEnabled = false;

				const spy = vi.fn();

				editor.listenTo( resizePlugin, 'change:_isResizingAllowed', spy );

				editor.commands.get( 'resizeColumnWidths' ).isEnabled = true;

				expect( spy, 'Property value should have changed once' ).toHaveBeenCalledTimes( 1 );
				expect( resizePlugin._isResizingAllowed ).toBe( true );
			} );
		} );

		it( 'editable should not have the "ck-column-resize_disabled" class if "_isResizingAllowed" is set to "true"', () => {
			resizePlugin._isResizingAllowed = true;

			expect( editor.editing.view.document.getRoot().hasClass( 'ck-column-resize_disabled' ) ).toBe( false );
		} );

		it( 'editable should have the "ck-column-resize_disabled" class if "_isResizingAllowed" is set to "false"', () => {
			resizePlugin._isResizingAllowed = false;

			expect( editor.editing.view.document.getRoot().hasClass( 'ck-column-resize_disabled' ) ).toBe( true );
		} );
	} );

	describe( 'resize cursor', () => {
		const RESIZE_CURSOR_CLASS = 'ck-table-column-resize__resizing-cursor';

		afterEach( () => {
			document.body.classList.remove( RESIZE_CURSOR_CLASS );
		} );

		it( 'should be absent before any resize starts', () => {
			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( false );
		} );

		it( 'should not be added while only hovering the resizer', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.over( editor, getDomResizer( getDomTable( view ), 0, 0 ) );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( false );
		} );

		it( 'should be added once dragging actually starts', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( resizePlugin._isResizingActive ).toBe( true );
			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( true );
		} );

		it( 'should be removed on mouseup', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( true );

			tableColumnResizeMouseSimulator.up( editor );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( false );
		} );

		it( 'should be removed if resizing becomes disallowed mid-drag', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( true );

			resizePlugin._isResizingAllowed = false;

			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( false );
		} );

		it( 'should stay absent on mouseup if resizing was never started', () => {
			tableColumnResizeMouseSimulator.up( editor );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( false );
		} );

		it( 'should fire "change:_isResizingActive" once when a drag starts and once when it ends', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const spy = vi.fn();

			editor.listenTo( resizePlugin, 'change:_isResizingActive', spy );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( spy ).toHaveBeenCalledTimes( 1 );

			// Further drag steps within the same resize must not re-fire the change event.
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( spy ).toHaveBeenCalledTimes( 1 );

			tableColumnResizeMouseSimulator.up( editor );

			expect( spy ).toHaveBeenCalledTimes( 2 );
		} );

		it( 'should be removed if the editor is destroyed while a resize is active', async () => {
			resizePlugin._isResizingActive = true;

			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( true );

			await editor.destroy();
			editor = null;

			expect( document.body.classList.contains( RESIZE_CURSOR_CLASS ) ).toBe( false );
		} );
	} );

	describe( 'does not start resizing', () => {
		it( 'if not clicked on the resizer', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.down( editor, view.getDomRoot() );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );

			tableColumnResizeMouseSimulator.over( editor, view.getDomRoot() );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );

			tableColumnResizeMouseSimulator.out( editor, view.getDomRoot() );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );

		it( 'if resizing is not allowed', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			resizePlugin._isResizingAllowed = false;

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );

			tableColumnResizeMouseSimulator.over( editor, getDomResizer( getDomTable( view ), 0, 0 ) );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );

			tableColumnResizeMouseSimulator.out( editor, getDomResizer( getDomTable( view ), 0, 0 ) );

			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );

		it( 'without dragging', () => {
			// Test-specific.
			const columnToResizeIndex = 0;
			const mouseMovementVector = { x: 0, y: 0 };

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			// Test-agnostic.
			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 1 );

			const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

			assertModelWidthsSum( finalModelColumnWidthsPc );

			const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

			assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
			const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
				initialViewColumnWidthsPx,
				mouseMovementVector,
				contentDirection,
				columnToResizeIndex
			);

			assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
		} );

		it( 'without mousedown event before mousemove', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			// tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );

		it( 'after mouseover sets resizer sizes, after mouseout removes them', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const tableRect = getDomTableRects( getDomTable( view ) );

			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
			const resizerBeforeMouseOver = getDomResizer( getDomTable( view ), 0, 0 );

			expect( resizerBeforeMouseOver.outerHTML ).toBe( '<div class="ck-table-column-resizer"></div>' );
			expect( getComputedStyle( resizerBeforeMouseOver, 'top' ) ).toBe( '0px' );
			expect( getComputedStyle( resizerBeforeMouseOver, 'bottom' ) ).toBe( '0px' );

			tableColumnResizeMouseSimulator.over( editor, getDomResizer( getDomTable( view ), 0, 0 ) );

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
			const resizerAfterMouseOver = getDomResizer( getDomTable( view ), 0, 0 );

			const resizerRect = new Rect( resizerAfterMouseOver.parentElement );

			const top = Number( ( tableRect.top - resizerRect.top ).toFixed( 4 ) );
			const bottom = Number( ( resizerRect.bottom - tableRect.bottom ).toFixed( 4 ) );

			expect( getComputedStyle( resizerAfterMouseOver, 'top' ) ).toBe( top + 'px' );
			expect( getComputedStyle( resizerAfterMouseOver, 'bottom' ) ).toBe( bottom + 'px' );

			expect( resizerAfterMouseOver.outerHTML ).toBe(
				`<div class="ck-table-column-resizer" style="bottom:${ bottom }px;top:${ top }px;"></div>`
			);

			const resizerAfterMouseOut = getDomResizer( getDomTable( view ), 0, 0 );

			tableColumnResizeMouseSimulator.out( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( getComputedStyle( resizerAfterMouseOut, 'top' ) ).toBe( '0px' );
			expect( getComputedStyle( resizerAfterMouseOut, 'bottom' ) ).toBe( '0px' );

			expect( resizerAfterMouseOut.outerHTML ).toBe(
				'<div class="ck-table-column-resizer"></div>'
			);

			expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );
	} );

	describe( 'while resizing', () => {
		it( 'cancels resizing if resizing is not allowed during mousemove (plugin does not allow)', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			resizePlugin._isResizingAllowed = false;

			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );

		it( 'cancels resizing if resizing is not allowed during mousemove (readonly mode)', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			model.document.isReadOnly = true;

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );

		it( 'does nothing on mouseup if resizing was not started', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			tableColumnResizeMouseSimulator.up( editor );

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );

		it( 'does not reset the resizer styles on mouseup if the resizer is still hovered', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.over( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			const domResizer = getDomResizer( getDomTable( view ), 0, 0 );

			// The `top`/`bottom` styles are applied while hovering/resizing the resizer.
			expect( domResizer.style.top ).not.toBe( '' );
			expect( domResizer.style.bottom ).not.toBe( '' );

			// Simulate the resizer element still being hovered by the pointer at the moment of mouseup.
			// In a headless browser the `:hover` pseudo-class cannot be triggered reliably, so the
			// `matches()` call is forced to report a hover for the `:hover` selector only.
			const originalMatches = domResizer.matches.bind( domResizer );
			const matchesStub = vi.spyOn( domResizer, 'matches' ).mockImplementation(
				selector => selector === ':hover' ? true : originalMatches( selector )
			);

			tableColumnResizeMouseSimulator.up( editor );

			expect( matchesStub ).toHaveBeenCalledWith( ':hover' );

			// Because the resizer is hovered, its styles must NOT be reset.
			expect( domResizer.style.top ).not.toBe( '' );
			expect( domResizer.style.bottom ).not.toBe( '' );
		} );

		it( 'does not clean the resizer styles on mouseover if resizing was not finished', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const tableRect = getDomTableRects( getDomTable( view ) );

			tableColumnResizeMouseSimulator.over( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			const resizerAfterMouseOver = getDomResizer( getDomTable( view ), 0, 0 );
			const resizerRect = new Rect( resizerAfterMouseOver.parentElement );

			const top = Number( ( tableRect.top - resizerRect.top ).toFixed( 4 ) );
			const bottom = Number( ( resizerRect.bottom - tableRect.bottom ).toFixed( 4 ) );

			expect( getComputedStyle( resizerAfterMouseOver, 'top' ) ).toBe( top + 'px' );
			expect( getComputedStyle( resizerAfterMouseOver, 'bottom' ) ).toBe( bottom + 'px' );

			expect( resizerAfterMouseOver.outerHTML ).toBe(
				`<div class="ck-table-column-resizer ck-table-column-resizer__active" style="bottom:${ bottom }px;top:${ top }px;"></div>`
			);

			const resizerAfterMouseOut = getDomResizer( getDomTable( view ), 0, 0 );

			tableColumnResizeMouseSimulator.out( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( getComputedStyle( resizerAfterMouseOut, 'top' ) ).toBe( top + 'px' );
			expect( getComputedStyle( resizerAfterMouseOut, 'bottom' ) ).toBe( bottom + 'px' );

			expect( resizerAfterMouseOut.outerHTML ).toBe(
				`<div class="ck-table-column-resizer ck-table-column-resizer__active" style="bottom:${ bottom }px;top:${ top }px;"></div>`
			);
		} );

		it( 'does not change the widths if the movement vector was {0,0}', () => {
			// Test-specific.
			const columnToResizeIndex = 0;
			const mouseMovementVector = { x: 0, y: 0 };

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '25%,25%,50%', tableWidth: '40%' } ) );

			// Test-agnostic.
			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

			const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

			assertModelWidthsSum( finalModelColumnWidthsPc );

			const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

			assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
				initialViewColumnWidthsPx,
				mouseMovementVector,
				contentDirection,
				columnToResizeIndex
			);

			assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
		} );

		describe( 'cancels resizing if resizing is not allowed during mouseup', () => {
			it( 'if only columnWidths was changed', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '40%' } ) );

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

				resizePlugin._isResizingAllowed = false;

				tableColumnResizeMouseSimulator.up( editor );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
				expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
			} );

			it( 'if columnWidths was set for the first time', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				] ) );

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

				resizePlugin._isResizingAllowed = false;

				tableColumnResizeMouseSimulator.up( editor );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
				expect( getColumnGroupElement( model.document.getRoot().getChild( 0 ) ) ).toBeUndefined();
			} );

			it( 'if tableWidth was changed', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '40%' } ) );

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: 10, y: 0 } );

				resizePlugin._isResizingAllowed = false;

				tableColumnResizeMouseSimulator.up( editor );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
				expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
			} );

			it( 'if tableWidth was set for the first time', () => {
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%' } ) );

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: 10, y: 0 } );

				resizePlugin._isResizingAllowed = false;

				tableColumnResizeMouseSimulator.up( editor );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
				expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
			} );
		} );

		describe( 'right or left', () => {
			it( 'shrinks the first table column on dragging left', () => {
				// Test-specific.
				const columnToResizeIndex = 0;
				const mouseMovementVector = { x: -10, y: 0 };

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '25%,25%,50%', tableWidth: '100%' } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'shrinks the first table header column on dragging left', () => {
				// Test-specific.
				const columnToResizeIndex = 0;
				const mouseMovementVector = { x: -10, y: 0 };

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '25%,25%,50%', tableWidth: '100%', headingColumns: 1 } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'expands the first table column on dragging right', () => {
				// Test-specific.
				const columnToResizeIndex = 0;
				const mouseMovementVector = { x: 10, y: 0 };

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '25%,25%,50%', tableWidth: '100%' } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'shrinks the last column on dragging left', () => {
				// Test-specific.
				const columnToResizeIndex = 2;
				const mouseMovementVector = { x: -10, y: 0 };

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '25%,25%,50%', tableWidth: '100%' } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'correctly resizes a table with only header rows', () => {
				// Test-specific.
				const columnToResizeIndex = 0;
				const mouseMovementVector = { x: 10, y: 0 };

				_setModelData( model, modelTable( [ [ '0', '1' ] ], { headingRows: '1', columnWidths: '50%,50%' } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'correctly resizes a table with only footer rows', () => {
				// Test-specific.
				const columnToResizeIndex = 0;
				const mouseMovementVector = { x: 10, y: 0 };

				_setModelData( model, modelTable( [ [ '0', '1' ] ], { footerRows: '1', columnWidths: '50%,50%' } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'does not remove column when it was shrinked to negative width', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 1;
				const initialColumnWidth = getColumnWidth( getDomTable( view ), columnToResizeIndex );
				const mouseMovementVector = { x: -( initialColumnWidth * 1.05 ), y: 0 };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

				expect( view.document.getRoot()
					.getChild( 0 ) // figure
					.getChild( 1 ) // table
					.getChild( 1 ) // tbody
					.getChild( 0 ) // tr
					.childCount
				).toBe( 3 );
			} );

			it( 'does not remove column when adjacent column was expanded over it', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 0;
				const initialColumnWidth = getColumnWidth( getDomTable( view ), columnToResizeIndex );
				const mouseMovementVector = { x: ( initialColumnWidth * 1.05 ), y: 0 };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

				expect( view.document.getRoot()
					.getChild( 0 ) // figure
					.getChild( 1 ) // table
					.getChild( 1 ) // tbody
					.getChild( 0 ) // tr
					.childCount
				).toBe( 3 );
			} );

			it( 'resizes column with a colspan in the first row', () => {
				// Test-specific.
				const columnToResizeIndex = 0;
				const mouseMovementVector = { x: -10, y: 0 };

				_setModelData( model, modelTable( [
					[ { contents: '00', colspan: 2 }, '02' ],
					[ '10', '11', '12' ],
					[ '20', '21', '22' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 1 );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'resizes correct column with a rowspan in the last column', () => {
				// Test-specific.
				const columnToResizeIndex = 1;
				const mouseMovementVector = { x: -10, y: 0 };

				_setModelData( model, modelTable( [
					[ '00', '01', { contents: '02', rowspan: 3 } ],
					[ '10', '11' ],
					[ '20', '21' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 2 );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			describe( 'in editor with TableProperties, where there are 2 tables: centered and aligned', () => {
				let editor, view, editorElement;

				beforeEach( async () => {
					editorElement = document.createElement( 'div' );
					document.body.appendChild( editorElement );
					editor = await createEditor( null, [ TableProperties ] );

					view = editor.editing.view;
					contentDirection = editor.locale.contentLanguageDirection;
				} );

				afterEach( async () => {
					if ( editorElement ) {
						editorElement.remove();
					}

					if ( editor ) {
						await editor.destroy();
					}
				} );

				it( 'shrinks the table twice as much when resizing centered table as compared to aligned table', () => {
					const columnToResizeIndex = 1;
					const mouseMovementVector = { x: -10, y: 0 };

					editor.setData(
						`<figure class="table" style="float:left;width:500px;">
							<table>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 0 );

					const alignedTableColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

					editor.setData(
						`<figure class="table" style="width:500px;">
							<table>
								<tbody>
									<tr>
										<td>11</td>
										<td>12</td>
									</tr>
								</tbody>
							</table>
						</figure>`
					);

					tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 0 );

					const centeredTableColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
					const widthDifference = centeredTableColumnWidthsPx[ 1 ] - alignedTableColumnWidthsPx[ 1 ];

					expect( Math.abs( widthDifference - mouseMovementVector.x ) < PIXEL_PRECISION ).toBe( true );
				} );
			} );

			it( 'should not treat layout table as centered table (if not centered)', () => {
				const columnToResizeIndex = 1;

				// 10px mouse movement.
				const mouseMovementVector = { x: 10, y: 0 };

				_setModelData( model,
					'<table tableWidth="500px" tableType="layout">' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="250px"></tableColumn>' +
							'<tableColumn columnWidth="250px"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>'
				);

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 0 );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				const widthChange = finalViewColumnWidthsPx[ 1 ] - initialViewColumnWidthsPx[ 1 ];

				expect( Math.abs( widthChange - mouseMovementVector.x ) ).toBeLessThanOrEqual( 1 );
			} );

			it( 'should treat layout table as centered table (if centered)', () => {
				const columnToResizeIndex = 1;

				// 10px mouse movement.
				const mouseMovementVector = { x: 10, y: 0 };

				_setModelData( model,
					'<table tableWidth="500px" tableType="layout" tableAlignment="center">' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="250px"></tableColumn>' +
							'<tableColumn columnWidth="250px"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>'
				);

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 0 );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				// In centered layout table, the change is doubled.
				const widthChange = finalViewColumnWidthsPx[ 1 ] - initialViewColumnWidthsPx[ 1 ];

				expect( Math.abs( Math.ceil( widthChange - mouseMovementVector.x * 2 ) ) ).toBeLessThanOrEqual( 1 );
			} );

			it( 'should not treat table with `align=right` default as centered', async () => {
				await editor.destroy();
				editor = await createEditor( {
					table: {
						tableProperties: {
							defaultProperties: {
								alignment: 'right'
							}
						}
					}
				} );

				model = editor.model;
				view = editor.editing.view;
				contentDirection = editor.locale.contentLanguageDirection;
				resizePlugin = editor.plugins.get( 'TableColumnResizeEditing' );

				const columnToResizeIndex = 1;

				// 10px mouse movement.
				const mouseMovementVector = { x: 10, y: 0 };

				_setModelData( model,
					'<table tableWidth="500px">' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="250px"></tableColumn>' +
							'<tableColumn columnWidth="250px"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>'
				);

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 0 );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				const widthChange = finalViewColumnWidthsPx[ 1 ] - initialViewColumnWidthsPx[ 1 ];

				expect( Math.abs( widthChange - mouseMovementVector.x ) ).toBeLessThanOrEqual( 1 );
			} );

			it( 'should treat table with default `align=center` as centered', async () => {
				await editor.destroy();
				editor = await createEditor( {
					table: {
						tableProperties: {
							defaultProperties: {
								alignment: 'center'
							}
						}
					}
				} );

				model = editor.model;
				view = editor.editing.view;
				contentDirection = editor.locale.contentLanguageDirection;
				resizePlugin = editor.plugins.get( 'TableColumnResizeEditing' );

				const columnToResizeIndex = 1;

				// 10px mouse movement.
				const mouseMovementVector = { x: 10, y: 0 };

				_setModelData( model,
					'<table tableWidth="500px">' +
						'<tableRow>' +
							'<tableCell><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="250px"></tableColumn>' +
							'<tableColumn columnWidth="250px"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>'
				);

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector, 0 );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				// In centered table, the change is doubled.
				const widthChange = finalViewColumnWidthsPx[ 1 ] - initialViewColumnWidthsPx[ 1 ];

				expect( Math.abs( Math.ceil( widthChange - mouseMovementVector.x * 2 ) ) ).toBeLessThanOrEqual( 1 );
			} );

			describe( 'nested table', () => {
				it( 'correctly shrinks when the last column is dragged to the left', () => {
					// Test-specific.
					const columnToResizeIndex = 1;
					const mouseMovementVector = { x: -10, y: 0 };

					_setModelData( editor.model,
						'<table tableWidth="100%">' +
							'<tableRow>' +
								'<tableCell>' +
									'[<table>' +
										'<tableRow>' +
											'<tableCell>' +
												'<paragraph>foo</paragraph>' +
											'</tableCell>' +
											'<tableCell>' +
												'<paragraph>bar</paragraph>' +
											'</tableCell>' +
										'</tableRow>' +
										'<tableColumnGroup>' +
											'<tableColumn columnWidth="50%"></tableColumn>' +
											'<tableColumn columnWidth="50%"></tableColumn>' +
										'</tableColumnGroup>' +
									'</table>]' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);

					const modelNestedTable = model.document.selection.getSelectedElement();
					const domNestedTable = getDomTable( view ).querySelectorAll( 'table' )[ 1 ];
					const viewNestedTable = view.document.selection.getSelectedElement().getChild( 1 );

					setInitialWidthsInPx( editor, viewNestedTable, 201, 400 );

					// Test-agnostic.
					const initialViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );

					tableColumnResizeMouseSimulator.resize( editor, domNestedTable, columnToResizeIndex, mouseMovementVector, 0 );

					const finalModelColumnWidthsPc = getModelColumnWidthsPc( modelNestedTable );

					assertModelWidthsSum( finalModelColumnWidthsPc );

					const finalViewColumnWidthsPc = getViewColumnWidthsPc( viewNestedTable );

					assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

					const finalViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );
					const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
						initialViewColumnWidthsPx,
						mouseMovementVector,
						contentDirection,
						columnToResizeIndex
					);

					assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

					expect( _getModelData( model, { withoutSelection: true } ) ).toMatch(
						new RegExp(
							'<table tableWidth="100%">' +
								'<tableRow>' +
									'<tableCell>' +
										'<table tableWidth="46\\.7[\\d]%">' +
											'<tableRow>' +
												'<tableCell>' +
													'<paragraph>foo</paragraph>' +
												'</tableCell>' +
												'<tableCell>' +
													'<paragraph>bar</paragraph>' +
												'</tableCell>' +
											'</tableRow>' +
											'<tableColumnGroup>' +
												'<tableColumn columnWidth="55\\.5[\\d]%"></tableColumn>' +
												'<tableColumn columnWidth="44\\.4[\\d]%"></tableColumn>' +
											'</tableColumnGroup>' +
										'</table>' +
									'</tableCell>' +
								'</tableRow>' +
								'<tableColumnGroup>' +
									'<tableColumn columnWidth="100%"></tableColumn>' +
								'</tableColumnGroup>' +
							'</table>'
						)
					);
				} );

				it( 'correctly expands when the last column is dragged to the right', () => {
					// Test-specific.
					const columnToResizeIndex = 1;
					const mouseMovementVector = { x: 10, y: 0 };

					_setModelData( editor.model,
						'<table tableWidth="100%">' +
							'<tableRow>' +
								'<tableCell>' +
									'[<table tableWidth="90%">' +
										'<tableRow>' +
											'<tableCell>' +
												'<paragraph>foo</paragraph>' +
											'</tableCell>' +
											'<tableCell>' +
												'<paragraph>bar</paragraph>' +
											'</tableCell>' +
										'</tableRow>' +
										'<tableColumnGroup>' +
											'<tableColumn columnWidth="50%"></tableColumn>' +
											'<tableColumn columnWidth="50%"></tableColumn>' +
										'</tableColumnGroup>' +
									'</table>]' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);

					const modelNestedTable = model.document.selection.getSelectedElement();
					const domNestedTable = getDomTable( view ).querySelectorAll( 'table' )[ 1 ];
					const viewNestedTable = view.document.selection.getSelectedElement().getChild( 1 );

					setInitialWidthsInPx( editor, viewNestedTable, 201, 300 );

					// Test-agnostic.
					const initialViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );

					tableColumnResizeMouseSimulator.resize( editor, domNestedTable, columnToResizeIndex, mouseMovementVector, 0 );

					const finalModelColumnWidthsPc = getModelColumnWidthsPc( modelNestedTable );

					assertModelWidthsSum( finalModelColumnWidthsPc );

					const finalViewColumnWidthsPc = getViewColumnWidthsPc( viewNestedTable );

					assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

					const finalViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );
					const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
						initialViewColumnWidthsPx,
						mouseMovementVector,
						contentDirection,
						columnToResizeIndex
					);

					assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

					expect( _getModelData( model, { withoutSelection: true } ) ).toMatch(
						new RegExp(
							'<table tableWidth="100%">' +
								'<tableRow>' +
									'<tableCell>' +
										'<table tableWidth="77\\.1[\\d]%">' +
											'<tableRow>' +
												'<tableCell>' +
													'<paragraph>foo</paragraph>' +
												'</tableCell>' +
												'<tableCell>' +
													'<paragraph>bar</paragraph>' +
												'</tableCell>' +
											'</tableRow>' +
											'<tableColumnGroup>' +
												'<tableColumn columnWidth="45\\.45%"></tableColumn>' +
												'<tableColumn columnWidth="54\\.55%"></tableColumn>' +
											'</tableColumnGroup>' +
										'</table>' +
									'</tableCell>' +
								'</tableRow>' +
								'<tableColumnGroup>' +
									'<tableColumn columnWidth="100%"></tableColumn>' +
								'</tableColumnGroup>' +
							'</table>'
						)
					);
				} );

				it( 'correctly updates the widths of the columns, when any of the inside ones has been resized', () => {
					// Test-specific.
					const columnToResizeIndex = 1;
					const mouseMovementVector = { x: 10, y: 0 };

					_setModelData( editor.model,
						'<table tableWidth="100%">' +
							'<tableRow>' +
								'<tableCell>' +
									'[<table tableWidth="100%">' +
										'<tableRow>' +
											'<tableCell>' +
												'<paragraph>foo</paragraph>' +
											'</tableCell>' +
											'<tableCell>' +
												'<paragraph>bar</paragraph>' +
											'</tableCell>' +
											'<tableCell>' +
												'<paragraph>baz</paragraph>' +
											'</tableCell>' +
										'</tableRow>' +
										'<tableColumnGroup>' +
											'<tableColumn columnWidth="25%"></tableColumn>' +
											'<tableColumn columnWidth="25%"></tableColumn>' +
											'<tableColumn columnWidth="50%"></tableColumn>' +
										'</tableColumnGroup>' +
									'</table>]' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);

					const modelNestedTable = model.document.selection.getSelectedElement();
					const domNestedTable = getDomTable( view ).querySelectorAll( 'table' )[ 1 ];
					const viewNestedTable = view.document.selection.getSelectedElement().getChild( 1 );

					setInitialWidthsInPx( editor, viewNestedTable, null, 300 );

					// Test-agnostic.
					const initialViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );

					tableColumnResizeMouseSimulator.resize( editor, domNestedTable, columnToResizeIndex, mouseMovementVector, 0 );

					const finalModelColumnWidthsPc = getModelColumnWidthsPc( modelNestedTable );

					assertModelWidthsSum( finalModelColumnWidthsPc );

					const finalViewColumnWidthsPc = getViewColumnWidthsPc( viewNestedTable );

					assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

					const finalViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );

					const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
						initialViewColumnWidthsPx,
						mouseMovementVector,
						contentDirection,
						columnToResizeIndex
					);
					assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

					expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
						'<table tableWidth="100%">' +
							'<tableRow>' +
								'<tableCell>' +
									'<table tableWidth="100%">' +
										'<tableRow>' +
											'<tableCell>' +
												'<paragraph>foo</paragraph>' +
											'</tableCell>' +
											'<tableCell>' +
												'<paragraph>bar</paragraph>' +
											'</tableCell>' +
											'<tableCell>' +
												'<paragraph>baz</paragraph>' +
											'</tableCell>' +
										'</tableRow>' +
										'<tableColumnGroup>' +
											'<tableColumn columnWidth="25%"></tableColumn>' +
											'<tableColumn columnWidth="28.52%"></tableColumn>' +
											'<tableColumn columnWidth="46.48%"></tableColumn>' +
										'</tableColumnGroup>' +
									'</table>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				describe( 'with heading rows/columns', () => {
					it( 'resizes an inner column of the nested table when dragging a header row resizer', () => {
						// Test-specific.
						const columnToResizeIndex = 1;
						const mouseMovementVector = { x: 10, y: 0 };
						const headerRowIndex = 0;

						_setModelData( editor.model,
							'<table tableWidth="100%" tableType="layout">' +
								'<tableRow>' +
									'<tableCell>' +
										'[<table headingRows="1" tableWidth="100%">' +
											'<tableRow>' +
												'<tableCell>' +
													'<paragraph>foo</paragraph>' +
												'</tableCell>' +
												'<tableCell>' +
													'<paragraph>bar</paragraph>' +
												'</tableCell>' +
												'<tableCell>' +
													'<paragraph>baz</paragraph>' +
												'</tableCell>' +
											'</tableRow>' +
											'<tableColumnGroup>' +
												'<tableColumn columnWidth="25%"></tableColumn>' +
												'<tableColumn columnWidth="25%"></tableColumn>' +
												'<tableColumn columnWidth="50%"></tableColumn>' +
											'</tableColumnGroup>' +
										'</table>]' +
									'</tableCell>' +
								'</tableRow>' +
								'<tableColumnGroup>' +
									'<tableColumn columnWidth="100%"></tableColumn>' +
								'</tableColumnGroup>' +
							'</table>'
						);

						const outerModelTable = model.document.getRoot().getChild( 0 );
						const modelNestedTable = model.document.selection.getSelectedElement();
						const domNestedTable = getDomTable( view ).querySelectorAll( 'table' )[ 1 ];
						const viewNestedTable = view.document.selection.getSelectedElement().getChild( 1 );

						setInitialWidthsInPx( editor, viewNestedTable, null, 300 );

						// Sanity check - make sure the resizer dragged below really lives inside a `<th>`
						// element, i.e. that this test actually reproduces the reported scenario.
						assertResizerIsInsideHeaderCell( domNestedTable, columnToResizeIndex, headerRowIndex );

						const outerTableStateBefore = getLayoutTableState( outerModelTable );

						// Test-agnostic.
						const initialViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );

						tableColumnResizeMouseSimulator.resize(
							editor, domNestedTable, columnToResizeIndex, mouseMovementVector, headerRowIndex
						);

						const finalModelColumnWidthsPc = getModelColumnWidthsPc( modelNestedTable );

						assertModelWidthsSum( finalModelColumnWidthsPc );

						const finalViewColumnWidthsPc = getViewColumnWidthsPc( viewNestedTable );

						assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

						const finalViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );
						const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
							initialViewColumnWidthsPx,
							mouseMovementVector,
							contentDirection,
							columnToResizeIndex
						);

						assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

						// Resizing an inner column redistributes the widths within the nested table only -
						// neither the nested nor the outer table changes its width.
						expect( modelNestedTable.getAttribute( 'tableWidth' ) ).toBe( '100%' );
						expect( getLayoutTableState( outerModelTable ) ).toEqual( outerTableStateBefore );
					} );

					it( 'resizes the nested table itself when dragging the last column\'s header row resizer', () => {
						// Test-specific.
						const columnToResizeIndex = 1;
						const mouseMovementVector = { x: -10, y: 0 };
						const headerRowIndex = 0;

						_setModelData( editor.model,
							'<table tableWidth="100%" tableType="layout">' +
								'<tableRow>' +
									'<tableCell>' +
										'[<table headingRows="1">' +
											'<tableRow>' +
												'<tableCell>' +
													'<paragraph>foo</paragraph>' +
												'</tableCell>' +
												'<tableCell>' +
													'<paragraph>bar</paragraph>' +
												'</tableCell>' +
											'</tableRow>' +
											'<tableColumnGroup>' +
												'<tableColumn columnWidth="50%"></tableColumn>' +
												'<tableColumn columnWidth="50%"></tableColumn>' +
											'</tableColumnGroup>' +
										'</table>]' +
									'</tableCell>' +
								'</tableRow>' +
								'<tableColumnGroup>' +
									'<tableColumn columnWidth="100%"></tableColumn>' +
								'</tableColumnGroup>' +
							'</table>'
						);

						const outerModelTable = model.document.getRoot().getChild( 0 );
						const modelNestedTable = model.document.selection.getSelectedElement();
						const domOuterTable = getDomTable( view );
						const domNestedTable = domOuterTable.querySelectorAll( 'table' )[ 1 ];
						const viewNestedTable = view.document.selection.getSelectedElement().getChild( 1 );

						setInitialWidthsInPx( editor, viewNestedTable, 201, 400 );

						// Sanity check - make sure the resizer dragged below really lives inside a `<th>`
						// element, i.e. that this test actually reproduces the reported scenario.
						assertResizerIsInsideHeaderCell( domNestedTable, columnToResizeIndex, headerRowIndex );

						const outerTableStateBefore = getLayoutTableState( outerModelTable );

						// Test-agnostic.
						const initialViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );
						const initialNestedTableWidthPx = domNestedTable.getBoundingClientRect().width;
						const initialOuterTableWidthPx = domOuterTable.getBoundingClientRect().width;

						tableColumnResizeMouseSimulator.resize(
							editor, domNestedTable, columnToResizeIndex, mouseMovementVector, headerRowIndex
						);

						const finalModelColumnWidthsPc = getModelColumnWidthsPc( modelNestedTable );

						assertModelWidthsSum( finalModelColumnWidthsPc );

						const finalViewColumnWidthsPc = getViewColumnWidthsPc( viewNestedTable );

						assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

						const finalViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );
						const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
							initialViewColumnWidthsPx,
							mouseMovementVector,
							contentDirection,
							columnToResizeIndex
						);

						assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

						// It is the *nested* table that gets its width changed - it had no `tableWidth`
						// attribute before the drag and it shrinks after it.
						expect( modelNestedTable.getAttribute( 'tableWidth' ) ).toMatch( /^\d+(\.\d+)?%$/ );
						expect( parseFloat( modelNestedTable.getAttribute( 'tableWidth' ) ) ).toBeLessThan( 100 );
						expect( domNestedTable.getBoundingClientRect().width ).toBeLessThan( initialNestedTableWidthPx - 1 );

						// ...while the outer (layout) table keeps both its width and its column widths.
						// Before the fix this is the assertion that failed - the layout table wrapper was
						// the one being resized instead of the nested table.
						expect( getLayoutTableState( outerModelTable ) ).toEqual( outerTableStateBefore );
						expect( Math.abs( domOuterTable.getBoundingClientRect().width - initialOuterTableWidthPx ) )
							.toBeLessThanOrEqual( PIXEL_PRECISION );
					} );

					it( 'resizes a column of the nested table when dragging a header column resizer', () => {
						// Test-specific. With one heading column the resizer of the first column lives inside
						// a `<th>` element, just like the header row one does.
						const columnToResizeIndex = 0;
						const mouseMovementVector = { x: 10, y: 0 };
						const rowIndex = 0;

						_setModelData( editor.model,
							'<table tableWidth="100%" tableType="layout">' +
								'<tableRow>' +
									'<tableCell>' +
										'[<table headingColumns="1" tableWidth="100%">' +
											'<tableRow>' +
												'<tableCell>' +
													'<paragraph>foo</paragraph>' +
												'</tableCell>' +
												'<tableCell>' +
													'<paragraph>bar</paragraph>' +
												'</tableCell>' +
											'</tableRow>' +
											'<tableColumnGroup>' +
												'<tableColumn columnWidth="50%"></tableColumn>' +
												'<tableColumn columnWidth="50%"></tableColumn>' +
											'</tableColumnGroup>' +
										'</table>]' +
									'</tableCell>' +
								'</tableRow>' +
								'<tableColumnGroup>' +
									'<tableColumn columnWidth="100%"></tableColumn>' +
								'</tableColumnGroup>' +
							'</table>'
						);

						const outerModelTable = model.document.getRoot().getChild( 0 );
						const modelNestedTable = model.document.selection.getSelectedElement();
						const domNestedTable = getDomTable( view ).querySelectorAll( 'table' )[ 1 ];
						const viewNestedTable = view.document.selection.getSelectedElement().getChild( 1 );

						setInitialWidthsInPx( editor, viewNestedTable, null, 300 );

						// Sanity check - make sure the resizer dragged below really lives inside a `<th>`
						// element, i.e. that this test actually reproduces the reported scenario.
						assertResizerIsInsideHeaderCell( domNestedTable, columnToResizeIndex, rowIndex );

						const outerTableStateBefore = getLayoutTableState( outerModelTable );

						// Test-agnostic.
						const initialViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );

						tableColumnResizeMouseSimulator.resize(
							editor, domNestedTable, columnToResizeIndex, mouseMovementVector, rowIndex
						);

						const finalModelColumnWidthsPc = getModelColumnWidthsPc( modelNestedTable );

						assertModelWidthsSum( finalModelColumnWidthsPc );

						const finalViewColumnWidthsPc = getViewColumnWidthsPc( viewNestedTable );

						assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

						const finalViewColumnWidthsPx = getViewColumnWidthsPx( domNestedTable );
						const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
							initialViewColumnWidthsPx,
							mouseMovementVector,
							contentDirection,
							columnToResizeIndex
						);

						assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

						expect( modelNestedTable.getAttribute( 'tableWidth' ) ).toBe( '100%' );
						expect( getLayoutTableState( outerModelTable ) ).toEqual( outerTableStateBefore );
					} );

					// Asserts that the resizer of the given column in the given row is placed inside a `<th>`
					// element (and not a `<td>` one), so the test really covers the `<th>` lookup.
					function assertResizerIsInsideHeaderCell( domTable, columnIndex, rowIndex ) {
						const domResizer = getDomResizer( domTable, columnIndex, rowIndex );

						expect( domResizer.closest( 'th, td' ).tagName.toLowerCase() ).toBe( 'th' );
					}

					// Returns everything the resizing feature could have changed in the outer layout table,
					// so that a snapshot taken before the drag can be compared with the one taken after it.
					function getLayoutTableState( outerModelTable ) {
						return {
							tableType: outerModelTable.getAttribute( 'tableType' ),
							tableWidth: outerModelTable.getAttribute( 'tableWidth' ),
							columnWidths: getModelColumnWidthsPc( outerModelTable )
						};
					}
				} );
			} );
		} );

		describe( 'right or left (RTL)', () => {
			beforeEach( async () => {
				if ( editor ) {
					await editor.destroy();
				}

				editor = await createEditor( {
					language: 'ar'
				} );

				model = editor.model;
				view = editor.editing.view;
				contentDirection = editor.locale.contentLanguageDirection;
			} );

			it( 'shrinks the first table column on dragging right', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '25%,25%,50%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 0;
				const mouseMovementVector = { x: 10, y: 0 };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'expands the first table column on dragging left', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '25%,25%,50%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 0;
				const mouseMovementVector = { x: -10, y: 0 };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'shrinks the last column on dragging left', () => {
				// Test-specific.
				const columnToResizeIndex = 2;
				const mouseMovementVector = { x: 10, y: 0 };

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '25%,25%,50%', tableWidth: '100%' } ) );

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'does not remove column when it was shrinked to negative width', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 1;
				const initialColumnWidth = getColumnWidth( getDomTable( view ), columnToResizeIndex );
				const mouseMovementVector = { x: initialColumnWidth * 1.05, y: 0 };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );

				expect( view.document.getRoot()
					.getChild( 0 ) // figure
					.getChild( 1 ) // table
					.getChild( 1 ) // tbody
					.getChild( 0 ) // tr
					.childCount
				).toBe( 3 );
			} );

			it( 'does not remove column when adjacent column was expanded over it', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 0;
				const initialColumnWidth = getColumnWidth( getDomTable( view ), columnToResizeIndex );
				const mouseMovementVector = { x: -( initialColumnWidth * 1.05 ), y: 0 };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );
		} );

		describe( 'if cursor was moved outside the table', () => {
			it( 'resizes correctly if cursor was placed above the table', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 0;
				const cellRect = getDomTableCellRects( getDomTable( view ), columnToResizeIndex );
				const mouseMovementVector = { x: 10, y: -( cellRect.height ) };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'resizes correctly if cursor was placed under the table', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 0;
				const tableRect = getDomTableRects( getDomTable( view ) );
				const mouseMovementVector = { x: 10, y: tableRect.height };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'resizes correctly if cursor was placed outside left table border', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 0;
				const cellRect = getDomTableCellRects( getDomTable( view ), columnToResizeIndex );
				const mouseMovementVector = { x: -( cellRect.width + 20 ), y: 0 };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );

			it( 'resizes correctly if cursor was placed outside right table border', () => {
				// Test-specific.
				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '100%' } ) );

				const columnToResizeIndex = 1;
				// We need the width of the last cell to move the cursor beyond it.
				const cellRect = getDomTableCellRects( getDomTable( view ), 2 );
				const mouseMovementVector = { x: ( cellRect.width + 40 ), y: 0 };

				// Test-agnostic.
				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalModelColumnWidthsPc = getModelColumnWidthsPc( getModelTable( model ) );

				assertModelWidthsSum( finalModelColumnWidthsPc );

				const finalViewColumnWidthsPc = getViewColumnWidthsPc( getViewTable( view ) );

				assertModelViewSync( finalModelColumnWidthsPc, finalViewColumnWidthsPc );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );
		} );
	} );

	describe( 'getTableColumnGroup()', () => {
		it( 'should return tableColumnGroup when it exists', () => {
			_setModelData( model, modelTable( [ [ '01', '02' ] ], { columnWidths: '50%,50%' } ) );

			expect( resizePlugin.getColumnGroupElement( model.document.getRoot().getChild( 0 ) ) ).toBeDefined();
		} );

		it( 'should not return anything if tableColumnGroup does not exists', () => {
			_setModelData( model, modelTable( [ [ '01', '02' ] ] ) );

			expect( resizePlugin.getColumnGroupElement( model.document.getRoot().getChild( 0 ) ) ).toBeUndefined();
		} );

		it( 'should return the same tableColumnGroup element if it was passed as an argument', () => {
			_setModelData( model, modelTable( [ [ '01', '02' ] ], { columnWidths: '50%,50%' } ) );

			const tableColumnGroup = model.document.getRoot().getChild( 0 ).getChild( 1 );

			expect( resizePlugin.getColumnGroupElement( tableColumnGroup ) ).toBe( tableColumnGroup );
		} );
	} );

	describe( 'getTableColumns()', () => {
		it( 'should return tableColumn array when there are columns', () => {
			_setModelData( model, modelTable( [ [ '01', '02' ] ], { columnWidths: '50%,50%' } ) );

			expect( resizePlugin.getTableColumnElements( model.document.getRoot().getChild( 0 ) ) ).toHaveLength( 2 );
		} );
	} );

	describe( 'getTableColumnsWidths()', () => {
		it( 'should return tableColumnGroup count when there are columns', () => {
			_setModelData( model, modelTable( [ [ '01', '02' ] ], { columnWidths: '50%,50%' } ) );

			expect( resizePlugin.getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '50%', '50%' ] );
		} );
	} );

	describe( 'in integration with', () => {
		describe( 'undo', () => {
			it( 'should resize correctly after undoing column insertion and resize', () => {
				_setModelData( model, modelTable( [
					[ '00[]', '01' ],
					[ '10', '11' ]
				] ) );

				let columnToResizeIndex = 0;
				let mouseMovementVector = { x: -10, y: 0 };

				// Insert a column and resize it.
				editor.commands.get( 'insertTableColumnRight' ).execute();
				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				// Undo to the initial table state.
				editor.execute( 'undo' );
				editor.execute( 'undo' );

				const tableRow = getDomTable( view )
					.children[ 1 ] // table
					.children[ 0 ] // tbody
					.children[ 0 ]; // tr

				const initialViewColumnWidthsPx = [
					getDomCellOuterWidth( tableRow.children[ 0 ] ),
					getDomCellOuterWidth( tableRow.children[ 1 ] )
				];

				// Resize the restored table.
				columnToResizeIndex = 1;
				mouseMovementVector = { x: 2, y: 0 };

				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
				const expectedViewColumnWidthsPx = calculateExpectedWidthPixels(
					initialViewColumnWidthsPx,
					mouseMovementVector,
					contentDirection,
					columnToResizeIndex
				);

				assertViewPixelWidths( finalViewColumnWidthsPx, expectedViewColumnWidthsPx );
			} );
		} );

		describe( 'table', () => {
			describe( 'structure manipulation', () => {
				describe( 'should adjust attributes in model', () => {
					it( 'when new column was inserted at the beginning', () => {
						_setModelData( model, modelTable( [
							[ '00[]', '01', '02' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,20%,60%', tableWidth: '50%' } ) );

						editor.commands.get( 'insertTableColumnLeft' ).execute();

						const table = model.document.getRoot().getChild( 0 );

						// Expect `columnWidths` to have 4 values.
						expect( getTableColumnsWidths( table ).length ).toBe( 4 );
						// Expect a new column (it is the narrowest one) to be inserted at the first position.
						expect( parseFloat( getTableColumnsWidths( table )[ 0 ] ) < 10 ).toBe( true );
					} );

					it( 'when new column was inserted in the middle', () => {
						_setModelData( model, modelTable( [
							[ '00[]', '01', '02' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,20%,60%', tableWidth: '50%' } ) );

						editor.commands.get( 'insertTableColumnRight' ).execute();

						const table = model.document.getRoot().getChild( 0 );

						// Expect `columnWidths` to have 4 values.
						expect( getTableColumnsWidths( table ).length ).toBe( 4 );
						// Expect a new column (it is the narrowest one) to be inserted at the second position.
						expect( parseFloat( getTableColumnsWidths( table )[ 1 ] ) < 10 ).toBe( true );
					} );

					it( 'when new column was inserted at the end', () => {
						_setModelData( model, modelTable( [
							[ '00', '01', '02[]' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,20%,60%', tableWidth: '50%' } ) );

						editor.commands.get( 'insertTableColumnRight' ).execute();

						const table = model.document.getRoot().getChild( 0 );

						// Expect `columnWidths` to have 4 values.
						expect( getTableColumnsWidths( table ).length ).toBe( 4 );
						// Expect a new column (it is the narrowest one) to be inserted at the last position.
						expect( parseFloat( getTableColumnsWidths( table )[ 3 ] ) < 10 ).toBe( true );
					} );

					it( 'when first column was removed', () => {
						_setModelData( model, modelTable( [
							[ '00[]', '01', '02' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,25%,55%' } ) );

						editor.execute( 'removeTableColumn' );

						// Expect `columnWidths` to have 2 values and the next column to take over the width of removed one.
						const columnWidths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );

						expect( columnWidths.length ).toBe( 2 );
						expect( columnWidths[ 0 ] ).toBe( '45%' );
						expect( columnWidths[ 1 ] ).toBe( '55%' );
					} );

					it( 'when middle column was removed', () => {
						_setModelData( model, modelTable( [
							[ '00', '01[]', '02' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,25%,55%' } ) );

						editor.execute( 'removeTableColumn' );

						// Expect `columnWidths` to have 2 values and the previous column to take over the width of removed one.
						const columnWidths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );

						expect( columnWidths.length ).toBe( 2 );
						expect( columnWidths[ 0 ] ).toBe( '45%' );
						expect( columnWidths[ 1 ] ).toBe( '55%' );
					} );

					it( 'when last column was removed', () => {
						_setModelData( model, modelTable( [
							[ '00', '01', '02[]' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,25%,55%' } ) );

						editor.execute( 'removeTableColumn' );

						// Expect `columnWidths` to have 2 values and the previous column to take over the width of removed one.
						const columnWidths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );

						expect( columnWidths.length ).toBe( 2 );
						expect( columnWidths[ 0 ] ).toBe( '20%' );
						expect( columnWidths[ 1 ] ).toBe( '80%' );
					} );

					it( 'when two columns were merged', () => {
						_setModelData( model, modelTable( [
							[ '00', '01', '02' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,25%,55%' } ) );

						selectNodes( model, [
							[ 0, 0, 0 ],
							[ 0, 1, 0 ],
							[ 0, 0, 1 ],
							[ 0, 1, 1 ]
						] );

						editor.execute( 'mergeTableCells' );

						// Expect `columnWidths` to have 2 values and the first column to take over the width of merged one.
						const columnWidths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );

						expect( columnWidths.length ).toBe( 2 );
						expect( columnWidths[ 0 ] ).toBe( '45%' );
					} );

					it( 'when the whole table was merged', () => {
						_setModelData( model, modelTable( [
							[ '00', '01', '02' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,25%,55%' } ) );

						selectNodes( model, [
							[ 0, 0, 0 ],
							[ 0, 1, 0 ],
							[ 0, 0, 1 ],
							[ 0, 1, 1 ],
							[ 0, 0, 2 ],
							[ 0, 1, 2 ]
						] );

						editor.execute( 'mergeTableCells' );

						// Expect `columnWidths` to have 1 value covering the whole merged table.
						const columnWidths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );

						expect( columnWidths.length ).toBe( 1 );
						expect( columnWidths[ 0 ] ).toBe( '100%' );
					} );
				} );

				describe( 'should not adjust `columnWidths` attribute in model', () => {
					it( 'when only some cells from two columns were merged', () => {
						_setModelData( model, modelTable( [
							[ '00', '01', '02' ],
							[ '10', '11', '12' ]
						], { columnWidths: '20%,25%,55%' } ) );

						selectNodes( model, [
							[ 0, 0, 0 ],
							[ 0, 0, 1 ]
						] );

						editor.execute( 'mergeTableCells' );

						// Expect `columnWidths` to have 3 unchanged values.
						const columnWidths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );

						expect( columnWidths.length ).toBe( 3 );
						expect( columnWidths[ 0 ] ).toBe( '20%' );
						expect( columnWidths[ 1 ] ).toBe( '25%' );
						expect( columnWidths[ 2 ] ).toBe( '55%' );
					} );
				} );

				describe( 'should not remove colgroup', () => {
					it( 'after pasting a table that increases number of rows and columns at the same time', () => {
						_setModelData( model, modelTable( [
							[ '00', '01' ],
							[ '10', '[11]' ]
						], { columnWidths: '50%,50%' } ) );

						model.change( () => {
							editor.execute( 'insertTableRowBelow' );
							editor.execute( 'insertTableColumnRight' );
						} );

						const tableView = view.document.getRoot().getChild( 0 ).getChild( 1 );

						expect( [ ...tableView.getChildren() ].find(
							viewElement => viewElement.is( 'element', 'colgroup' ) )
						).toBeDefined();
					} );
				} );
			} );

			describe( 'tableWidth attribute', () => {
				it( 'should not be set initially when creating a table', () => {
					_setModelData( model, modelTable( [
						[ '00', '01', '02' ]
					], { columnWidths: '20%,25%,55%' } ) );

					expect( _getModelData( model ) ).toBe(
						'[<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>00</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>01</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>02</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="20%"></tableColumn>' +
								'<tableColumn columnWidth="25%"></tableColumn>' +
								'<tableColumn columnWidth="55%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>]'
					);
				} );

				it( 'should be set if table was initiated with a tableWidth value', () => {
					_setModelData( model, modelTable( [ [ '[]foo' ] ], { tableWidth: '100px' } ) );

					expect( _getModelData( editor.model ) ).toBe(
						'<table tableWidth="100px">' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>[]foo</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
						'</table>'
					);
				} );

				it( 'should be added to the table after the last column has been resized', () => {
					const columnToResizeIndex = 2;
					const mouseMovementVector = { x: 10, y: 0 };

					_setModelData( model, modelTable( [
						[ '00', '01', '02' ]
					] ) );

					setInitialWidthsInPx( editor, null, null, 300 );

					tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

					expect( _getModelData( model, { withoutSelection: true } ) ).toMatch(
						new RegExp(
							'<table tableWidth="52\\.4[\\d]%">' +
								'<tableRow>' +
									'<tableCell>' +
										'<paragraph>00</paragraph>' +
									'</tableCell>' +
									'<tableCell>' +
										'<paragraph>01</paragraph>' +
									'</tableCell>' +
									'<tableCell>' +
										'<paragraph>02</paragraph>' +
									'</tableCell>' +
								'</tableRow>' +
								'<tableColumnGroup>' +
									'<tableColumn columnWidth="29\\.1%"></tableColumn>' +
									'<tableColumn columnWidth="29\\.1%"></tableColumn>' +
									'<tableColumn columnWidth="41\\.8%"></tableColumn>' +
								'</tableColumnGroup>' +
							'</table>'
						)
					);
				} );

				it( 'is updated correctly after the last column has been resized', () => {
					const columnToResizeIndex = 2;
					const mouseMovementVector = { x: 10, y: 0 };

					_setModelData( model, modelTable( [
						[ '00', '01', '02' ]
					], { tableWidth: '100%', columnWidths: '25%,25%,50%' } ) );

					setInitialWidthsInPx( editor, null, 201, 300 );

					tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

					expect( _getModelData( editor.model ) ).toBe(
						'[<table tableWidth="73.33%">' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>00</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>01</paragraph>' +
								'</tableCell>' +
								'<tableCell>' +
									'<paragraph>02</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="22.73%"></tableColumn>' +
								'<tableColumn columnWidth="22.73%"></tableColumn>' +
								'<tableColumn columnWidth="54.54%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>]'
					);
				} );

				it( 'does not change when one of the middle columns is resized', () => {
					const columnToResizeIndex = 1;
					const mouseMovementVector = { x: 10, y: 0 };

					_setModelData( model, modelTable( [
						[ '[00', '01', '02]' ]
					], { tableWidth: '40%', columnWidths: '25%,25%,50%' } ) );

					tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), columnToResizeIndex, mouseMovementVector );

					// The actual column widths will vary depending on the screen properties.
					// In different tests it is handled by setting the particular editor and table width,
					// but here we want to make sure that once set, `tableWidth` prop doesn't change,
					// while the rest (column widths) is covered elsewhere not very important.
					expect( _getModelData( model, { withoutSelection: true } ) ).toMatch(
						new RegExp(
							'<table tableWidth="40%">' +
								'<tableRow>' +
									'<tableCell>' +
										'<paragraph>00</paragraph>' +
									'</tableCell>' +
									'<tableCell>' +
										'<paragraph>01</paragraph>' +
									'</tableCell>' +
									'<tableCell>' +
										'<paragraph>02</paragraph>' +
									'</tableCell>' +
								'</tableRow>' +
								'<tableColumnGroup>' +
									'<tableColumn columnWidth="25%"></tableColumn>' +
									'<tableColumn columnWidth="2[\\d]\\.[\\d][\\d]%"></tableColumn>' +
									'<tableColumn columnWidth="4[\\d]\\.[\\d][\\d]%"></tableColumn>' +
								'</tableColumnGroup>' +
							'</table>'
						)
					);
				} );
			} );

			describe( 'should not crash', () => {
				let model, editor, editorElement;

				beforeEach( async () => {
					editorElement = document.createElement( 'div' );
					document.body.appendChild( editorElement );

					editor = await createEditor(
						{ table: { contentToolbar: [ 'toggleTableCaption' ] } },
						[ LinkEditing, HighlightEditing, Bold, TableToolbar, TableCaption, ClipboardPipeline ]
					);
					model = editor.model;
				} );

				afterEach( async () => {
					if ( editorElement ) {
						editorElement.remove();
					}

					if ( editor ) {
						await editor.destroy();
					}
				} );

				it( 'when link is being removed', () => {
					const linkCommand = editor.commands.get( 'link' );
					const unlinkCommand = editor.commands.get( 'unlink' );

					_setModelData( model,
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>' +
										'[<$text linkHref="url">foo</$text>]' +
									'</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);

					expect( linkCommand.value ).toBe( 'url' );

					unlinkCommand.execute();

					expect( _getModelData( model ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>[foo]</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'when highlight is being removed', () => {
					const highlightCommand = editor.commands.get( 'highlight' );

					_setModelData( model,
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>' +
										'[<$text highlight="greenMarker">foo</$text>]' +
									'</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);

					expect( highlightCommand.value ).toBe( 'greenMarker' );

					highlightCommand.execute();

					expect( _getModelData( model ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>[foo]</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'when bold is being removed', () => {
					_setModelData( model,
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>' +
										'[<$text bold="true">foo</$text>]' +
									'</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);

					editor.commands.get( 'bold' ).execute();

					expect( _getModelData( model ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>[foo]</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);
				} );

				it( 'when caption is being added', () => {
					const widgetToolbarRepository = editor.plugins.get( 'WidgetToolbarRepository' );
					const toolbar = widgetToolbarRepository._toolbarDefinitions.get( 'tableContent' ).view;

					_setModelData( model,
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>' +
										'[foo]' +
									'</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>'
					);

					toolbar.items.get( 0 ).fire( 'execute' );

					expect( _getModelData( model ) ).toBe(
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>foo</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
							'<caption>[]</caption>' +
						'</table>'
					);
				} );

				it( 'when table is being removed', () => {
					_setModelData( model,
						'[<table tableWidth="100%">' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>' +
										'foo' +
									'</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
							'<tableColumnGroup>' +
								'<tableColumn columnWidth="100%"></tableColumn>' +
							'</tableColumnGroup>' +
						'</table>]'
					);

					model.deleteContent( model.document.selection );

					expect( _getModelData( model ) ).toBe( '<paragraph>[]</paragraph>' );
				} );
			} );

			it( 'should upcast tableCellWidth property correctly', () => {
				editor.setData(
					'<table>' +
						'<tbody>' +
							'<tr>' +
								'<td style="width:94px">&nbsp;</td>' +
								'<td style="width:291px">&nbsp;</td>' +
							'</tr>' +
							'<tr>' +
								'<td style="width:94px">&nbsp;</td>' +
								'<td style="width:291px">&nbsp;</td>' +
							'</tr>' +
						'</tbody>' +
					'</table>' );

				const tableCell00 = model.document.getRoot().getNodeByPath( [ 0, 0, 0 ] );
				const tableCell01 = model.document.getRoot().getNodeByPath( [ 0, 0, 1 ] );

				expect( tableCell00.getAttribute( 'tableCellWidth' ) ).toBe( '94px' );
				expect( tableCell01.getAttribute( 'tableCellWidth' ) ).toBe( '291px' );
			} );
		} );

		describe( 'GHS integration', () => {
			let ghsEditor;

			beforeEach( async () => {
				ghsEditor = await createEditor( {
					plugins: [ Table, TableColumnResize, Paragraph, WidgetResize, GeneralHtmlSupport, ClipboardPipeline ],
					htmlSupport: {
						allow: [
							{
								name: /^.*$/,
								styles: true,
								attributes: true,
								classes: true
							}
						]
					}
				} );
			} );

			afterEach( async () => {
				await ghsEditor.destroy();
			} );

			it( 'doesn\'t consider <colgroup> / <col> to be unsafe elements', () => {
				ghsEditor.setData( `<figure class="table">
					<table>
						<colgroup>
							<col style="width:33.33%;">
							<col style="width:33.33%;">
							<col style="width:33.34%;">
						</colgroup>
						<tbody>
							<tr>
								<td>test</td>
								<td>&nbsp;</td>
								<td>&nbsp;</td>
							</tr>
						</tbody>
					</table>
				</figure>` );

				expect( ghsEditor.editing.view.getDomRoot().innerHTML.includes( 'data-ck-unsafe-element' ) ).toBe( false );
			} );

			it( 'should save and load data correctly', () => {
				// (https://github.com/ckeditor/ckeditor5/issues/12191)
				_setModelData( ghsEditor.model, modelTable( [
					[ '[00', '01', '02]' ]
				], { tableWidth: '80%', columnWidths: '25%,25%,50%' } ) );

				const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( ghsEditor.editing.view ) );

				ghsEditor.setData( ghsEditor.getData() );

				const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( ghsEditor.editing.view ) );

				expect( initialViewColumnWidthsPx ).toEqual( finalViewColumnWidthsPx );
			} );
		} );

		describe( 'PlainTableOutput', () => {
			let ptoEditor;

			beforeEach( async () => {
				ptoEditor = await createEditor( {
					plugins: [ Table, TableColumnResize, Paragraph, PlainTableOutput, ClipboardPipeline ]
				} );
			} );

			afterEach( async () => {
				await ptoEditor.destroy();
			} );

			it( 'should not crash', () => {
				const table = modelTable(
					[ [ 'Some', 'Data' ] ],
					{ columnWidths: '80%,20%', tableWidth: '100%' }
				);
				_setModelData( ptoEditor.model, table );

				expect( () => ptoEditor.getData() ).not.toThrow();
			} );

			it( 'should produce table not wrapped in <figure>', () => {
				const table = modelTable(
					[ [ 'Some', 'Data' ] ],
					{ columnWidths: '80%,20%', tableWidth: '100%' }
				);
				_setModelData( ptoEditor.model, table );

				expect( ptoEditor.getData() ).toBe(
					'<table class="table ck-table-resized" style="width:100%;">' +
						'<colgroup>' +
							'<col style="width:80%;">' +
							'<col style="width:20%;">' +
						'</colgroup>' +
						'<tbody>' +
							'<tr>' +
								'<td>Some</td>' +
								'<td>Data</td>' +
							'</tr>' +
						'</tbody>' +
					'</table>'
				);
			} );

			it( 'should not scroll `tbody` inside `table` after scrolling to the selection in a cell.', () => {
				_setModelData( editor.model,
					'<table tableWidth="100%">' +
						'<tableRow>' +
							'<tableCell>' +
								'<table tableWidth="90%">' +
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
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>[]foo</paragraph>' +
										'</tableCell>' +
										'<tableCell>' +
											'<paragraph>bar</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
									'<tableColumnGroup>' +
										'<tableColumn columnWidth="50%"></tableColumn>' +
										'<tableColumn columnWidth="50%"></tableColumn>' +
									'</tableColumnGroup>' +
								'</table>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableColumnGroup>' +
							'<tableColumn columnWidth="100%"></tableColumn>' +
						'</tableColumnGroup>' +
					'</table>' + '<paragraph></paragraph>'.repeat( 50 )
				);

				const table = document.getElementsByTagName( 'tbody' )[ 0 ];
				const shift = table.getBoundingClientRect().y - table.parentElement.getBoundingClientRect().y;

				editor.editing.view.scrollToTheSelection( {
					alignToTop: true,
					forceScroll: true
				} );

				expect( table.getBoundingClientRect().y - table.parentElement.getBoundingClientRect().y ).toBe( shift );
			} );
		} );

		describe( 'multi-root editor integration', () => {
			let multiRoot, tableColumnPlugin;

			beforeEach( async () => {
				multiRoot = await MultiRootEditor
					.create( {
						foo: document.createElement( 'div' ),
						bar: document.createElement( 'div' )
					}, {
						plugins: [
							Paragraph, Table, TableColumnResize, Paragraph, WidgetResize, ClipboardPipeline
						]
					} );
				tableColumnPlugin = multiRoot.plugins.get( 'TableColumnResizeEditing' );
			} );

			afterEach( async () => {
				multiRoot.destroy();
			} );

			it( 'change of _isResizingAllowed should affect all roots', async () => {
				tableColumnPlugin._isResizingAllowed = false;

				expect( multiRoot.editing.view.document.getRoot( 'foo' ).hasClass( 'ck-column-resize_disabled' ) ).toBe( true );
				expect( multiRoot.editing.view.document.getRoot( 'bar' ).hasClass( 'ck-column-resize_disabled' ) ).toBe( true );
			} );
		} );
	} );

	describe( 'resize threshold', () => {
		let initialViewColumnWidthsPx;

		beforeEach( () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			// A sanity check of the setup. Each test below relies on these initial column widths.
			// eslint-disable-next-line vitest/no-standalone-expect
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );

			initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );
		} );

		it( 'should not start resizing when mouse movement is below threshold', () => {
			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ), { ignoreThreshold: false } );
			tableColumnResizeMouseSimulator.move(
				editor,
				getDomResizer( getDomTable( view ), 0, 0 ),
				{ x: RESIZE_DISTANCE_THRESHOLD - 1, y: 0 }
			);

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );

		it( 'should start resizing when mouse movement reaches threshold', () => {
			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ), { ignoreThreshold: false } );
			tableColumnResizeMouseSimulator.move(
				editor,
				getDomResizer( getDomTable( view ), 0, 0 ),
				{ x: RESIZE_DISTANCE_THRESHOLD, y: 0 }
			);

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			expect( finalViewColumnWidthsPx ).not.toEqual( initialViewColumnWidthsPx );
			expect( resizePlugin._isResizingActive ).toBe( true );
		} );

		it( 'should not start resizing after mouseup even at threshold distance', () => {
			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ), { ignoreThreshold: false } );
			tableColumnResizeMouseSimulator.up( editor );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			expect( finalViewColumnWidthsPx ).toEqual( initialViewColumnWidthsPx );
			expect( resizePlugin._isResizingActive ).toBe( false );
			expect( getTableColumnsWidths( model.document.getRoot().getChild( 0 ) ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );
	} );

	describe( 'pixel width mode (post-fixer)', () => {
		function getTable() {
			return model.document.getRoot().getChild( 0 );
		}

		it( 'should not convert the column units on load (keeps percentage columns under a pixel table width)', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			expect( getTableColumnsWidths( getTable() ) ).toEqual( [ '20%', '25%', '55%' ] );
		} );

		it( 'should scale the pixel columns proportionally when the table width changes manually', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ]
			], { columnWidths: '100px,200px', tableWidth: '300px' } ) );

			model.change( writer => {
				writer.setAttribute( 'tableWidth', '600px', getTable() );
			} );

			expect( getTableColumnsWidths( getTable() ) ).toEqual( [ '200px', '400px' ] );
		} );

		it( 'should keep the pixel columns untouched when they already sum up to the table width', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ]
			], { columnWidths: '120px,180px', tableWidth: '300px' } ) );

			model.change( writer => {
				writer.setAttribute( 'headingRows', 1, getTable() );
			} );

			expect( getTableColumnsWidths( getTable() ) ).toEqual( [ '120px', '180px' ] );
		} );

		it( 'should grow the table and keep the existing widths when a column is inserted', () => {
			_setModelData( model, modelTable( [
				[ '00[]', '01', '02' ]
			], { columnWidths: '100px,150px,250px', tableWidth: '500px' } ) );

			editor.execute( 'insertTableColumnRight' );

			// The existing columns keep their pixel widths and the new one gets the minimum (40px); the table
			// grows to the new total instead of scaling everything down to the fixed 500px.
			expect( getTableColumnsWidths( getTable() ) ).toEqual( [ '100px', '40px', '150px', '250px' ] );
			expect( getTable().getAttribute( 'tableWidth' ) ).toBe( '540px' );
		} );

		it( 'should keep the column widths in pixels when a column is removed', () => {
			_setModelData( model, modelTable( [
				[ '00', '01[]', '02' ]
			], { columnWidths: '100px,150px,250px', tableWidth: '500px' } ) );

			editor.execute( 'removeTableColumn' );

			const widths = getTableColumnsWidths( getTable() );

			expect( widths ).toHaveLength( 2 );
			expect( widths.every( width => width.endsWith( 'px' ) && !Number.isNaN( parseFloat( width ) ) ) ).toBe( true );
		} );

		it( 'should keep percentage columns as percentages when inserting a column into a pixel-width table', () => {
			// Mixed state (pixel table width + percentage columns) is preserved on load; a structural change must
			// not relabel the percentages as pixels.
			_setModelData( model, modelTable( [
				[ '00[]', '01', '02' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			editor.execute( 'insertTableColumnRight' );

			const widths = getTableColumnsWidths( getTable() );

			expect( widths ).toHaveLength( 4 );
			expect( widths.every( width => width.endsWith( '%' ) ) ).toBe( true );
		} );

		it( 'should keep percentage columns as percentages when removing a column from a pixel-width table', () => {
			_setModelData( model, modelTable( [
				[ '00', '01[]', '02' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			editor.execute( 'removeTableColumn' );

			const widths = getTableColumnsWidths( getTable() );

			expect( widths ).toHaveLength( 2 );
			expect( widths.every( width => width.endsWith( '%' ) ) ).toBe( true );
		} );

		it( 'should fill a width-less (auto) pixel-mode column from the remaining table width', () => {
			_setModelData( model, modelTable( [
				[ '00', '01' ]
			], { columnWidths: '100px,auto', tableWidth: '500px' } ) );

			// The 'auto' column is filled with the width left over in the table (500 - 100 = 400), not kept as
			// 'auto' or turned into 'NaNpx'.
			expect( getTableColumnsWidths( getTable() ) ).toEqual( [ '100px', '400px' ] );
		} );

		it( 'should fill a pixel-mode column that has no width instead of dropping it', () => {
			_setModelData( model,
				'<table tableWidth="500px">' +
					'<tableRow>' +
						'<tableCell><paragraph>a</paragraph></tableCell>' +
						'<tableCell><paragraph>b</paragraph></tableCell>' +
					'</tableRow>' +
					'<tableColumnGroup>' +
						'<tableColumn columnWidth="100px"></tableColumn>' +
						'<tableColumn></tableColumn>' +
					'</tableColumnGroup>' +
				'</table>'
			);

			// The width-less column is filled from the remaining width - not removed and not left as 'NaNpx'.
			expect( getTableColumnsWidths( getTable() ) ).toEqual( [ '100px', '400px' ] );
		} );

		it( 'should resolve a column group that mixes pixels and percentages to pixels', () => {
			// An inconsistent (e.g. hand-authored) group mixing 'px' and '%' is resolved to the table's unit,
			// so the percentage column is not misread as a raw pixel value.
			_setModelData( model, modelTable( [
				[ '00', '01' ]
			], { columnWidths: '100px,50%', tableWidth: '500px' } ) );

			const widths = getTableColumnsWidths( getTable() );

			expect( widths.every( width => width.endsWith( 'px' ) ) ).toBe( true );
		} );
	} );

	describe( 'pixel mode resizing', () => {
		it( 'does not corrupt percentage columns when resizing a pixel-width table (mixed state)', () => {
			// Resizing must convert '%' columns to real px widths, not relabel '55%' as '55px'.
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), 0, { x: 20, y: 0 } );

			const widths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );

			// Every column ends up in pixels.
			expect( widths.every( width => width.endsWith( 'px' ) ) ).toBe( true );

			// The untouched last column keeps its real width (~55% of the table), not the corrupted '55px'.
			expect( parseFloat( widths[ 2 ] ) ).toBeGreaterThan( 100 );
		} );

		it( 'keeps untouched percentage columns at their pre-drag width when growing a pixel-width table by its right edge', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '300px' } ) );

			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			// Drag the right edge of the last column to grow the whole table.
			tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), 2, { x: 100, y: 0 } );

			const widths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );
			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			// Every column ends up in pixels - the model never mixes '%' and 'px'.
			expect( widths.every( width => width.endsWith( 'px' ) ) ).toBe( true );

			// The untouched columns keep their pre-drag absolute width: 20% and 25% of the original 300px table.
			expect( Math.abs( parseFloat( widths[ 0 ] ) - 60 ) ).toBeLessThan( 8 );
			expect( Math.abs( parseFloat( widths[ 1 ] ) - 75 ) ).toBeLessThan( 8 );

			// The dragged (last) column actually grew.
			expect( finalViewColumnWidthsPx[ 2 ] ).toBeGreaterThan( initialViewColumnWidthsPx[ 2 ] );
		} );

		it( 'keeps the column widths in pixels after resizing a pixel-width table', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '100px,150px,250px', tableWidth: '500px' } ) );

			const initialViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), 0, { x: 20, y: 0 } );

			const finalWidths = getTableColumnsWidths( model.document.getRoot().getChild( 0 ) );
			const finalViewColumnWidthsPx = getViewColumnWidthsPx( getDomTable( view ) );

			// The model stays in pixels - there is no conversion to percentages.
			expect( finalWidths.every( width => width.endsWith( 'px' ) ) ).toBe( true );

			// Resizing an inner column redistributes the width between the neighbours; the first column grows.
			expect( finalViewColumnWidthsPx[ 0 ] ).toBeGreaterThan( initialViewColumnWidthsPx[ 0 ] );
		} );

		it( 'keeps the table width and uninvolved columns unchanged when resizing an inner column (px)', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '100px,100px,100px', tableWidth: '300px' } ) );

			// Drag an inner column border (between columns 0 and 1) several times - it must only rebalance those two
			// columns. The table width and the untouched third column must not creep up on each drag (#11195).
			for ( let i = 0; i < 4; i++ ) {
				tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), 0, { x: 10, y: 0 } );
			}

			const table = model.document.getRoot().getChild( 0 );
			const widths = getTableColumnsWidths( table );

			expect( table.getAttribute( 'tableWidth' ) ).toBe( '300px' );
			expect( widths[ 2 ] ).toBe( '100px' );
			expect( parseFloat( widths[ 0 ] ) + parseFloat( widths[ 1 ] ) ).toBeCloseTo( 200, 0 );

			// The figure view must not be left inflated either - the resize seeds it from the exact model width.
			expect( editor.editing.mapper.toViewElement( table ).getStyle( 'width' ) ).toBe( '300px' );
		} );

		it( 'grows the table in pixels after resizing the last column', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '100px,150px,250px', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.resize( editor, getDomTable( view ), 2, { x: 20, y: 0 } );

			const table = model.document.getRoot().getChild( 0 );

			// Resizing the last column keeps the pixel mode and stretches the whole table.
			expect( isTableWidthInPixels( table ) ).toBe( true );
			expect( getTableColumnsWidths( table ).every( width => width.endsWith( 'px' ) ) ).toBe( true );
		} );
	} );

	describe( 'resizingTable', () => {
		it( 'should be `null` when no resize is in progress', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			expect( resizePlugin.resizingTable ).toBe( null );
		} );

		it( 'should return the table being resized once the resize threshold is exceeded', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const table = model.document.getRoot().getChild( 0 );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( resizePlugin.resizingTable ).toBe( table );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		it( 'should keep returning the resized table across multiple mousemove events', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			const table = model.document.getRoot().getChild( 0 );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );

			expect( resizePlugin.resizingTable ).toBe( table );

			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 20, y: 0 } );

			expect( resizePlugin.resizingTable ).toBe( table );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		it( 'should be `null` again once the resize finishes on mouseup', () => {
			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );
			tableColumnResizeMouseSimulator.up( editor );

			expect( resizePlugin.resizingTable ).toBe( null );
		} );

		it( 'should be `null` for a table other than the one currently being resized', () => {
			_setModelData( model,
				modelTable( [ [ '00', '01', '02' ], [ '10', '11', '12' ] ], { columnWidths: '20%,25%,55%', tableWidth: '500px' } ) +
				modelTable( [ [ '00', '01', '02' ], [ '10', '11', '12' ] ], { columnWidths: '20%,25%,55%', tableWidth: '500px' } )
			);

			const [ firstTable, secondTable ] = Array.from( model.document.getRoot().getChildren() );

			const firstDomTable = view.domConverter.mapViewToDom(
				editor.editing.mapper.toViewElement( firstTable )
			).querySelector( 'table' );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( firstDomTable, 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( firstDomTable, 0, 0 ), { x: 10, y: 0 } );

			expect( resizePlugin.resizingTable ).toBe( firstTable );
			expect( resizePlugin.resizingTable ).not.toBe( secondTable );

			tableColumnResizeMouseSimulator.up( editor );
		} );
	} );

	describe( 'applyContainerWidthResistance()', () => {
		const containerWidth = 300;
		const resistanceZone = TABLE_WIDTH_SNAP_THRESHOLD_IN_PIXELS + TABLE_WIDTH_GROWTH_RESISTANCE_IN_PIXELS;

		it( 'should snap to the container width when shrinking to just within the snap threshold', () => {
			const naturalTableWidth = containerWidth - TABLE_WIDTH_SNAP_THRESHOLD_IN_PIXELS;

			expect( applyContainerWidthResistance( naturalTableWidth, containerWidth ) ).toBe( containerWidth );
		} );

		it( 'should leave the width untouched when shrinking further than the snap threshold', () => {
			const naturalTableWidth = containerWidth - TABLE_WIDTH_SNAP_THRESHOLD_IN_PIXELS - 1;

			expect( applyContainerWidthResistance( naturalTableWidth, containerWidth ) ).toBe( naturalTableWidth );
		} );

		it( 'should snap to the container width when the natural width matches it exactly', () => {
			expect( applyContainerWidthResistance( containerWidth, containerWidth ) ).toBe( containerWidth );
		} );

		it( 'should stay pinned to the container width while growing within the resistance zone', () => {
			const naturalTableWidth = containerWidth + resistanceZone;

			expect( applyContainerWidthResistance( naturalTableWidth, containerWidth ) ).toBe( containerWidth );
		} );

		it( 'should resume 1:1 growth, offset by the resistance zone, once past it', () => {
			const naturalTableWidth = containerWidth + resistanceZone + 30;

			expect( applyContainerWidthResistance( naturalTableWidth, containerWidth ) ).toBe( containerWidth + 30 );
		} );
	} );

	describe( 'integration with TableScrollEditing', () => {
		let editor, model, view, resizePlugin, scrollPlugin, editorElement;

		beforeEach( async () => {
			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			editor = await ClassicEditor.create( editorElement, {
				plugins: [
					Table, TableColumnResize, TableColumnResizeEditing, TableScrollEditing,
					Paragraph, WidgetResize, Undo, ClipboardPipeline
				]
			} );

			await focusEditor( editor );

			model = editor.model;
			view = editor.editing.view;
			resizePlugin = editor.plugins.get( 'TableColumnResizeEditing' );
			scrollPlugin = editor.plugins.get( 'TableScrollEditing' );
		} );

		afterEach( async () => {
			if ( editorElement ) {
				editorElement.remove();
			}

			if ( editor ) {
				await editor.destroy();
			}
		} );

		it( 'should keep the overflowing table\'s pixel `tableWidth` in pixels when only a column is resized', () => {
			view.getDomRoot().style.width = '300px';

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '900px' } ) );

			const table = model.document.getRoot().getChild( 0 );
			const viewFigure = editor.editing.mapper.toViewElement( table );

			expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );
			tableColumnResizeMouseSimulator.up( editor );

			// Pixel table stays fully in px (table width and every column) and keeps overflowing after a column-only resize.
			const tableWidth = table.getAttribute( 'tableWidth' );

			expect( tableWidth.endsWith( 'px' ) ).toBe( true );
			expect( getTableColumnsWidths( table ).every( columnWidth => columnWidth.endsWith( 'px' ) ) ).toBe( true );
			expect( parseFloat( tableWidth ) ).toBeGreaterThan( 300 );
			expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );
		} );

		it( 'should skip the table currently being column-resized when ' +
				'TableScrollEditing recalculates overflow on window resize', async () => {
			_setModelData( model,
				modelTable( [ [ '00', '01', '02' ], [ '10', '11', '12' ] ], { columnWidths: '20%,25%,55%', tableWidth: '900px' } ) +
				modelTable( [ [ '00', '01', '02' ], [ '10', '11', '12' ] ], { columnWidths: '20%,25%,55%', tableWidth: '900px' } )
			);

			const [ firstTable, secondTable ] = Array.from( model.document.getRoot().getChildren() );

			const firstDomTable = view.domConverter.mapViewToDom(
				editor.editing.mapper.toViewElement( firstTable )
			).querySelector( 'table' );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( firstDomTable, 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( firstDomTable, 0, 0 ), { x: 10, y: 0 } );

			expect( resizePlugin.resizingTable ).toBe( firstTable );

			const updateSpy = vi.spyOn( scrollPlugin, '_updateTableScrollOverflowState' );

			window.dispatchEvent( new Event( 'resize' ) );

			await new Promise( resolve => setTimeout( resolve, 150 ) );

			expect( updateSpy ).not.toHaveBeenCalledWith( firstTable );
			expect( updateSpy ).toHaveBeenCalledWith( secondTable );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		it( 'should update the scroll offset of a table that keeps overflowing after a real column resize', () => {
			view.getDomRoot().style.width = '300px';

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '900px' } ) );

			const table = model.document.getRoot().getChild( 0 );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 0, 0 ), { x: 10, y: 0 } );
			tableColumnResizeMouseSimulator.up( editor );

			const viewFigure = editor.editing.mapper.toViewElement( table );

			expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );

			const domFigure = view.domConverter.mapViewToDom( viewFigure );

			Object.defineProperty( domFigure, 'scrollLeft', { value: 37, configurable: true } );
			domFigure.dispatchEvent( new Event( 'scroll' ) );

			expect( viewFigure.getStyle( '--ck-table-scroll-offset' ) ).toBe( '37px' );
		} );

		it( 'should let a non-centered table grow past its container width when dragging the right edge (dxUpperBound = Infinity)', () => {
			view.getDomRoot().style.width = '300px';

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '200px', tableAlignment: 'left' } ) );

			const table = model.document.getRoot().getChild( 0 );
			const viewFigure = editor.editing.mapper.toViewElement( table );

			expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( false );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: 500, y: 0 } );

			expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		it( 'should not let a layout table grow past its container width by default (not in `table.tableScroll.tableTypes`)', () => {
			view.getDomRoot().style.width = '300px';

			_setModelData( model, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '200px', tableAlignment: 'left', tableType: 'layout' } ) );

			const table = model.document.getRoot().getChild( 0 );
			const viewFigure = editor.editing.mapper.toViewElement( table );

			expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( false );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: 500, y: 0 } );

			// Unlike a content table, it stays capped at the container's width.
			expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( false );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		it( 'should let a layout table grow past its container width when included via `table.tableScroll.tableTypes`', async () => {
			const customElement = document.createElement( 'div' );

			document.body.appendChild( customElement );

			const customEditor = await ClassicEditor.create( customElement, {
				plugins: [
					Table, TableColumnResize, TableColumnResizeEditing, TableScrollEditing,
					Paragraph, WidgetResize, Undo, ClipboardPipeline
				],
				table: {
					tableScroll: {
						tableTypes: [ 'content', 'layout' ]
					}
				}
			} );

			await focusEditor( customEditor );

			const customModel = customEditor.model;
			const customView = customEditor.editing.view;

			customView.getDomRoot().style.width = '300px';

			_setModelData( customModel, modelTable( [
				[ '00', '01', '02' ],
				[ '10', '11', '12' ]
			], { columnWidths: '20%,25%,55%', tableWidth: '200px', tableAlignment: 'left', tableType: 'layout' } ) );

			const table = customModel.document.getRoot().getChild( 0 );
			const viewFigure = customEditor.editing.mapper.toViewElement( table );

			tableColumnResizeMouseSimulator.down( customEditor, getDomResizer( getDomTable( customView ), 2, 0 ) );
			tableColumnResizeMouseSimulator.move( customEditor, getDomResizer( getDomTable( customView ), 2, 0 ), { x: 500, y: 0 } );

			expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );

			tableColumnResizeMouseSimulator.up( customEditor );

			await customEditor.destroy();
			customElement.remove();
		} );

		it( 'should not let a table nested inside another table grow past its container width even with TableScrollEditing loaded', () => {
			view.getDomRoot().style.width = '300px';

			_setModelData( model, modelTable( [ [ '00' ] ] ) );

			const outerTable = model.document.getRoot().getChild( 0 );
			const outerCell = outerTable.getChild( 0 ).getChild( 0 );

			let nestedTable;

			model.change( writer => {
				nestedTable = writer.createElement( 'table', { tableWidth: '200px', tableAlignment: 'left' } );
				const row = writer.createElement( 'tableRow' );
				const cell = writer.createElement( 'tableCell' );

				writer.append( cell, row );
				writer.append( row, nestedTable );
				writer.append( nestedTable, outerCell );
			} );

			const nestedViewFigure = editor.editing.mapper.toViewElement( nestedTable );
			const nestedViewTable = Array.from( nestedViewFigure.getChildren() )
				.find( child => child.is( 'element', 'table' ) );
			const nestedDomTable = view.domConverter.mapViewToDom( nestedViewTable );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( nestedDomTable, 0, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( nestedDomTable, 0, 0 ), { x: 500, y: 0 } );

			expect( nestedViewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( false );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		it( 'should not shrink the resized column narrower than its minimum width ' +
				'when resistance snaps the table to the container width', () => {
			view.getDomRoot().style.width = '300px';

			const containerWidth = 300;
			const resistanceZone = TABLE_WIDTH_SNAP_THRESHOLD_IN_PIXELS + TABLE_WIDTH_GROWTH_RESISTANCE_IN_PIXELS;
			const dragDistance = 50;
			const startingTableWidth = containerWidth + resistanceZone + dragDistance;

			const lastColumnWidthPx = COLUMN_MIN_WIDTH_IN_PIXELS + dragDistance + Math.floor( resistanceZone / 2 );
			const lastColumnWidthPercentage = lastColumnWidthPx / startingTableWidth * 100;

			_setModelData( model, modelTable( [
				[ '00', '01' ],
				[ '10', '11' ]
			], {
				columnWidths: `${ 100 - lastColumnWidthPercentage }%,${ lastColumnWidthPercentage }%`,
				tableWidth: `${ startingTableWidth }px`,
				tableAlignment: 'left'
			} ) );

			tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 1, 0 ) );
			tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 1, 0 ), { x: -dragDistance, y: 0 } );

			const finalColumnWidthPx = getViewColumnWidthsPx( getDomTable( view ) )[ 1 ];

			expect( finalColumnWidthPx ).toBeGreaterThanOrEqual( COLUMN_MIN_WIDTH_IN_PIXELS - PIXEL_PRECISION );

			tableColumnResizeMouseSimulator.up( editor );
		} );

		describe( 'dragging the right edge of a centered, overflow-aware table', () => {
			// Matches the previous 2% tolerance against the 300px container used across these tests.
			const RESIZE_LIVE_WIDTH_PIXEL_TOLERANCE = 6;

			it( 'should double the growth while the table still fits its container', () => {
				view.getDomRoot().style.width = '300px';

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '200px' } ) );

				const table = model.document.getRoot().getChild( 0 );
				const viewFigure = editor.editing.mapper.toViewElement( table );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: 30, y: 0 } );

				expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( false );
				expect( Math.abs( parseFloat( viewFigure.getStyle( 'width' ) ) - 260 ) )
					.toBeLessThan( RESIZE_LIVE_WIDTH_PIXEL_TOLERANCE );

				tableColumnResizeMouseSimulator.up( editor );
			} );

			it( 'should switch to 1:1 growth once the drag clears the resistance zone around the container width', () => {
				view.getDomRoot().style.width = '300px';

				const containerWidth = 300;
				const startingTableWidth = 200;

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: `${ startingTableWidth }px` } ) );

				const table = model.document.getRoot().getChild( 0 );
				const viewFigure = editor.editing.mapper.toViewElement( table );

				// Drag comfortably past the point where the table would cross over into overflow, plus the
				// full snap + resistance zone around the container's width, so growth has definitely resumed.
				const crossoverPoint = ( containerWidth - startingTableWidth ) / 2;
				const resistanceZone = TABLE_WIDTH_SNAP_THRESHOLD_IN_PIXELS + TABLE_WIDTH_GROWTH_RESISTANCE_IN_PIXELS;
				const dragDistance = crossoverPoint + resistanceZone + 30;
				const naturalTableWidth = containerWidth + ( dragDistance - crossoverPoint );
				const expectedTableWidth = applyContainerWidthResistance( naturalTableWidth, containerWidth );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: dragDistance, y: 0 } );

				expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );
				expect( Math.abs( parseFloat( getViewTable( view ).getStyle( 'width' ) ) - expectedTableWidth ) )
					.toBeLessThan( RESIZE_LIVE_WIDTH_PIXEL_TOLERANCE );

				tableColumnResizeMouseSimulator.up( editor );
			} );

			it( 'should stay pinned at exactly 100% while the drag is still within the resistance zone', () => {
				view.getDomRoot().style.width = '300px';

				const containerWidth = 300;
				const startingTableWidth = 200;

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: `${ startingTableWidth }px` } ) );

				const table = model.document.getRoot().getChild( 0 );
				const viewFigure = editor.editing.mapper.toViewElement( table );

				// Drag just past the crossover, but still inside the resistance zone - the table should
				// refuse to grow past 100%, no matter how far short of the full zone the drag lands.
				const crossoverPoint = ( containerWidth - startingTableWidth ) / 2;
				const resistanceZone = TABLE_WIDTH_SNAP_THRESHOLD_IN_PIXELS + TABLE_WIDTH_GROWTH_RESISTANCE_IN_PIXELS;
				const dragDistance = crossoverPoint + Math.max( resistanceZone - 1, 0 );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: dragDistance, y: 0 } );

				expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( false );
				expect( Math.abs( parseFloat( viewFigure.getStyle( 'width' ) ) - containerWidth ) )
					.toBeLessThan( RESIZE_LIVE_WIDTH_PIXEL_TOLERANCE );

				tableColumnResizeMouseSimulator.up( editor );
			} );

			it( 'should grow 1:1 while already overflowing', () => {
				view.getDomRoot().style.width = '300px';

				const containerWidth = 300;
				const startingTableWidth = 400;
				const dragDistance = 50;

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: `${ startingTableWidth }px` } ) );

				const table = model.document.getRoot().getChild( 0 );
				const viewFigure = editor.editing.mapper.toViewElement( table );

				expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );

				const naturalTableWidth = startingTableWidth + dragDistance;
				const expectedTableWidth = applyContainerWidthResistance( naturalTableWidth, containerWidth );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: dragDistance, y: 0 } );

				expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );
				expect( Math.abs( parseFloat( getViewTable( view ).getStyle( 'width' ) ) - expectedTableWidth ) )
					.toBeLessThan( RESIZE_LIVE_WIDTH_PIXEL_TOLERANCE );

				tableColumnResizeMouseSimulator.up( editor );
			} );

			it( 'should double the shrink once dragged back below the crossover, possibly leaving overflow', () => {
				view.getDomRoot().style.width = '300px';

				_setModelData( model, modelTable( [
					[ '00', '01', '02' ],
					[ '10', '11', '12' ]
				], { columnWidths: '20%,25%,55%', tableWidth: '400px' } ) );

				const table = model.document.getRoot().getChild( 0 );
				const viewFigure = editor.editing.mapper.toViewElement( table );

				expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( true );

				tableColumnResizeMouseSimulator.down( editor, getDomResizer( getDomTable( view ), 2, 0 ) );
				tableColumnResizeMouseSimulator.move( editor, getDomResizer( getDomTable( view ), 2, 0 ), { x: -120, y: 0 } );

				expect( viewFigure.hasClass( 'ck-table-overflowing' ) ).toBe( false );
				expect( Math.abs( parseFloat( viewFigure.getStyle( 'width' ) ) - 260 ) )
					.toBeLessThan( RESIZE_LIVE_WIDTH_PIXEL_TOLERANCE );

				tableColumnResizeMouseSimulator.up( editor );
			} );
		} );
	} );

	async function createEditor( configCustomization, additionalPlugins ) {
		const plugins = [ Table, TableColumnResize, TableColumnResizeEditing, Paragraph, WidgetResize, Undo, ClipboardPipeline ];

		if ( additionalPlugins ) {
			plugins.push( ...additionalPlugins );
		}

		const newEditor = await ClassicEditor.create( editorElement, Object.assign( {}, {
			plugins
		}, configCustomization ) );

		await focusEditor( newEditor );

		return newEditor;
	}

	function selectNodes( model, paths ) {
		const root = model.document.getRoot( 'main' );

		model.change( writer => {
			const ranges = paths.map( path => writer.createRangeOn( root.getNodeByPath( path ) ) );

			writer.setSelection( ranges );
		} );
	}

	function assertModelViewSync( modelColumnWidths, viewColumnWidths ) {
		expect( modelColumnWidths ).toEqual( viewColumnWidths );
	}

	function assertViewPixelWidths( finalViewWidths, expectedViewWidths ) {
		for ( let i = 0; i < finalViewWidths.length; i++ ) {
			// We can't use `expect( finalViewWidths[ i ] ).toBe( expectedViewWidths[ i ] )`
			// because we need to tolerate some error margin.
			expect(
				Math.abs( finalViewWidths[ i ] - expectedViewWidths[ i ] ) < PIXEL_PRECISION,
				'column ' + i + ' has width ' + finalViewWidths[ i ] + ' instead of ' + expectedViewWidths[ i ]
			).toBe( true );
		}
	}

	function assertModelWidthsSum( columnWidths ) {
		const widthsSum = columnWidths.reduce( ( sum, width ) => sum + parseFloat( width ), 0 );

		expect( ( Math.abs( 100 - widthsSum ) ) < PERCENTAGE_PRECISION, 'Models widths dont sum up well' ).toBe( true );
	}

	function calculateExpectedWidthPixels( initialWidths, vector, contentDirection, columnIndex ) {
		const resultingWidths = initialWidths.slice();

		resultingWidths[ columnIndex ] = clamp(
			resultingWidths[ columnIndex ] + ( contentDirection == 'ltr' ? vector.x : -vector.x ),
			COLUMN_MIN_WIDTH_IN_PIXELS,
			// Seemingly complex logic but it just ensures that the next column is at least COLUMN_MIN_WIDTH_IN_PIXELS wide.
			resultingWidths[ columnIndex ] + resultingWidths[ columnIndex + 1 ] - COLUMN_MIN_WIDTH_IN_PIXELS
		);

		const widthChange = resultingWidths[ columnIndex ] - initialWidths[ columnIndex ];

		// If the last column is resized, it decreases the width twice as much but no other column
		// changes the size.
		if ( !resultingWidths[ columnIndex + 1 ] ) {
			resultingWidths[ columnIndex ] += widthChange;

			return resultingWidths;
		}

		// Expect the other column to shrink/expand just as much as the first one was resized.
		resultingWidths[ columnIndex + 1 ] = initialWidths[ columnIndex + 1 ] - widthChange;

		return resultingWidths;
	}

	// Sets initial width in pixels to table and/or editor.
	//
	// We define table width precisely when we want to correctly predict column widths in % after resizing.
	// E.g. setting table width to 201px when we have 3 columns defined: '25%,25%,50%' causes the columns
	// to have initially: [50px][50px][100px] (the difference of 1px is important).
	// We define editor width to avoid situations where table width is 100% and we resize it by providing
	// move vector in px - this results in different widths in % depending on browser width. So to fix this
	// we set editor width so the % values don't depend on browser width anymore.
	//
	// @param {module:core/editor/editor~Editor} editor
	// @param {module:engine/view/element~ViewElement} [viewTable]
	// @param {Number} [tableWidth]
	// @param {Number} [editorWidth]
	function setInitialWidthsInPx( editor, viewTable, tableWidth, editorWidth ) {
		const view = editor.editing.view;

		view.change( writer => {
			if ( editorWidth ) {
				const root = view.document.getRoot();
				writer.setAttribute( 'style', `width: ${ editorWidth }px;`, root );
			}

			if ( tableWidth ) {
				const figure = ( viewTable ) ? viewTable.parent : view.document.getRoot().getChild( 0 );
				writer.setAttribute( 'style', `width: ${ tableWidth }px;`, figure );
			}
		} );
	}
} );
