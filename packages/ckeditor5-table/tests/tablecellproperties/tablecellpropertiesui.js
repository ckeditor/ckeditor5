/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createEditorUIIframe, dispatchMouseDown } from '@ckeditor/ckeditor5-ui/tests/_utils/iframe.js';

import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { keyCodes } from '@ckeditor/ckeditor5-utils';
import { _getModelData, _setModelData, Batch } from '@ckeditor/ckeditor5-engine';

import { Undo } from '@ckeditor/ckeditor5-undo';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { ButtonView, ContextualBalloon, _DEFAULT_COLOR_GRID_COLUMNS as defaultColorGridColumns } from '@ckeditor/ckeditor5-ui';
import { ClipboardPipeline } from '@ckeditor/ckeditor5-clipboard';
import { WidgetResize } from '@ckeditor/ckeditor5-widget';

import { Table } from '../../src/table.js';
import { TableColumnResize } from '../../src/tablecolumnresize.js';
import { TableRowResize } from '../../src/tablerowresize.js';
import { TableLayout } from '../../src/tablelayout.js';
import { TableCellPropertiesEditing } from '../../src/tablecellproperties/tablecellpropertiesediting.js';
import { TableCellWidthEditing } from '../../src/tablecellwidth/tablecellwidthediting.js';
import { TableCellPropertiesUI } from '../../src/tablecellproperties/tablecellpropertiesui.js';

import { TableCellPropertiesView } from '../../src/tablecellproperties/ui/tablecellpropertiesview.js';
import { defaultColors } from '../../src/utils/ui/table-properties.js';
import { modelTable } from '../_utils/utils.js';

