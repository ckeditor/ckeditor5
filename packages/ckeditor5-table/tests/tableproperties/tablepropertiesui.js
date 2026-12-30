/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createEditorUIIframe, dispatchMouseDown } from '@ckeditor/ckeditor5-ui/tests/_utils/iframe.js';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { keyCodes } from '@ckeditor/ckeditor5-utils';
import { _getModelData, Batch } from '@ckeditor/ckeditor5-engine';

import { Undo } from '@ckeditor/ckeditor5-undo';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { ButtonView, ContextualBalloon, _DEFAULT_COLOR_GRID_COLUMNS as defaultColorGridColumns } from '@ckeditor/ckeditor5-ui';
import { ClipboardPipeline } from '@ckeditor/ckeditor5-clipboard';

import { Table } from '../../src/table.js';
import { TableLayout } from '../../src/tablelayout.js';
import { TablePropertiesEditing } from '../../src/tableproperties/tablepropertiesediting.js';
import { TablePropertiesUI } from '../../src/tableproperties/tablepropertiesui.js';
import { TablePropertiesView } from '../../src/tableproperties/ui/tablepropertiesview.js';
import { defaultColors } from '../../src/utils/ui/table-properties.js';

describe( 'table properties', () => {
	describe( 'TablePropertiesUI', () => {
		let editor, editorElement, contextualBalloon,
			tablePropertiesUI, tablePropertiesView, tablePropertiesButton;

		beforeEach( () => {
			vi.useFakeTimers();
			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			return ClassicTestEditor
				.create( editorElement, {
					plugins: [ Table, TablePropertiesEditing, TablePropertiesUI, Paragraph, Undo, ClipboardPipeline ],
					initialData: '<table><tr><td>foo</td></tr></table><p>bar</p>'
				} )
				.then( newEditor => {
					editor = newEditor;

					tablePropertiesUI = editor.plugins.get( TablePropertiesUI );
					tablePropertiesButton = editor.ui.componentFactory.create( 'tableProperties' );
					contextualBalloon = editor.plugins.get( ContextualBalloon );
					tablePropertiesView = tablePropertiesUI.view;

					// There is no point to execute BalloonPanelView attachTo and pin methods so lets override it.
					vi.spyOn( contextualBalloon.view, 'attachTo' ).mockReturnValue( {} );
					vi.spyOn( contextualBalloon.view, 'pin' ).mockReturnValue( {} );
				} );
		} );

		afterEach( () => {
			vi.useRealTimers();
			editorElement.remove();

			return editor.destroy();
		} );

		it( 'should be named', () => {
			expect( TablePropertiesUI.pluginName ).toEqual( 'TablePropertiesUI' );
		} );

		it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
			expect( TablePropertiesUI.isOfficialPlugin ).toBe( true );
		} );

		it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
			expect( TablePropertiesUI.isPremiumPlugin ).toBe( false );
		} );

		it( 'should load ContextualBalloon', () => {
			expect( editor.plugins.get( ContextualBalloon ) ).to.be.instanceOf( ContextualBalloon );
		} );

		describe( 'constructor()', () => {
			it( 'should define table.tableProperties config', () => {
				expect( editor.config.get( 'table.tableProperties' ) ).to.be.an( 'object' );

				expect( editor.config.get( 'table.tableProperties' ) ).to.have.property( 'borderColors' );
				expect( editor.config.get( 'table.tableProperties.borderColors' ) ).toEqual( defaultColors );
				expect( editor.config.get( 'table.tableProperties' ) ).to.have.property( 'backgroundColors' );
				expect( editor.config.get( 'table.tableProperties.backgroundColors' ) ).toEqual( defaultColors );
				expect( editor.config.get( 'table.tableProperties.colorGridColumns' ) ).toBe( defaultColorGridColumns );
			} );
		} );

		describe( 'init()', () => {
			it( 'should set a batch', () => {
				expect( tablePropertiesUI._undoStepBatch ).toBeUndefined();
			} );

			it( 'should set normalized default table properties', () => {
				expect( tablePropertiesUI._defaultContentTableProperties ).to.be.an( 'object' );
			} );

			describe( '#view', () => {
				it( 'should not be created', () => {
					expect( tablePropertiesUI.view ).toBeNull();
				} );

				it( 'should be created on first show', () => {
					tablePropertiesUI._showView();
					expect( tablePropertiesUI.view ).to.be.instanceOf( TablePropertiesView );
				} );

				it( 'should be rendered', () => {
					tablePropertiesUI._showView();
					expect( tablePropertiesUI.view.isRendered ).toBe( true );
				} );

				it( 'should get the border colors configurations', () => {
					tablePropertiesUI._showView();
					tablePropertiesView = tablePropertiesUI.view;
					expect( tablePropertiesView.options.borderColors ).to.have.length( defaultColors.length );
				} );

				it( 'should get the background colors configurations', () => {
					tablePropertiesUI._showView();
					tablePropertiesView = tablePropertiesUI.view;
					expect( tablePropertiesView.options.backgroundColors ).to.have.length( defaultColors.length );
				} );

				it( 'should get the color palette columns configuration', () => {
					tablePropertiesUI._showView();
					tablePropertiesView = tablePropertiesUI.view;
					expect( tablePropertiesView.options.colorGridColumns ).toBe( defaultColorGridColumns );
				} );
			} );

			describe( 'toolbar button', () => {
				it( 'should be registered', () => {
					expect( tablePropertiesButton ).to.be.instanceOf( ButtonView );
				} );

				it( 'should have a label', () => {
					expect( tablePropertiesButton.label ).toEqual( 'Table properties' );
				} );

				it( 'should have a tooltip', () => {
					expect( tablePropertiesButton.tooltip ).toBe( true );
				} );

				it( 'should call #_showView upon #execute', () => {
					const spy = vi.spyOn( tablePropertiesUI, '_showView' ).mockReturnValue( {} );

					tablePropertiesButton.fire( 'execute' );
					expect( spy ).toHaveBeenCalledTimes( 1 );
				} );

				it( 'should be disabled if all of the table properties commands are disabled', () => {
					[
						'tableBorderStyle',
						'tableBorderColor',
						'tableBorderWidth',
						'tableBackgroundColor',
						'tableWidth',
						'tableHeight',
						'tableAlignment'
					].forEach( command => {
						editor.commands.get( command ).isEnabled = false;
					} );

					expect( tablePropertiesButton.isEnabled ).toBe( false );

					editor.commands.get( 'tableBackgroundColor' ).isEnabled = true;

					expect( tablePropertiesButton.isEnabled ).toBe( true );
				} );
			} );
		} );

		describe( 'destroy()', () => {
			it( 'should destroy the #view', () => {
				tablePropertiesUI._showView();
				tablePropertiesView = tablePropertiesUI.view;

				const spy = vi.spyOn( tablePropertiesView, 'destroy' );

				tablePropertiesUI.destroy();

				expect( spy ).toHaveBeenCalledTimes( 1 );
			} );
		} );

		describe( 'Properties #view', () => {
			beforeEach( () => {
				editor.model.change( writer => {
					writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
				} );
			} );

			it( 'should hide on #submit', () => {
				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				tablePropertiesView.fire( 'submit' );
				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			describe( '#cancel event', () => {
				// https://github.com/ckeditor/ckeditor5/issues/6180
				it( 'should not undo if it there were no changes made to the property fields', () => {
					const spy = vi.spyOn( editor, 'execute' );

					// Show the view. New batch will be created.
					tablePropertiesButton.fire( 'execute' );
					tablePropertiesView = tablePropertiesUI.view;

					// Cancel the view immediately.
					tablePropertiesView.fire( 'cancel' );

					expect( spy ).not.toHaveBeenCalled();
				} );

				it( 'should undo the entire batch of changes if there were some', () => {
					const spy = vi.spyOn( editor, 'execute' );

					// Show the view. New batch will be created.
					tablePropertiesButton.fire( 'execute' );
					tablePropertiesView = tablePropertiesUI.view;

					// Do the changes like a user.
					tablePropertiesView.borderStyle = 'dotted';
					tablePropertiesView.backgroundColor = 'red';

					expect( _getModelData( editor.model ) ).toEqual( '<table tableBackgroundColor="red" tableBorderStyle="dotted">' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>[]foo</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
						'</table>' +
						'<paragraph>bar</paragraph>' );

					tablePropertiesView.fire( 'cancel' );

					expect( _getModelData( editor.model ) ).toEqual( '<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>[]foo</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
						'</table>' +
						'<paragraph>bar</paragraph>' );

					expect( spy ).toHaveBeenCalledWith( 'undo', tablePropertiesUI._undoStepBatch );
				} );

				it( 'should hide the view', () => {
					tablePropertiesButton.fire( 'execute' );
					tablePropertiesView = tablePropertiesUI.view;

					expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

					tablePropertiesView.fire( 'cancel' );
					expect( contextualBalloon.visibleView ).toBeNull();
				} );
			} );

			it( 'should hide on the Esc key press', () => {
				const keyEvtData = {
					keyCode: keyCodes.esc,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				};

				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				tablePropertiesView.keystrokes.press( keyEvtData );
				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			it( 'should hide if the table is no longer selected on EditorUI#update', () => {
				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				editor.model.change( writer => {
					// Set selection in the paragraph.
					writer.setSelection( editor.model.document.getRoot().getChild( 1 ), 0 );
				} );

				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			it( 'should not hide if the table is selected on EditorUI#update', () => {
				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				editor.model.change( writer => {
					// Set selection in the paragraph.
					writer.setSelection( editor.model.document.getRoot().getChild( 0 ), 'on' );
				} );

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );
			} );

			it( 'should not hide if the selection is in the table on EditorUI#update', () => {
				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				editor.model.change( writer => {
					// Set selection in the paragraph.
					writer.setSelection( editor.model.document.getRoot().getNodeByPath( [ 0, 0, 0 ] ), 'in' );
				} );

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );
			} );

			it( 'should reposition if table is still selected on on EditorUI#update', () => {
				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				editor.model.change( writer => {
					writer.insertText( 'qux', editor.model.document.selection.getFirstPosition() );
				} );

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );
			} );

			it( 'should hide if clicked outside the balloon', () => {
				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				document.body.dispatchEvent( new Event( 'mousedown', { bubbles: true } ) );

				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			it( 'should hide if clicked outside the balloon in an iframe that hosts the editor UI', () => {
				tablePropertiesButton.fire( 'execute' );

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesUI.view );

				const iframeDocument = createEditorUIIframe( editor );

				dispatchMouseDown( iframeDocument.body );

				expect( contextualBalloon.visibleView ).toBeNull();
			} );

			describe( 'property changes', () => {
				let batch;

				beforeEach( () => {
					batch = editor.model.createBatch();

					tablePropertiesUI._undoStepBatch = batch;
					tablePropertiesUI._showView();
					tablePropertiesView = tablePropertiesUI.view;
				} );

				describe( '#borderStyle', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tablePropertiesView.borderStyle = 'dotted';

						expect( spy ).toHaveBeenCalledTimes( 1 );
						expect( spy ).toHaveBeenCalledWith( 'tableBorderStyle', { value: 'dotted', batch } );
					} );
				} );

				describe( '#borderColor', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tablePropertiesView.borderColor = '#FFAAFF';

						expect( spy ).toHaveBeenCalledTimes( 1 );
						expect( spy ).toHaveBeenCalledWith( 'tableBorderColor', { value: '#FFAAFF', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tablePropertiesView.borderColor = '42';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.borderColorInput.errorText ).toMatch( /^The color is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tablePropertiesView.borderColor = '#AAA';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.borderColorInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableBorderColor', { value: '#AAA', batch } );
					} );
				} );

				describe( '#borderWidth', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tablePropertiesView.borderWidth = '12px';

						expect( spy ).toHaveBeenCalledTimes( 1 );
						expect( spy ).toHaveBeenCalledWith( 'tableBorderWidth', { value: '12px', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tablePropertiesView.borderWidth = 'wrong';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.borderWidthInput.errorText ).toMatch( /^The value is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tablePropertiesView.borderWidth = '3em';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableBorderWidth', { value: '3em', batch } );
					} );
				} );

				describe( '#backgroundColor', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tablePropertiesView.backgroundColor = '#FFAAFF';

						expect( spy ).toHaveBeenCalledTimes( 1 );
						expect( spy ).toHaveBeenCalledWith( 'tableBackgroundColor', { value: '#FFAAFF', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tablePropertiesView.backgroundColor = '42';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.backgroundInput.errorText ).toMatch( /^The color is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tablePropertiesView.backgroundColor = '#AAA';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableBackgroundColor', { value: '#AAA', batch } );
					} );
				} );

				describe( '#width', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tablePropertiesView.width = '12px';

						expect( spy ).toHaveBeenCalledTimes( 1 );
						expect( spy ).toHaveBeenCalledWith( 'tableWidth', { value: '12px', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tablePropertiesView.width = 'wrong';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.widthInput.errorText ).toMatch( /^The value is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tablePropertiesView.width = '3em';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableWidth', { value: '3em', batch } );
					} );
				} );

				describe( '#height', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tablePropertiesView.height = '12px';

						expect( spy ).toHaveBeenCalledTimes( 1 );
						expect( spy ).toHaveBeenCalledWith( 'tableHeight', { value: '12px', batch } );
					} );

					it( 'should display an error message if value is invalid', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						// First, let's pass an invalid value and check what happens.
						tablePropertiesView.height = 'wrong';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.heightInput.errorText ).toMatch( /^The value is invalid/ );
						expect( spy ).not.toHaveBeenCalled();

						// And now let's pass a valid value and check if the error text will be gone.
						tablePropertiesView.height = '3em';

						vi.advanceTimersByTime( 500 );

						expect( tablePropertiesView.backgroundInput.errorText ).toBeNull();
						expect( spy ).toHaveBeenCalledWith( 'tableHeight', { value: '3em', batch } );
					} );
				} );

				describe( '#alignment', () => {
					it( 'should affect the editor state', () => {
						const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

						tablePropertiesView.alignment = 'right';

						expect( spy ).toHaveBeenCalledTimes( 1 );
						expect( spy ).toHaveBeenCalledWith( 'tableAlignment', { value: 'right', batch } );
					} );
				} );

				it( 'should not display an error text if user managed to fix the value before the UI timeout', () => {
					// First, let's pass an invalid value.
					tablePropertiesView.borderColor = '#';

					vi.advanceTimersByTime( 100 );

					// Then the user managed to quickly type the correct value.
					tablePropertiesView.borderColor = '#aaa';

					vi.advanceTimersByTime( 400 );

					// Because they were quick, they should see no error
					expect( tablePropertiesView.borderColorInput.errorText ).toBeNull();
				} );

				it( 'should not affect the editor state if internal property has changed', () => {
					const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

					tablePropertiesView.set( 'internalProp', 'foo' );

					tablePropertiesView.internalProp = 'bar';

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
				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				const firstBatch = tablePropertiesUI._undoStepBatch;
				expect( firstBatch ).to.be.instanceOf( Batch );

				tablePropertiesView.fire( 'submit' );
				expect( contextualBalloon.visibleView ).toBeNull();

				tablePropertiesButton.fire( 'execute' );

				const secondBatch = tablePropertiesUI._undoStepBatch;
				expect( secondBatch ).to.be.instanceOf( Batch );
				expect( firstBatch ).not.toBe( secondBatch );
			} );

			it( 'should start listening to EditorUI#update', () => {
				const spy = vi.spyOn( tablePropertiesUI, 'listenTo' );

				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				const updateCalls = spy.mock.calls.filter( args => args[ 1 ] == 'update' );

				expect( updateCalls.length ).toEqual( 1 );
				expect( updateCalls[ 0 ][ 0 ] ).toEqual( editor.ui );
			} );

			describe( 'initial data', () => {
				it( 'should not execute commands before changing the data', () => {
					const tableBackgroundCommand = editor.commands.get( 'tableBackgroundColor' );
					const spy = vi.spyOn( tableBackgroundCommand, 'execute' );

					tablePropertiesUI._showView();
					tablePropertiesView = tablePropertiesUI.view;

					expect( spy ).not.toHaveBeenCalled();

					tablePropertiesView.backgroundColor = 'red';

					expect( spy ).toHaveBeenCalled();
				} );

				it( 'should be set before adding the form to the the balloon to avoid unnecessary input animations', () => {
					// Trigger lazy init.
					tablePropertiesUI._showView();
					tablePropertiesUI._hideView();
					tablePropertiesView = tablePropertiesUI.view;

					const balloonAddSpy = vi.spyOn( editor.plugins.get( ContextualBalloon ), 'add' );
					const borderStyleChangeSpy = vi.fn();

					tablePropertiesView.on( 'change:borderStyle', borderStyleChangeSpy );

					editor.commands.get( 'tableBorderStyle' ).value = 'a';
					tablePropertiesButton.fire( 'execute' );

					expect( borderStyleChangeSpy ).toHaveBeenCalledTimes( 1 );
					expect( balloonAddSpy ).toHaveBeenCalledTimes( 1 );
					expect( borderStyleChangeSpy.mock.invocationCallOrder[ 0 ] )
						.to.be.lessThan( balloonAddSpy.mock.invocationCallOrder[ 0 ] );
				} );

				it( 'should be set from the command values', () => {
					editor.commands.get( 'tableBorderStyle' ).value = 'a';
					editor.commands.get( 'tableBorderColor' ).value = 'b';
					editor.commands.get( 'tableBorderWidth' ).value = 'c';
					editor.commands.get( 'tableBackgroundColor' ).value = 'd';
					editor.commands.get( 'tableWidth' ).value = 'e';
					editor.commands.get( 'tableHeight' ).value = 'f';
					editor.commands.get( 'tableAlignment' ).value = 'g';

					tablePropertiesButton.fire( 'execute' );
					tablePropertiesView = tablePropertiesUI.view;

					expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );
					expect( tablePropertiesView ).to.include( {
						borderStyle: 'a',
						borderColor: 'b',
						borderWidth: 'c',
						backgroundColor: 'd',
						width: 'e',
						height: 'f',
						alignment: 'g'
					} );
				} );

				it( 'should use default values when command has no value', () => {
					editor.commands.get( 'tableBorderStyle' ).value = null;
					editor.commands.get( 'tableBorderColor' ).value = null;
					editor.commands.get( 'tableBorderWidth' ).value = null;
					editor.commands.get( 'tableBackgroundColor' ).value = null;
					editor.commands.get( 'tableWidth' ).value = null;
					editor.commands.get( 'tableHeight' ).value = null;
					editor.commands.get( 'tableAlignment' ).value = null;

					tablePropertiesButton.fire( 'execute' );
					tablePropertiesView = tablePropertiesUI.view;

					expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );
					expect( tablePropertiesView ).to.include( {
						borderStyle: 'double',
						borderColor: 'hsl(0, 0%, 70%)',
						borderWidth: '1px',
						backgroundColor: '',
						width: '',
						height: '',
						alignment: 'center'
					} );
				} );
			} );

			it( 'should focus the form view', () => {
				// Trigger lazy init.
				tablePropertiesUI._showView();
				tablePropertiesUI._hideView();
				tablePropertiesView = tablePropertiesUI.view;

				const spy = vi.spyOn( tablePropertiesView, 'focus' );

				tablePropertiesButton.fire( 'execute' );

				expect( spy ).toHaveBeenCalledTimes( 1 );
			} );
		} );

		describe( 'Hiding the #view', () => {
			beforeEach( () => {
				editor.model.change( writer => {
					writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
				} );
			} );

			it( 'should stop listening to EditorUI#update', () => {
				const spy = vi.spyOn( tablePropertiesUI, 'stopListening' );

				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				tablePropertiesView.fire( 'submit' );
				expect( contextualBalloon.visibleView ).toBeNull();

				expect( spy ).toHaveBeenCalledTimes( 1 );
				expect( spy ).toHaveBeenCalledWith( editor.ui, 'update' );
			} );

			it( 'should focus the editing view so the focus is not lost', () => {
				const spy = vi.spyOn( editor.editing.view, 'focus' );

				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );

				tablePropertiesView.fire( 'submit' );

				expect( spy ).toHaveBeenCalledTimes( 1 );
			} );
		} );

		describe( 'Updating the #view', () => {
			beforeEach( () => {
				editor.model.change( writer => {
					writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
				} );

				tablePropertiesButton.fire( 'execute' );
				tablePropertiesView = tablePropertiesUI.view;

				// A sanity check of the setup. The balloon must show the view before each test below.
				// eslint-disable-next-line vitest/no-standalone-expect
				expect( contextualBalloon.visibleView ).toEqual( tablePropertiesView );
			} );

			it( 'should reposition the baloon if table is selected', () => {
				const spy = vi.spyOn( contextualBalloon, 'updatePosition' );

				editor.ui.fire( 'update' );

				expect( spy ).toHaveBeenCalledTimes( 1 );
			} );

			it( 'should not reposition the baloon if view is not visible', () => {
				const spy = vi.spyOn( contextualBalloon, 'updatePosition' );

				tablePropertiesUI.view = false;
				editor.ui.fire( 'update' );

				expect( spy ).not.toHaveBeenCalled();
			} );

			it( 'should hide the view and not reposition the balloon if table is no longer selected', () => {
				const positionSpy = vi.spyOn( contextualBalloon, 'updatePosition' );
				const hideSpy = vi.spyOn( tablePropertiesUI, '_hideView' );

				tablePropertiesView.fire( 'submit' );
				tablePropertiesView = tablePropertiesUI.view;

				expect( contextualBalloon.visibleView ).toBeNull();

				expect( hideSpy ).toHaveBeenCalledTimes( 1 );
				expect( positionSpy ).not.toHaveBeenCalled();
			} );
		} );

		describe( 'default table properties', () => {
			let editor, editorElement, contextualBalloon,
				tablePropertiesUI, tablePropertiesView, tablePropertiesButton;

			beforeEach( () => {
				editorElement = document.createElement( 'div' );
				document.body.appendChild( editorElement );

				return ClassicTestEditor
					.create( editorElement, {
						plugins: [ Table, TablePropertiesEditing, TablePropertiesUI, Paragraph, Undo, ClipboardPipeline ],
						initialData: '<table><tr><td>foo</td></tr></table><p>bar</p>',
						table: {
							tableProperties: {
								defaultProperties: {
									alignment: 'left',
									borderStyle: 'dashed',
									borderColor: '#ff0',
									borderWidth: '2px',
									backgroundColor: '#00f',
									width: '250px',
									height: '150px'
								}
							}
						}
					} )
					.then( newEditor => {
						editor = newEditor;

						tablePropertiesUI = editor.plugins.get( TablePropertiesUI );
						tablePropertiesButton = editor.ui.componentFactory.create( 'tableProperties' );
						contextualBalloon = editor.plugins.get( ContextualBalloon );
						tablePropertiesView = tablePropertiesUI.view;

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
					tablePropertiesUI._showView();
					tablePropertiesUI._hideView();

					tablePropertiesView = tablePropertiesUI.view;
				} );

				describe( '#view', () => {
					it( 'should get the default table properties configurations', () => {
						expect( tablePropertiesView.options.defaultTableProperties ).toEqual( {
							alignment: 'left',
							borderStyle: 'dashed',
							borderColor: '#ff0',
							borderWidth: '2px',
							backgroundColor: '#00f',
							width: '250px',
							height: '150px'
						} );
					} );
				} );
			} );

			describe( 'Showing the #view', () => {
				beforeEach( () => {
					editor.model.change( writer => {
						writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
					} );

					// Trigger lazy init.
					tablePropertiesUI._showView();
					tablePropertiesUI._hideView();

					tablePropertiesView = tablePropertiesUI.view;
				} );

				describe( 'initial data', () => {
					it( 'should use default values when command has no value', () => {
						editor.commands.get( 'tableBorderStyle' ).value = null;
						editor.commands.get( 'tableBorderColor' ).value = null;
						editor.commands.get( 'tableBorderWidth' ).value = null;
						editor.commands.get( 'tableBackgroundColor' ).value = null;
						editor.commands.get( 'tableWidth' ).value = null;
						editor.commands.get( 'tableHeight' ).value = null;
						editor.commands.get( 'tableAlignment' ).value = null;

						tablePropertiesButton.fire( 'execute' );

						expect( tablePropertiesView ).to.include( {
							borderStyle: 'dashed',
							borderColor: '#ff0',
							borderWidth: '2px',
							backgroundColor: '#00f',
							width: '250px',
							height: '150px',
							alignment: 'left'
						} );
					} );

					it( 'should not set `borderColor` and `borderWidth` attributes if borderStyle="none"', () => {
						editor.commands.get( 'tableBorderStyle' ).value = 'none';

						tablePropertiesButton.fire( 'execute' );

						expect( tablePropertiesView ).to.include( {
							borderStyle: 'none',
							borderColor: '',
							borderWidth: '',
							backgroundColor: '#00f',
							width: '250px',
							height: '150px',
							alignment: 'left'
						} );
					} );
				} );
			} );

			describe( 'Showing the #view (layout table)', () => {
				let editor, editorElement, tablePropertiesUI, tablePropertiesView, tablePropertiesButton;

				beforeEach( async () => {
					editorElement = document.createElement( 'div' );
					document.body.appendChild( editorElement );

					editor = await ClassicTestEditor.create( editorElement, {
						plugins: [ Table, TablePropertiesEditing, TablePropertiesUI, Paragraph, Undo, ClipboardPipeline, TableLayout ],
						initialData: '<table><tr><td>foo</td></tr></table><p>bar</p>',
						table: {
							tableProperties: {
								defaultProperties: {
									alignment: 'left',
									borderStyle: 'dashed',
									borderColor: '#ff0',
									borderWidth: '2px',
									backgroundColor: '#00f',
									width: '250px',
									height: '150px'
								}
							}
						}
					} );

					tablePropertiesUI = editor.plugins.get( TablePropertiesUI );
					tablePropertiesButton = editor.ui.componentFactory.create( 'tableProperties' );

					editor.model.change( writer => {
						writer.setSelection( editor.model.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 ), 0 );
					} );

					// Trigger lazy init.
					tablePropertiesUI._showView();
					tablePropertiesUI._hideView();

					tablePropertiesView = tablePropertiesUI.view;
				} );

				afterEach( async () => {
					editorElement.remove();

					return editor.destroy();
				} );

				it( 'should use hardcoded defaults for layout table instead of configuration', () => {
					editor.commands.get( 'tableBorderStyle' ).value = null;
					editor.commands.get( 'tableBorderColor' ).value = null;
					editor.commands.get( 'tableBorderWidth' ).value = null;
					editor.commands.get( 'tableBackgroundColor' ).value = null;
					editor.commands.get( 'tableWidth' ).value = null;
					editor.commands.get( 'tableHeight' ).value = null;
					editor.commands.get( 'tableAlignment' ).value = null;

					tablePropertiesButton.fire( 'execute' );

					expect( tablePropertiesView ).to.include( {
						borderStyle: 'none',
						borderColor: '',
						borderWidth: '',
						backgroundColor: '',
						width: '',
						height: '',
						alignment: ''
					} );
				} );
			} );
		} );
	} );

	describe( 'table properties without color picker', () => {
		let editor, editorElement, contextualBalloon, tablePropertiesUI;

		beforeEach( () => {
			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			return ClassicTestEditor
				.create( editorElement, {
					plugins: [ Table, TablePropertiesEditing, TablePropertiesUI, Paragraph, Undo, ClipboardPipeline ],
					initialData: '<table><tr><td>foo</td></tr></table><p>bar</p>',
					table: {
						tableProperties: {
							colorPicker: false
						}
					}
				} )
				.then( newEditor => {
					editor = newEditor;

					contextualBalloon = editor.plugins.get( ContextualBalloon );
					tablePropertiesUI = editor.plugins.get( TablePropertiesUI );

					// There is no point to execute BalloonPanelView attachTo and pin methods so lets override it.
					vi.spyOn( contextualBalloon.view, 'attachTo' ).mockReturnValue( {} );
					vi.spyOn( contextualBalloon.view, 'pin' ).mockReturnValue( {} );
				} );
		} );

		afterEach( () => {
			editorElement.remove();

			return editor.destroy();
		} );

		it( 'should define table.tableProperties.colorPicker', () => {
			expect( editor.config.get( 'table.tableProperties.colorPicker' ) ).toBe( false );
		} );

		it( 'should render dropdown without color picker', () => {
			tablePropertiesUI._showView();

			const dropdownView = tablePropertiesUI.view.borderColorInput.fieldView.dropdownView;

			dropdownView.isOpen = true;

			const colorPicker = dropdownView.panelView.children.get( 0 ).colorPickerFragmentView.element;

			expect( colorPicker ).toBeNull();
		} );
	} );
} );