describe( 'table cell properties', () => {
	describe( 'TableCellPropertiesUI', () => {
		let editor, editorElement, contextualBalloon,
			tableCellPropertiesUI, tableCellPropertiesView, tableCellPropertiesButton;

		afterEach( () => {
			vi.useRealTimers();
		} );

		beforeEach( async () => {
			vi.useFakeTimers();
			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			await initEditor();
		} );

		afterEach( () => {
			editorElement.remove();

			return editor.destroy();
		} );

		async function initEditor() {
			await editor?.destroy();

			editor = await ClassicTestEditor
				.create( editorElement, {
					plugins: [
						Table, TableCellPropertiesEditing,
						TableCellPropertiesUI, TableCellWidthEditing,
						Paragraph, Undo, ClipboardPipeline
					],
					initialData: '<table><tr><td>foo</td></tr></table><p>bar</p>'
				} );

			tableCellPropertiesUI = editor.plugins.get( TableCellPropertiesUI );
			tableCellPropertiesButton = editor.ui.componentFactory.create( 'tableCellProperties' );
			contextualBalloon = editor.plugins.get( ContextualBalloon );
			tableCellPropertiesView = tableCellPropertiesUI.view;

			// There is no point to execute BalloonPanelView attachTo and pin methods so lets override it.
			vi.spyOn( contextualBalloon.view, 'attachTo' ).mockReturnValue( {} );
			vi.spyOn( contextualBalloon.view, 'pin' ).mockReturnValue( {} );
		}

		it( 'should be named', () => {
			expect( TableCellPropertiesUI.pluginName ).toEqual( 'TableCellPropertiesUI' );
		} );

		it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
			expect( TableCellPropertiesUI.isOfficialPlugin ).toBe( true );
		} );

		it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
			expect( TableCellPropertiesUI.isPremiumPlugin ).toBe( false );
		} );

		it( 'should load ContextualBalloon', () => {
			expect( editor.plugins.get( ContextualBalloon ) ).to.be.instanceOf( ContextualBalloon );
		} );

		describe( 'constructor()', () => {
			it( 'should define table.tableCellProperties config', () => {
				expect( editor.config.get( 'table.tableCellProperties' ) ).to.be.an( 'object' );

				expect( editor.config.get( 'table.tableCellProperties' ) ).to.have.property( 'borderColors' );
				expect( editor.config.get( 'table.tableCellProperties.borderColors' ) ).toEqual( defaultColors );
				expect( editor.config.get( 'table.tableCellProperties' ) ).to.have.property( 'backgroundColors' );
				expect( editor.config.get( 'table.tableCellProperties.backgroundColors' ) ).toEqual( defaultColors );
				expect( editor.config.get( 'table.tableCellProperties.colorGridColumns' ) ).toBe( defaultColorGridColumns );
			} );
		} );

		describe( 'init()', () => {
			it( 'should set a batch', () => {
				expect( tableCellPropertiesUI._undoStepBatch ).toBeUndefined();
			} );

			describe( '#view', () => {
				it( 'should not be created', () => {
					expect( tableCellPropertiesUI.view ).toBeNull();
				} );

				it( 'should be created on first show', () => {
					tableCellPropertiesUI._showView();
					expect( tableCellPropertiesUI.view ).to.be.instanceOf( TableCellPropertiesView );
				} );

				it( 'should be rendered', () => {
					tableCellPropertiesUI._showView();
					expect( tableCellPropertiesUI.view.isRendered ).toBe( true );
				} );

				it( 'should get the border colors configurations', () => {
					tableCellPropertiesUI._showView();
					tableCellPropertiesView = tableCellPropertiesUI.view;
					expect( tableCellPropertiesView.options.borderColors ).to.have.length( defaultColors.length );
				} );

				it( 'should get the background colors configurations', () => {
					tableCellPropertiesUI._showView();
					tableCellPropertiesView = tableCellPropertiesUI.view;
					expect( tableCellPropertiesView.options.backgroundColors ).to.have.length( defaultColors.length );
				} );

				it( 'should get the color palette columns configuration', () => {
					tableCellPropertiesUI._showView();
					tableCellPropertiesView = tableCellPropertiesUI.view;
					expect( tableCellPropertiesView.options.colorGridColumns ).toBe( defaultColorGridColumns );
				} );
			} );

			describe( 'toolbar button', () => {
				it( 'should be registered', () => {
					expect( tableCellPropertiesButton ).to.be.instanceOf( ButtonView );
				} );

				it( 'should have a label', () => {
					expect( tableCellPropertiesButton.label ).toEqual( 'Cell properties' );
				} );

				it( 'should have a tooltip', () => {
					expect( tableCellPropertiesButton.tooltip ).toBe( true );
				} );

				it( 'should call #_showView upon #execute', () => {
					const spy = vi.spyOn( tableCellPropertiesUI, '_showView' ).mockReturnValue( {} );

					tableCellPropertiesButton.fire( 'execute' );
					expect( spy ).toHaveBeenCalledOnce();
				} );

				it( 'should be disabled if all of the table cell properties commands are disabled', () => {
					[
						'tableCellBorderStyle',
						'tableCellBorderColor',
						'tableCellBorderWidth',
						'tableCellHeight',
						'tableCellPadding',
						'tableCellBackgroundColor',
						'tableCellHorizontalAlignment',
						'tableCellVerticalAlignment'
					].forEach( command => {
						editor.commands.get( command ).isEnabled = false;
					} );

					expect( tableCellPropertiesButton.isEnabled ).toBe( false );

					editor.commands.get( 'tableCellBackgroundColor' ).isEnabled = true;

					expect( tableCellPropertiesButton.isEnabled ).toBe( true );
				} );
			} );
		} );

		describe( 'destroy()', () => {
			it( 'should destroy the #view', () => {
				tableCellPropertiesUI._showView();
				tableCellPropertiesView = tableCellPropertiesUI.view;

				const spy = vi.spyOn( tableCellPropertiesView, 'destroy' );

				tableCellPropertiesUI.destroy();

				expect( spy ).toHaveBeenCalledOnce();
			} );
		} );

		describe( 'Properties #view', () => {
			beforeEach( () => {
				editor.model.change( writer => {
					writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
				} );
			} );

			it( 'should hide on #submit', () => {
				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

				tableCellPropertiesView.fire( 'submit' );
				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			describe( '#cancel event', () => {
				// https://github.com/ckeditor/ckeditor5/issues/6180
				it( 'should not undo if it there were no changes made to the property fields', () => {
					const spy = vi.spyOn( editor, 'execute' );

					// Show the view. New batch will be created.
					tableCellPropertiesButton.fire( 'execute' );
					tableCellPropertiesView = tableCellPropertiesUI.view;

					// Cancel the view immediately.
					tableCellPropertiesView.fire( 'cancel' );

					expect( spy ).not.toHaveBeenCalled();
				} );

				it( 'should undo the entire batch of changes if there were some', () => {
					const spy = vi.spyOn( editor, 'execute' );

					// Show the view. New batch will be created.
					tableCellPropertiesButton.fire( 'execute' );
					tableCellPropertiesView = tableCellPropertiesUI.view;

					// Do the changes like a user.
					tableCellPropertiesView.borderStyle = 'dotted';
					tableCellPropertiesView.backgroundColor = 'red';

					expect( _getModelData( editor.model ) ).toEqual( '<table>' +
							'<tableRow>' +
								'<tableCell tableCellBackgroundColor="red" tableCellBorderStyle="dotted">' +
									'<paragraph>[]foo</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
						'</table>' +
						'<paragraph>bar</paragraph>' );

					tableCellPropertiesView.fire( 'cancel' );

					expect( _getModelData( editor.model ) ).toEqual( '<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>[]foo</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
						'</table>' +
						'<paragraph>bar</paragraph>' );

					expect( spy ).toHaveBeenCalledWith( 'undo', tableCellPropertiesUI._undoStepBatch );
				} );

				it( 'should hide the view', () => {
					tableCellPropertiesButton.fire( 'execute' );
					tableCellPropertiesView = tableCellPropertiesUI.view;

					expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

					tableCellPropertiesView.fire( 'cancel' );
					expect( contextualBalloon.visibleView ).toBeNull();
				} );
			} );

			it( 'should hide on the Esc key press', () => {
				const keyEvtData = {
					keyCode: keyCodes.esc,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				};

				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

				tableCellPropertiesView.keystrokes.press( keyEvtData );
				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			it( 'should hide if the table cell is no longer selected on EditorUI#update', () => {
				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

				editor.model.change( writer => {
					// Set selection in the paragraph.
					writer.setSelection( editor.model.document.getRoot().getChild( 1 ), 0 );
				} );

				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			it( 'should reposition if table cell is still selected on on EditorUI#update', () => {
				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

				editor.model.change( writer => {
					writer.insertText( 'qux', editor.model.document.selection.getFirstPosition() );
				} );

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );
			} );

			it( 'should not reposition if view is not visible', () => {
				const spy = vi.spyOn( contextualBalloon, 'updatePosition' );

				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesUI.view = false;
				editor.ui.fire( 'update' );

				expect( spy ).not.toHaveBeenCalled();
			} );

			it( 'should hide if clicked outside the balloon', () => {
				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

				document.body.dispatchEvent( new Event( 'mousedown', { bubbles: true } ) );

				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			it( 'should hide if clicked outside the balloon in an iframe that hosts the editor UI', () => {
				tableCellPropertiesButton.fire( 'execute' );

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesUI.view );

				const iframeDocument = createEditorUIIframe( editor );

				dispatchMouseDown( iframeDocument.body );

				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			it( 'should bind cellTypeDropdown enabled state to tableCellType command', async () => {
				const command = editor.commands.get( 'tableCellType' );

				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				command.isEnabled = true;
				expect( tableCellPropertiesView.cellTypeDropdown.isEnabled ).toBe( true );

				command.isEnabled = false;
				expect( tableCellPropertiesView.cellTypeDropdown.isEnabled ).toBe( false );
			} );

			describe( 'property changes', () => {
				let batch;

				beforeEach( () => {
					batch = editor.model.createBatch();

					tableCellPropertiesUI._undoStepBatch = batch;
					tableCellPropertiesUI._showView();
					tableCellPropertiesView = tableCellPropertiesUI.view;
				} );

				describe( '#borderStyle', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.borderStyle = 'dotted';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellBorderStyle', { value: 'dotted', batch } );
					} );
				} );

				describe( '#borderColor', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.borderColor = '#FFAAFF';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellBorderColor', { value: '#FFAAFF', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tableCellPropertiesView.borderColor = '42';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.borderColorInput.errorText ).toMatch( /^The color is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tableCellPropertiesView.borderColor = '#AAA';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.borderColorInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableCellBorderColor', { value: '#AAA', batch } );
					} );
				} );

				describe( '#borderWidth', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.borderWidth = '12px';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellBorderWidth', { value: '12px', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tableCellPropertiesView.borderWidth = 'wrong';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.borderWidthInput.errorText ).toMatch( /^The value is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tableCellPropertiesView.borderWidth = '3em';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableCellBorderWidth', { value: '3em', batch } );
					} );
				} );

				describe( '#width', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.width = '12px';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellWidth', { value: '12px', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tableCellPropertiesView.width = 'wrong';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.widthInput.errorText ).toMatch( /^The value is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tableCellPropertiesView.width = '3em';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableCellWidth', { value: '3em', batch } );
					} );
				} );

				describe( '#height', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.height = '12px';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellHeight', { value: '12px', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tableCellPropertiesView.height = 'wrong';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.heightInput.errorText ).toMatch( /^The value is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tableCellPropertiesView.height = '3em';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableCellHeight', { value: '3em', batch } );
					} );
				} );

				describe( '#padding', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.padding = '12px';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellPadding', { value: '12px', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tableCellPropertiesView.padding = 'wrong';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.paddingInput.errorText ).toMatch( /^The value is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tableCellPropertiesView.padding = '3em';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableCellPadding', { value: '3em', batch } );
					} );
				} );

				describe( '#backgroundColor', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.backgroundColor = '#FFAAFF';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellBackgroundColor', { value: '#FFAAFF', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tableCellPropertiesView.backgroundColor = '42';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.backgroundInput.errorText ).toMatch( /^The color is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tableCellPropertiesView.backgroundColor = '#AAA';

						vi.advanceTimersByTime( 500 );

						expect( tableCellPropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableCellBackgroundColor', { value: '#AAA', batch } );
					} );
				} );

				describe( '#horizontalAlignment', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.horizontalAlignment = 'right';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellHorizontalAlignment', { value: 'right', batch } );
					} );
				} );

				describe( '#verticalAlignment', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.verticalAlignment = 'right';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellVerticalAlignment', { value: 'right', batch } );
					} );
				} );

				describe( '#cellType', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tableCellPropertiesView.cellType = 'header';

						expect( spy ).toHaveBeenCalledOnce();
						expect( spy ).toHaveBeenCalledWith( 'tableCellType', { value: 'header', batch } );
					} );
				} );

				it( 'should not display an error text if user managed to fix the value before the UI timeout', () => {
					// First, let's pass an invalid value.
					tableCellPropertiesView.borderColor = '#';

					vi.advanceTimersByTime( 100 );

					// Then the user managed to quickly type the correct value.
					tableCellPropertiesView.borderColor = '#aaa';

					vi.advanceTimersByTime( 400 );

					// Because they were quick, they should see no error
					expect( tableCellPropertiesView.borderColorInput.errorText ).toBeNull();
				} );

				it( 'should not affect the editor state if internal property has changed', () => {
					const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

					tableCellPropertiesView.set( 'internalProp', 'foo' );

					tableCellPropertiesView.internalProp = 'bar';

					expect( spy ).not.toHaveBeenCalled();
				} );
			} );
		} );

		describe( 'Showing the #view', () => {
			beforeEach( () => {
				editor.model.change( writer => {
					writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
				} );
			} );

			it( 'should create a new undoable batch for further #view cancel', () => {
				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

				const firstBatch = tableCellPropertiesUI._undoStepBatch;
				expect( firstBatch ).to.be.instanceOf( Batch );

				tableCellPropertiesView.fire( 'submit' );
				expect( contextualBalloon.visibleView ).toBeNull();

				tableCellPropertiesButton.fire( 'execute' );

				const secondBatch = tableCellPropertiesUI._undoStepBatch;
				expect( secondBatch ).to.be.instanceOf( Batch );
				expect( firstBatch ).not.toBe( secondBatch );
			} );

			it( 'should show the ui for multi-cell selection', () => {
				_setModelData( editor.model, modelTable( [ [ '01', '02' ] ] ) );

				editor.model.change( writer => {
					writer.setSelection( [
						writer.createRangeOn( editor.model.document.getRoot().getNodeByPath( [ 0, 0, 0 ] ) ),
						writer.createRangeOn( editor.model.document.getRoot().getNodeByPath( [ 0, 0, 1 ] ) )
					], 0 );
				} );

				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );
			} );

			describe( 'initial data', () => {
				it( 'should not execute commands before changing the data', () => {
					const tableCellBackgroundCommand = editor.commands.get( 'tableCellBackgroundColor' );
					const spy = vi.spyOn( tableCellBackgroundCommand, 'execute' );

					tableCellPropertiesUI._showView();
					tableCellPropertiesView = tableCellPropertiesUI.view;

					expect( spy ).not.toHaveBeenCalled();

					tableCellPropertiesView.backgroundColor = 'red';

					expect( spy ).toHaveBeenCalled();
				} );

				it( 'should be set before adding the form to the the balloon to avoid unnecessary input animations', () => {
					// Trigger lazy init.
					tableCellPropertiesUI._showView();
					tableCellPropertiesUI._hideView();
					tableCellPropertiesView = tableCellPropertiesUI.view;

					const balloonAddSpy = vi.spyOn( editor.plugins.get( ContextualBalloon ), 'add' );
					const borderStyleChangeSpy = vi.fn();

					tableCellPropertiesView.on( 'change:borderStyle', borderStyleChangeSpy );

					editor.commands.get( 'tableCellBorderStyle' ).value = 'a';
					tableCellPropertiesButton.fire( 'execute' );

					expect( borderStyleChangeSpy ).toHaveBeenCalledOnce();
					expect( balloonAddSpy ).toHaveBeenCalledOnce();
					expect( borderStyleChangeSpy.mock.invocationCallOrder[ 0 ] )
						.to.be.lessThan( balloonAddSpy.mock.invocationCallOrder[ 0 ] );
				} );

				it( 'should be set from the command values', () => {
					editor.commands.get( 'tableCellBorderStyle' ).value = 'a';
					editor.commands.get( 'tableCellBorderColor' ).value = 'b';
					editor.commands.get( 'tableCellBorderWidth' ).value = 'c';
					editor.commands.get( 'tableCellHeight' ).value = 'd';
					editor.commands.get( 'tableCellPadding' ).value = 'e';
					editor.commands.get( 'tableCellBackgroundColor' ).value = 'f';
					editor.commands.get( 'tableCellHorizontalAlignment' ).value = 'g';
					editor.commands.get( 'tableCellVerticalAlignment' ).value = 'h';

					tableCellPropertiesButton.fire( 'execute' );
					tableCellPropertiesView = tableCellPropertiesUI.view;

					expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );
					expect( tableCellPropertiesView ).to.include( {
						borderStyle: 'a',
						borderColor: 'b',
						borderWidth: 'c',
						height: 'd',
						padding: 'e',
						backgroundColor: 'f',
						horizontalAlignment: 'g',
						verticalAlignment: 'h'
					} );
				} );

				it( 'should use default values when command has no value', () => {
					editor.commands.get( 'tableCellBorderStyle' ).value = null;
					editor.commands.get( 'tableCellBorderColor' ).value = null;
					editor.commands.get( 'tableCellBorderWidth' ).value = null;
					editor.commands.get( 'tableCellHeight' ).value = null;
					editor.commands.get( 'tableCellPadding' ).value = null;
					editor.commands.get( 'tableCellBackgroundColor' ).value = null;
					editor.commands.get( 'tableCellHorizontalAlignment' ).value = null;
					editor.commands.get( 'tableCellVerticalAlignment' ).value = null;

					tableCellPropertiesButton.fire( 'execute' );
					tableCellPropertiesView = tableCellPropertiesUI.view;

					expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );
					expect( tableCellPropertiesView ).to.include( {
						borderStyle: 'solid',
						borderColor: 'hsl(0, 0%, 75%)',
						borderWidth: '1px',
						height: '',
						padding: '',
						backgroundColor: '',
						horizontalAlignment: 'left',
						verticalAlignment: 'middle'
					} );
				} );
			} );

			it( 'should handle missing commands gracefully', () => {
				const originalGet = editor.commands.get.bind( editor.commands );

				vi.spyOn( editor.commands, 'get' ).mockImplementation( command => {
					if ( command === 'tableCellType' ) {
						return undefined;
					}

					return originalGet( command );
				} );

				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );
				expect( tableCellPropertiesView.borderStyle ).toEqual( 'solid' );
			} );

			it( 'should focus the form view', () => {
				// Trigger lazy init.
				tableCellPropertiesUI._showView();
				tableCellPropertiesUI._hideView();
				tableCellPropertiesView = tableCellPropertiesUI.view;

				const spy = vi.spyOn( tableCellPropertiesView, 'focus' );

				tableCellPropertiesButton.fire( 'execute' );

				expect( spy ).toHaveBeenCalledOnce();
			} );
		} );

		describe( 'Hiding the #view', () => {
			beforeEach( () => {
				editor.model.change( writer => {
					writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
				} );
			} );

			it( 'should stop listening to EditorUI#update', () => {
				const spy = vi.spyOn( tableCellPropertiesUI, 'stopListening' );

				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

				tableCellPropertiesView.fire( 'submit' );
				expect( contextualBalloon.visibleView ).toBeNull();

				expect( spy ).toHaveBeenCalledOnce();
				expect( spy ).toHaveBeenCalledWith( editor.ui, 'update' );
			} );

			it( 'should focus the editing view so the focus is not lost', () => {
				const spy = vi.spyOn( editor.editing.view, 'focus' );

				tableCellPropertiesButton.fire( 'execute' );
				tableCellPropertiesView = tableCellPropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );

				tableCellPropertiesView.fire( 'submit' );

				expect( spy ).toHaveBeenCalledOnce();
			} );
		} );

		describe( 'default table properties', () => {
			let editor, editorElement, contextualBalloon,
				tableCellPropertiesUI, tableCellPropertiesView, tableCellPropertiesButton;

			beforeEach( () => {
				editorElement = document.createElement( 'div' );
				document.body.appendChild( editorElement );

				return ClassicTestEditor
					.create( editorElement, {
						plugins: [
							Table, TableCellPropertiesEditing, TableCellPropertiesUI, TableCellWidthEditing,
							ClipboardPipeline, Paragraph, Undo, TableLayout
						],
						initialData:
							'<table class="content-table"><tr><td>foo</td></tr></table>' +
							'<p>bar</p>' +
							'<table class="layout-table"><tr><td>foo</td></tr></table>',
						table: {
							tableCellProperties: {
								defaultProperties: {
									horizontalAlignment: 'center',
									verticalAlignment: 'bottom',
									borderStyle: 'dashed',
									borderColor: '#ff0',
									borderWidth: '2px',
									backgroundColor: '#00f',
									width: '250px',
									height: '150px',
									padding: '10px'
								}
							}
						}
					} )
					.then( newEditor => {
						editor = newEditor;

						tableCellPropertiesUI = editor.plugins.get( TableCellPropertiesUI );
						tableCellPropertiesButton = editor.ui.componentFactory.create( 'tableCellProperties' );
						contextualBalloon = editor.plugins.get( ContextualBalloon );
						tableCellPropertiesView = tableCellPropertiesUI.view;

						// There is no point to execute BalloonPanelView attachTo and pin methods so lets override it.
						vi.spyOn( contextualBalloon.view, 'attachTo' ).mockReturnValue( {} );
						vi.spyOn( contextualBalloon.view, 'pin' ).mockReturnValue( {} );
					} );
			} );

			afterEach( () => {
				editorElement.remove();

				return editor.destroy();
			} );

			describe( 'init()', () => {
				beforeEach( () => {
					editor.model.change( writer => {
						writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
					} );

					// Trigger lazy init.
					tableCellPropertiesUI._showView();
					tableCellPropertiesUI._hideView();

					tableCellPropertiesView = tableCellPropertiesUI.view;
				} );

				describe( '#view', () => {
					it( 'should get the default table cell properties configurations', () => {
						expect( tableCellPropertiesView.options.defaultTableCellProperties ).toEqual( {
							horizontalAlignment: 'center',
							verticalAlignment: 'bottom',
							borderStyle: 'dashed',
							borderColor: '#ff0',
							borderWidth: '2px',
							backgroundColor: '#00f',
							width: '250px',
							height: '150px',
							padding: '10px'
						} );
					} );
				} );
			} );

			describe( 'Showing the #view (content table)', () => {
				beforeEach( () => {
					editor.model.change( writer => {
						writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
					} );

					// Trigger lazy init.
					tableCellPropertiesUI._showView();
					tableCellPropertiesUI._hideView();

					tableCellPropertiesView = tableCellPropertiesUI.view;
				} );

				describe( 'initial data', () => {
					it( 'should use default values when command has no value', () => {
						editor.commands.get( 'tableCellBorderStyle' ).value = null;
						editor.commands.get( 'tableCellBorderColor' ).value = null;
						editor.commands.get( 'tableCellBorderWidth' ).value = null;
						editor.commands.get( 'tableCellBackgroundColor' ).value = null;
						editor.commands.get( 'tableCellWidth' ).value = null;
						editor.commands.get( 'tableCellHeight' ).value = null;
						editor.commands.get( 'tableCellPadding' ).value = null;
						editor.commands.get( 'tableCellHorizontalAlignment' ).value = null;
						editor.commands.get( 'tableCellVerticalAlignment' ).value = null;

						tableCellPropertiesButton.fire( 'execute' );

						expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );
						expect( tableCellPropertiesView ).to.include( {
							borderStyle: 'dashed',
							borderColor: '#ff0',
							borderWidth: '2px',
							backgroundColor: '#00f',
							width: '250px',
							height: '150px',
							padding: '10px',
							horizontalAlignment: 'center',
							verticalAlignment: 'bottom'
						} );
					} );

					it( 'should not set `borderColor` and `borderWidth` attributes if borderStyle="none"', () => {
						editor.commands.get( 'tableCellBorderStyle' ).value = 'none';

						tableCellPropertiesButton.fire( 'execute' );

						expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );
						expect( tableCellPropertiesView ).to.include( {
							borderStyle: 'none',
							borderColor: '',
							borderWidth: '',
							backgroundColor: '#00f',
							height: '150px',
							padding: '10px',
							horizontalAlignment: 'center',
							verticalAlignment: 'bottom'
						} );
					} );
				} );
			} );

			describe( 'Showing the #view (layout table)', () => {
				beforeEach( () => {
					editor.model.change( writer => {
						writer.setSelection( editor.model.document.getRoot().getChild( 2 ).getChild( 0 ).getChild( 0 ), 0 );
					} );

					// Trigger lazy init.
					tableCellPropertiesUI._showView();
					tableCellPropertiesUI._hideView();

					tableCellPropertiesView = tableCellPropertiesUI.view;
				} );

				describe( 'initial data', () => {
					it( 'should use hardcoded defaults for layout table instead of configuration', () => {
						editor.commands.get( 'tableCellBorderStyle' ).value = null;
						editor.commands.get( 'tableCellBorderColor' ).value = null;
						editor.commands.get( 'tableCellBorderWidth' ).value = null;
						editor.commands.get( 'tableCellBackgroundColor' ).value = null;
						editor.commands.get( 'tableCellWidth' ).value = null;
						editor.commands.get( 'tableCellHeight' ).value = null;
						editor.commands.get( 'tableCellPadding' ).value = null;
						editor.commands.get( 'tableCellHorizontalAlignment' ).value = null;
						editor.commands.get( 'tableCellVerticalAlignment' ).value = null;

						tableCellPropertiesButton.fire( 'execute' );

						expect( contextualBalloon.visibleView ).toEqual( tableCellPropertiesView );
						expect( tableCellPropertiesView ).to.include( {
							borderStyle: 'none',
							borderColor: '',
							borderWidth: '',
							backgroundColor: '',
							width: '',
							height: '',
							padding: '',
							horizontalAlignment: 'left',
							verticalAlignment: 'middle'
						} );
					} );
				} );
			} );
		} );

		describe( 'table properties without color picker', () => {
			let editor, editorElement, contextualBalloon, tableCellPropertiesUI;

			beforeEach( () => {
				editorElement = document.createElement( 'div' );
				document.body.appendChild( editorElement );

				return ClassicTestEditor
					.create( editorElement, {
						plugins: [ Table, TableCellPropertiesEditing, TableCellPropertiesUI, TableCellWidthEditing, ClipboardPipeline ],
						table: {
							tableCellProperties: {
								colorPicker: false
							}
						}
					} )
					.then( newEditor => {
						editor = newEditor;

						contextualBalloon = editor.plugins.get( ContextualBalloon );
						tableCellPropertiesUI = editor.plugins.get( TableCellPropertiesUI );
						tableCellPropertiesView = tableCellPropertiesUI.view;

						// There is no point to execute BalloonPanelView attachTo and pin methods so lets override it.
						vi.spyOn( contextualBalloon.view, 'attachTo' ).mockReturnValue( {} );
						vi.spyOn( contextualBalloon.view, 'pin' ).mockReturnValue( {} );
					} );
			} );

			afterEach( () => {
				editorElement.remove();

				return editor.destroy();
			} );

			it( 'should define table.tableCellProperties.colorPicker', () => {
				expect( editor.config.get( 'table.tableCellProperties.colorPicker' ) ).toBe( false );
			} );

			it( 'should not have color picker in dropdown', () => {
				tableCellPropertiesUI._showView();

				const dropdownView = tableCellPropertiesUI.view.borderColorInput.fieldView.dropdownView;

				dropdownView.isOpen = true;

				const colorPicker = dropdownView.panelView.children.get( 0 ).colorPickerFragmentView.element;

				expect( colorPicker ).toBeNull();
			} );
		} );

		describe( 'width field routing to the column width command (resized table)', () => {
			let localEditor, localElement, ui, balloon;

			beforeEach( async () => {
				vi.useFakeTimers();
				localElement = document.createElement( 'div' );
				document.body.appendChild( localElement );

				localEditor = await ClassicTestEditor.create( localElement, {
					plugins: [
						Table, TableColumnResize, TableCellPropertiesEditing,
						TableCellPropertiesUI, TableCellWidthEditing, Paragraph, Undo, ClipboardPipeline, WidgetResize
					]
				} );

				ui = localEditor.plugins.get( TableCellPropertiesUI );
				balloon = localEditor.plugins.get( ContextualBalloon );

				vi.spyOn( balloon.view, 'attachTo' ).mockReturnValue( {} );
				vi.spyOn( balloon.view, 'pin' ).mockReturnValue( {} );
			} );

			afterEach( async () => {
				vi.useRealTimers();
				await localEditor.destroy();
				localElement.remove();
			} );

			it( 'should execute the tableColumnWidth command for a single cell in a resized table', () => {
				_setModelData( localEditor.model, modelTable( [
					[ '[]00', '01' ]
				], { columnWidths: '40%,60%', tableWidth: '80%' } ) );

				const batch = localEditor.model.createBatch();

				ui._undoStepBatch = batch;
				ui._showView();

				const spy = vi.spyOn( localEditor, 'execute' ).mockImplementation( () => {} );

				ui.view.width = '120px';

				expect( spy ).toHaveBeenCalledWith( 'tableColumnWidth', { value: '120px', batch } );
			} );

			it( 'should fill the width field from the tableColumnWidth command value', () => {
				_setModelData( localEditor.model, modelTable( [
					[ '[]00', '01' ]
				], { columnWidths: '40%,60%', tableWidth: '80%' } ) );

				ui._showView();

				expect( ui.view.width ).toEqual( '40%' );
			} );

			it( 'should execute the tableColumnWidth command for a multi-cell selection', () => {
				_setModelData( localEditor.model, modelTable( [
					[ { contents: '00', isSelected: true }, { contents: '01', isSelected: true } ]
				], { columnWidths: '40%,60%', tableWidth: '80%' } ) );

				const batch = localEditor.model.createBatch();

				ui._undoStepBatch = batch;
				ui._showView();

				const spy = vi.spyOn( localEditor, 'execute' ).mockImplementation( () => {} );

				ui.view.width = '120px';

				expect( spy ).toHaveBeenCalledWith( 'tableColumnWidth', { value: '120px', batch } );
			} );
		} );

		describe( 'height field routing to the row height command (row resize)', () => {
			let localEditor, localElement, ui, balloon;

			beforeEach( async () => {
				vi.useFakeTimers();
				localElement = document.createElement( 'div' );
				document.body.appendChild( localElement );

				localEditor = await ClassicTestEditor.create( localElement, {
					plugins: [
						Table, TableRowResize, TableCellPropertiesEditing,
						TableCellPropertiesUI, TableCellWidthEditing, Paragraph, Undo, ClipboardPipeline
					]
				} );

				ui = localEditor.plugins.get( TableCellPropertiesUI );
				balloon = localEditor.plugins.get( ContextualBalloon );

				vi.spyOn( balloon.view, 'attachTo' ).mockReturnValue( {} );
				vi.spyOn( balloon.view, 'pin' ).mockReturnValue( {} );
			} );

			afterEach( async () => {
				vi.useRealTimers();
				await localEditor.destroy();
				localElement.remove();
			} );

			function getModelRow( index ) {
				return localEditor.model.document.getRoot().getNodeByPath( [ 0, index ] );
			}

			it( 'should fill the height field with the height of the row', () => {
				_setModelData( localEditor.model,
					'<table>' +
						'<tableRow rowHeight="40px"><tableCell><paragraph>[]00</paragraph></tableCell></tableRow>' +
					'</table>'
				);

				ui._showView();

				expect( ui.view.height ).toEqual( '40px' );
			} );

			it( 'should fill the height field with the height of the cell when the row has no height', () => {
				_setModelData( localEditor.model,
					'<table>' +
						'<tableRow>' +
							'<tableCell tableCellHeight="100px"><paragraph>[]00</paragraph></tableCell>' +
							'<tableCell><paragraph>01</paragraph></tableCell>' +
						'</tableRow>' +
					'</table>'
				);

				ui._showView();

				expect( ui.view.height ).toEqual( '100px' );
			} );

			it( 'should not fill the height field with the height of another cell', () => {
				_setModelData( localEditor.model,
					'<table>' +
						'<tableRow>' +
							'<tableCell tableCellHeight="100px"><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>[]01</paragraph></tableCell>' +
						'</tableRow>' +
					'</table>'
				);

				ui._showView();

				expect( ui.view.height ).toEqual( '' );
			} );

			it( 'should execute the tableRowHeight command when the height changes', () => {
				_setModelData( localEditor.model,
					'<table><tableRow><tableCell><paragraph>[]00</paragraph></tableCell></tableRow></table>'
				);

				ui._showView();

				const spy = vi.spyOn( localEditor, 'execute' ).mockImplementation( () => {} );

				ui.view.height = '60px';

				expect( spy ).toHaveBeenCalledWith( 'tableRowHeight', { value: '60px', batch: ui._undoStepBatch } );
			} );

			it( 'should set the row height and remove the cell heights of the row, and revert both on cancel', () => {
				_setModelData( localEditor.model,
					'<table>' +
						'<tableRow>' +
							'<tableCell tableCellHeight="100px"><paragraph>00</paragraph></tableCell>' +
							'<tableCell><paragraph>[]01</paragraph></tableCell>' +
						'</tableRow>' +
					'</table>'
				);

				const dataBefore = _getModelData( localEditor.model );

				ui._showView();
				ui.view.height = '60px';

				expect( getModelRow( 0 ).getAttribute( 'rowHeight' ) ).toBe( '60px' );
				expect( getModelRow( 0 ).getChild( 0 ).hasAttribute( 'tableCellHeight' ) ).toBe( false );

				ui.view.fire( 'cancel' );

				expect( _getModelData( localEditor.model ) ).toBe( dataBefore );
			} );

			for ( const height of [ '21pt', '3em' ] ) {
				it( `should display the row height error message for a height in a unit other than pixels (${ height })`, () => {
					_setModelData( localEditor.model,
						'<table><tableRow><tableCell><paragraph>[]00</paragraph></tableCell></tableRow></table>'
					);

					ui._showView();

					const spy = vi.spyOn( localEditor, 'execute' ).mockImplementation( () => {} );

					ui.view.height = height;
					vi.advanceTimersByTime( 500 );

					expect( ui.view.heightInput.errorText ).toBe( 'The value is invalid. Try "10px" or simply "10".' );
					expect( spy ).not.toHaveBeenCalled();
				} );
			}

			it( 'should display the length error message when the height field sets the cell height', () => {
				_setModelData( localEditor.model,
					'<table><tableRow><tableCell><paragraph>[]00</paragraph></tableCell></tableRow></table>'
				);

				localEditor.commands.get( 'tableRowHeight' ).forceDisabled( 'test' );
				ui._showView();

				ui.view.height = 'wrong';
				vi.advanceTimersByTime( 500 );

				expect( ui.view.heightInput.errorText ).toBe( 'The value is invalid. Try "10px" or "2em" or simply "2".' );
			} );

			it( 'should fall back to the tableCellHeight command when the tableRowHeight command is disabled', () => {
				_setModelData( localEditor.model,
					'<table><tableRow><tableCell><paragraph>[]00</paragraph></tableCell></tableRow></table>'
				);

				localEditor.commands.get( 'tableRowHeight' ).forceDisabled( 'test' );
				ui._showView();

				const spy = vi.spyOn( localEditor, 'execute' ).mockImplementation( () => {} );

				ui.view.height = '60px';

				expect( spy ).toHaveBeenCalledWith( 'tableCellHeight', { value: '60px', batch: ui._undoStepBatch } );
			} );

			it( 'should keep the width field bound to the cell width command', () => {
				_setModelData( localEditor.model,
					'<table><tableRow><tableCell><paragraph>[]00</paragraph></tableCell></tableRow></table>'
				);

				ui._showView();

				const spy = vi.spyOn( localEditor, 'execute' ).mockImplementation( () => {} );

				ui.view.width = '120px';

				expect( spy ).toHaveBeenCalledWith( 'tableCellWidth', { value: '120px', batch: ui._undoStepBatch } );
			} );
		} );

		describe( 'height field without the row resize feature', () => {
			it( 'should execute the tableCellHeight command when the height changes', () => {
				_setModelData( editor.model, '<table><tableRow><tableCell><paragraph>[]00</paragraph></tableCell></tableRow></table>' );

				tableCellPropertiesUI._showView();

				const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

				tableCellPropertiesUI.view.height = '60px';

				expect( spy ).toHaveBeenCalledWith( 'tableCellHeight', { value: '60px', batch: tableCellPropertiesUI._undoStepBatch } );
			} );
		} );
	} );
} );
