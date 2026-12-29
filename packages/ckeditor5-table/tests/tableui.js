/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { MultiRootEditor } from '@ckeditor/ckeditor5-editor-multi-root';
import { _clearTranslations, add as addTranslations } from '@ckeditor/ckeditor5-utils';

import { TableEditing } from '../src/tableediting.js';
import { TableLayoutEditing } from '../src/tablelayout/tablelayoutediting.js';
import { TableSelection } from '../src/tableselection.js';
import { TableUI } from '../src/tableui.js';
import { InsertTableView } from '../src/ui/inserttableview.js';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { SwitchButtonView, DropdownView, ListSeparatorView, SplitButtonView } from '@ckeditor/ckeditor5-ui';
import { IconTable } from '@ckeditor/ckeditor5-icons';

describe( 'TableUI', () => {
	let editor, element;

	beforeAll( () => {
		addTranslations( 'en', {} );
		addTranslations( 'pl', {} );
	} );

	describe( 'highlight of the cell with the caret', () => {
		let cellEditor, cellElement, button, outsideInput;

		beforeEach( async () => {
			cellElement = document.createElement( 'div' );
			button = document.createElement( 'button' );
			outsideInput = document.createElement( 'input' );
			document.body.append( cellElement, button, outsideInput );

			cellEditor = await ClassicEditor.create( cellElement, {
				plugins: [ TableEditing, TableLayoutEditing, TableSelection, TableUI, Paragraph ],
				initialData: '<table class="content-table"><tbody><tr><td>00</td><td>01</td></tr></tbody></table><p>foo</p>'
			} );

			cellEditor.ui.focusTracker.add( button );
			setCaret( [ 0, 0, 0, 0 ] );
			await focusEditingArea();
		} );

		afterEach( async () => {
			await cellEditor.destroy();
			cellElement.remove();
			button.remove();
			outsideInput.remove();
		} );

		it( 'should not be added while the editing area is focused', () => {
			expect( getActiveCells() ).toEqual( [] );
		} );

		it( 'should be added as soon as the focus moves to the editor UI', () => {
			button.focus();

			expect( getActiveCells() ).toEqual( [ '00' ] );
		} );

		it( 'should be removed when the focus returns to the editing area', async () => {
			button.focus();
			expect( getActiveCells() ).toEqual( [ '00' ] );

			await focusEditingArea();
			expect( getActiveCells() ).toEqual( [] );
		} );

		it( 'should be removed when the editor loses the focus', async () => {
			button.focus();
			expect( getActiveCells() ).toEqual( [ '00' ] );

			outsideInput.focus();
			await vi.waitFor( () => expect( getActiveCells() ).toEqual( [] ) );
		} );

		it( 'should follow the caret', () => {
			button.focus();
			setCaret( [ 0, 0, 1, 0 ] );

			expect( getActiveCells() ).toEqual( [ '01' ] );

			setCaret( [ 1 ] );

			expect( getActiveCells() ).toEqual( [] );
			expect( cellEditor.editing.view.getDomRoot().classList.contains( 'ck-table-cell_active' ) ).toBe( false );
		} );

		it( 'should not be added to a selected cell', () => {
			button.focus();
			expect( getActiveCells() ).toEqual( [ '00' ] );

			const cell = cellEditor.model.document.getRoot().getNodeByPath( [ 0, 0, 0 ] );

			cellEditor.plugins.get( TableSelection ).setCellSelection( cell, cell );

			expect( getActiveCells() ).toEqual( [] );
		} );

		it( 'should not be added in the read-only mode', () => {
			button.focus();
			expect( getActiveCells() ).toEqual( [ '00' ] );

			cellEditor.enableReadOnlyMode( 'test' );
			expect( getActiveCells() ).toEqual( [] );

			cellEditor.disableReadOnlyMode( 'test' );
			expect( getActiveCells() ).toEqual( [ '00' ] );
		} );

		it( 'should stay when the cell element is replaced', () => {
			button.focus();
			cellEditor.execute( 'setTableRowHeader' );

			expect( getActiveCells( 'th' ) ).toEqual( [ '00' ] );
		} );

		it( 'should be removed when the table is detached from the editing view', () => {
			button.focus();
			expect( getActiveCells() ).toEqual( [ '00' ] );

			const { view } = cellEditor.editing;
			const viewCell = view.document.selection.editableElement;

			view.change( writer => writer.remove( view.document.getRoot().getChild( 0 ) ) );

			expect( viewCell.hasClass( 'ck-table-cell_active' ) ).toBe( false );
		} );

		it( 'should not be added to the editor data', () => {
			button.focus();
			expect( getActiveCells() ).toEqual( [ '00' ] );

			expect( cellEditor.getData() ).not.toContain( 'ck-table-cell_active' );
		} );

		it.each( [
			{ name: 'content table', html: '<table class="content-table"><tbody><tr><td>00</td></tr></tbody></table>', hasShadow: true },
			{ name: 'layout table', html: '<table class="layout-table"><tbody><tr><td>00</td></tr></tbody></table>', hasShadow: false }
		] )( 'should look the same as the focus in a $name', async ( { html, hasShadow } ) => {
			button.focus();
			cellEditor.setData( html );
			setCaret( [ 0, 0, 0, 0 ] );
			await focusEditingArea();

			const focusedLook = getCellLook();

			button.focus();

			expect( getActiveCells() ).toEqual( [ '00' ] );
			expect( getCellLook() ).toEqual( focusedLook );
			expect( focusedLook.outlineStyle ).toBe( 'solid' );
			expect( focusedLook.boxShadow !== 'none' ).toBe( hasShadow );
		} );

		it( 'should be only in the root that is marked as focused in a multi-root editor', async () => {
			const multiRootEditor = await MultiRootEditor.create( {
				roots: {
					main: { initialData: '<table><tbody><tr><td>00</td></tr></tbody></table>' },
					other: { initialData: '<p>foo</p>' }
				},
				plugins: [ TableEditing, TableUI, Paragraph ]
			} );

			const { model, editing, ui } = multiRootEditor;
			const editables = Object.values( ui.view.editables ).map( editable => editable.element );
			const cellParagraph = model.document.getRoot( 'main' ).getNodeByPath( [ 0, 0, 0, 0 ] );
			const hasActiveCell = () => editables.some( editable => editable.querySelector( '.ck-table-cell_active' ) );

			document.body.append( ...editables );
			ui.focusTracker.add( button );

			model.change( writer => writer.setSelection( cellParagraph, 0 ) );
			editing.view.focus();
			await vi.waitFor( () => expect( editing.view.document.isFocused ).toBe( true ) );

			button.focus();
			expect( hasActiveCell() ).toBe( true );

			outsideInput.focus();
			await vi.waitFor( () => expect( ui.focusTracker.isFocused ).toBe( false ) );
			expect( hasActiveCell() ).toBe( false );

			// No root is marked as focused when the focus moves to the UI from outside of the editor.
			button.focus();
			model.change( writer => writer.insertText( 'x', cellParagraph, 'end' ) );
			expect( ui.focusTracker.isFocused ).toBe( true );
			expect( hasActiveCell() ).toBe( false );

			await multiRootEditor.destroy();
			editables.forEach( editable => editable.remove() );
		} );

		async function focusEditingArea() {
			cellEditor.editing.view.focus();

			await vi.waitFor( () => expect( cellEditor.editing.view.document.isFocused ).toBe( true ) );
		}

		function setCaret( path ) {
			cellEditor.model.change( writer => {
				writer.setSelection( cellEditor.model.document.getRoot().getNodeByPath( path ), 0 );
			} );
		}

		function getActiveCells( name = '' ) {
			return Array.from( cellEditor.editing.view.getDomRoot().querySelectorAll( `${ name }.ck-table-cell_active` ) )
				.map( cell => cell.textContent );
		}

		function getCellLook() {
			const { backgroundColor, boxShadow, outlineColor, outlineStyle, outlineWidth } = getComputedStyle(
				cellEditor.editing.view.getDomRoot().querySelector( 'td' )
			);

			return { backgroundColor, boxShadow, outlineColor, outlineStyle, outlineWidth };
		}
	} );

	describe( 'tableRow dropdown (footers enabled)', () => {
		let dropdown, footerEditor, footerElement;

		beforeEach( () => {
			footerElement = document.createElement( 'div' );
			document.body.appendChild( footerElement );

			return ClassicTestEditor
				.create( footerElement, {
					plugins: [ TableEditing, TableUI, Paragraph ],
					table: {
						enableFooters: true
					}
				} )
				.then( newEditor => {
					footerEditor = newEditor;
					dropdown = footerEditor.ui.componentFactory.create( 'tableRow' );

					dropdown.render();
					document.body.appendChild( dropdown.element );
				} );
		} );

		afterEach( () => {
			dropdown.element.remove();
			footerElement.remove();

			return footerEditor.destroy();
		} );

		it( 'should show footer row toggle', () => {
			dropdown.isOpen = true;

			const labels = dropdown.listView.items.map( item => item instanceof ListSeparatorView ? '|' : item.children.first.label );

			expect( labels ).toEqual( [
				'Header row',
				'Footer row',
				'|',
				'Insert row above',
				'Insert row below',
				'Delete row',
				'Select row'
			] );
		} );

		it( 'should bind footer toggle to footer command', () => {
			dropdown.isOpen = true;

			const items = dropdown.listView.items;
			const footerCommand = footerEditor.commands.get( 'setTableFooterRow' );

			footerCommand.isEnabled = true;
			expect( items.get( 1 ).children.first.isEnabled ).toBe( true );

			footerCommand.isEnabled = false;
			expect( items.get( 1 ).children.first.isEnabled ).toBe( false );
		} );
	} );

	afterAll( () => {
		_clearTranslations();
	} );

	beforeEach( () => {
		element = document.createElement( 'div' );
		document.body.appendChild( element );

		return ClassicTestEditor
			.create( element, {
				plugins: [ TableEditing, TableUI, Paragraph ]
			} )
			.then( newEditor => {
				editor = newEditor;
			} );
	} );

	afterEach( () => {
		element.remove();

		return editor.destroy();
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( TableUI.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( TableUI.isPremiumPlugin ).toBe( false );
	} );

	describe( 'insertTable dropdown', () => {
		let insertTable;

		beforeEach( () => {
			insertTable = editor.ui.componentFactory.create( 'insertTable' );
			insertTable.render();

			document.body.appendChild( insertTable.element );

			// Dropdown is lazy loaded, so make sure its open (https://github.com/ckeditor/ckeditor5/issues/6193).
			insertTable.isOpen = true;
		} );

		afterEach( () => {
			insertTable.element.remove();
		} );

		it( 'should register insertTable button', () => {
			expect( insertTable ).toBeInstanceOf( DropdownView );
			expect( insertTable.buttonView.label ).toEqual( 'Insert table' );
			expect( insertTable.buttonView.icon ).toEqual( IconTable );
		} );

		it( 'should bind to insertTable command', () => {
			const command = editor.commands.get( 'insertTable' );

			command.isEnabled = true;
			expect( insertTable.buttonView.isOn ).toBe( true );
			expect( insertTable.buttonView.isEnabled ).toBe( true );

			command.isEnabled = false;
			expect( insertTable.buttonView.isEnabled ).toBe( false );
		} );

		it( 'should execute insertTable command on button execute event', () => {
			const executeSpy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

			const tableSizeView = insertTable.panelView.children.first;

			tableSizeView.rows = 2;
			tableSizeView.columns = 7;

			insertTable.fire( 'execute' );

			expect( executeSpy ).toHaveBeenCalledTimes( 1 );
			expect( executeSpy ).toHaveBeenCalledWith( 'insertTable', { rows: 2, columns: 7 } );
		} );

		it( 'is not fully initialized until open', () => {
			const dropdown = editor.ui.componentFactory.create( 'insertTable' );

			for ( const childView of dropdown.panelView.children ) {
				expect( childView ).not.toBeInstanceOf( InsertTableView );
			}
		} );

		describe( 'on open', () => {
			let insertTable;

			beforeEach( () => {
				insertTable = editor.ui.componentFactory.create( 'insertTable' );

				insertTable.render();
				document.body.appendChild( insertTable.element );

				insertTable.isOpen = true; // Dropdown is lazy loaded (https://github.com/ckeditor/ckeditor5/issues/6193).
				insertTable.isOpen = false;
			} );

			afterEach( () => {
				insertTable.element.remove();
				insertTable.destroy();
			} );

			it( 'should focus the first tile in the grid', () => {
				const spy = vi.spyOn( insertTable.panelView.children.first.items.first, 'focus' );

				insertTable.buttonView.fire( 'open' );

				expect( spy ).toHaveBeenCalledTimes( 1 );
			} );
		} );
	} );

	describe( 'menuBar:insertTable menu bar menu', () => {
		let menuView;

		beforeEach( () => {
			menuView = editor.ui.componentFactory.create( 'menuBar:insertTable' );
			menuView.render();

			document.body.appendChild( menuView.element );

			menuView.isOpen = true;
		} );

		afterEach( () => {
			menuView.element.remove();
		} );

		it( 'should set properties on a button', () => {
			expect( menuView.buttonView.label ).toEqual( 'Table' );
			expect( menuView.buttonView.icon ).toEqual( IconTable );
		} );

		it( 'should bind #isEnabled to the InsertTableCommand', () => {
			const command = editor.commands.get( 'insertTable' );

			expect( menuView.isEnabled ).toBe( true );

			command.forceDisabled( 'foo' );
			expect( menuView.isEnabled ).toBe( false );

			command.clearForceDisabled( 'foo' );
			expect( menuView.isEnabled ).toBe( true );
		} );

		it( 'should render InsertTableView', () => {
			expect( menuView.panelView.children.first ).toBeInstanceOf( InsertTableView );
		} );

		it( 'should delegate #execute from InsertTableView to the MenuBarMenuView', () => {
			const spy = vi.fn();

			menuView.on( 'execute', spy );

			menuView.panelView.children.first.fire( 'execute' );

			expect( spy ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'should execute the insertTable command upon the #execute event and focus editing', () => {
			const command = editor.commands.get( 'insertTable' );
			const commandSpy = vi.spyOn( command, 'execute' );
			const focusSpy = vi.spyOn( editor.editing.view, 'focus' );
			const insertView = menuView.panelView.children.first;

			insertView.rows = 3;
			insertView.columns = 5;

			insertView.fire( 'execute' );

			expect( commandSpy ).toHaveBeenCalledTimes( 1 );
			expect( commandSpy ).toHaveBeenCalledWith( { rows: 3, columns: 5 } );
			expect( focusSpy ).toHaveBeenCalledTimes( 1 );
			expect( commandSpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( focusSpy.mock.invocationCallOrder[ 0 ] );
		} );

		it( 'should reset column and rows selection on reopen', () => {
			const insertView = menuView.panelView.children.first;

			insertView.rows = 3;
			insertView.columns = 5;

			menuView.isOpen = false;

			expect( insertView.rows ).toEqual( 1 );
			expect( insertView.columns ).toEqual( 1 );

			menuView.isOpen = true;

			expect( insertView.rows ).toEqual( 1 );
			expect( insertView.columns ).toEqual( 1 );
		} );
	} );

	describe( 'tableRow dropdown', () => {
		let dropdown;

		beforeEach( () => {
			dropdown = editor.ui.componentFactory.create( 'tableRow' );
			dropdown.render();
			document.body.appendChild( dropdown.element );
		} );

		afterEach( () => {
			dropdown.element.remove();
		} );

		it( 'have button with proper properties set', () => {
			expect( dropdown ).toBeInstanceOf( DropdownView );

			const button = dropdown.buttonView;

			expect( button.isOn ).toBe( false );
			expect( button.tooltip ).toBe( true );
			expect( button.label ).toEqual( 'Row' );
			expect( button.icon ).toMatch( /<svg / );
		} );

		it( 'should have proper items in panel', () => {
			dropdown.isOpen = true;

			const listView = dropdown.listView;

			const labels = listView.items.map( item => item instanceof ListSeparatorView ? '|' : item.children.first.label );

			expect( labels ).toEqual( [
				'Header row',
				'|',
				'Insert row above',
				'Insert row below',
				'Delete row',
				'Select row'
			] );
		} );

		it( 'should bind items in panel to proper commands', () => {
			dropdown.isOpen = true;

			const items = dropdown.listView.items;

			const setRowHeaderCommand = editor.commands.get( 'setTableRowHeader' );
			const insertRowBelowCommand = editor.commands.get( 'insertTableRowBelow' );
			const insertRowAboveCommand = editor.commands.get( 'insertTableRowAbove' );
			const removeRowCommand = editor.commands.get( 'removeTableRow' );
			const selectRowCommand = editor.commands.get( 'selectTableRow' );

			setRowHeaderCommand.isEnabled = true;
			insertRowBelowCommand.isEnabled = true;
			insertRowAboveCommand.isEnabled = true;
			removeRowCommand.isEnabled = true;
			selectRowCommand.isEnabled = true;

			expect( items.first.children.first.isEnabled ).toBe( true );
			expect( items.get( 2 ).children.first.isEnabled ).toBe( true );
			expect( items.get( 3 ).children.first.isEnabled ).toBe( true );
			expect( items.get( 4 ).children.first.isEnabled ).toBe( true );
			expect( items.get( 5 ).children.first.isEnabled ).toBe( true );
			expect( dropdown.buttonView.isEnabled ).toBe( true );

			setRowHeaderCommand.isEnabled = false;

			expect( items.first.children.first.isEnabled ).toBe( false );
			expect( dropdown.buttonView.isEnabled ).toBe( true );

			insertRowAboveCommand.isEnabled = false;

			expect( items.get( 2 ).children.first.isEnabled ).toBe( false );
			expect( dropdown.buttonView.isEnabled ).toBe( true );

			insertRowBelowCommand.isEnabled = false;
			expect( items.get( 3 ).children.first.isEnabled ).toBe( false );
			expect( dropdown.buttonView.isEnabled ).toBe( true );

			removeRowCommand.isEnabled = false;

			expect( items.get( 4 ).children.first.isEnabled ).toBe( false );
			expect( dropdown.buttonView.isEnabled ).toBe( true );

			selectRowCommand.isEnabled = false;

			expect( items.get( 5 ).children.first.isEnabled ).toBe( false );
			expect( dropdown.buttonView.isEnabled ).toBe( false );
		} );

		it( 'should focus view after command execution', () => {
			dropdown.isOpen = true;

			const focusSpy = vi.spyOn( editor.editing.view, 'focus' );

			dropdown.listView.items.get( 3 ).children.last.fire( 'execute' );

			expect( focusSpy ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'should not focus view after using a switchbutton', () => {
			dropdown.isOpen = true;

			const focusSpy = vi.spyOn( editor.editing.view, 'focus' );

			dropdown.listView.items.first.children.last.fire( 'execute' );

			expect( focusSpy ).not.toHaveBeenCalled();
		} );

		it( 'executes command when it\'s executed', () => {
			dropdown.isOpen = true;

			const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

			dropdown.listView.items.first.children.first.fire( 'execute' );

			expect( spy ).toHaveBeenCalledTimes( 1 );
			expect( spy.mock.calls[ 0 ][ 0 ] ).toEqual( 'setTableRowHeader' );
		} );

		it( 'should use a toggle switch for the setTableRowHeader item', () => {
			dropdown.isOpen = true;

			const items = dropdown.listView.items;

			expect( items.first.children.first ).toBeInstanceOf( SwitchButtonView );
		} );

		it( 'should bind set header row command value to dropdown item', () => {
			dropdown.isOpen = true;

			const items = dropdown.listView.items;

			const setRowHeaderCommand = editor.commands.get( 'setTableRowHeader' );

			setRowHeaderCommand.value = false;
			expect( items.first.children.first.isOn ).toBe( false );

			setRowHeaderCommand.value = true;
			expect( items.first.children.first.isOn ).toBe( true );
		} );
	} );

	describe( 'tableColumn dropdown', () => {
		let dropdown;

		beforeEach( () => {
			dropdown = editor.ui.componentFactory.create( 'tableColumn' );
			dropdown.render();
			document.body.appendChild( dropdown.element );
		} );

		afterEach( () => {
			dropdown.element.remove();
		} );

		it( 'have button with proper properties set', () => {
			expect( dropdown ).toBeInstanceOf( DropdownView );

			const button = dropdown.buttonView;

			expect( button.isOn ).toBe( false );
			expect( button.tooltip ).toBe( true );
			expect( button.label ).toEqual( 'Column' );
			expect( button.icon ).toMatch( /<svg / );
		} );

		it( 'should have proper items in panel', () => {
			dropdown.isOpen = true;

			const listView = dropdown.listView;

			const labels = listView.items.map( item => item instanceof ListSeparatorView ? '|' : item.children.first.label );

			expect( labels ).toEqual(
				[ 'Header column', '|', 'Insert column left', 'Insert column right', 'Delete column', 'Select column' ]
			);
		} );

		it( 'should bind items in panel to proper commands (LTR content)', () => {
			dropdown.isOpen = true;

			const items = dropdown.listView.items;

			const setColumnHeaderCommand = editor.commands.get( 'setTableColumnHeader' );
			const insertColumnLeftCommand = editor.commands.get( 'insertTableColumnLeft' );
			const insertColumnRightCommand = editor.commands.get( 'insertTableColumnRight' );
			const removeColumnCommand = editor.commands.get( 'removeTableColumn' );
			const selectColumnCommand = editor.commands.get( 'selectTableColumn' );

			setColumnHeaderCommand.isEnabled = true;
			insertColumnLeftCommand.isEnabled = true;
			insertColumnRightCommand.isEnabled = true;
			removeColumnCommand.isEnabled = true;
			selectColumnCommand.isEnabled = true;

			expect( items.first.children.first.isEnabled ).toBe( true );
			expect( items.get( 2 ).children.first.isEnabled ).toBe( true );
			expect( items.get( 3 ).children.first.isEnabled ).toBe( true );
			expect( items.get( 4 ).children.first.isEnabled ).toBe( true );
			expect( items.get( 5 ).children.first.isEnabled ).toBe( true );
			expect( dropdown.buttonView.isEnabled ).toBe( true );

			setColumnHeaderCommand.isEnabled = false;

			expect( items.first.children.first.isEnabled ).toBe( false );
			expect( dropdown.buttonView.isEnabled ).toBe( true );

			insertColumnLeftCommand.isEnabled = false;

			expect( items.get( 2 ).children.first.isEnabled ).toBe( false );
			expect( dropdown.buttonView.isEnabled ).toBe( true );

			insertColumnRightCommand.isEnabled = false;
			expect( items.get( 3 ).children.first.isEnabled ).toBe( false );

			removeColumnCommand.isEnabled = false;
			expect( items.get( 4 ).children.first.isEnabled ).toBe( false );

			selectColumnCommand.isEnabled = false;
			expect( items.get( 5 ).children.first.isEnabled ).toBe( false );

			expect( dropdown.buttonView.isEnabled ).toBe( false );
		} );

		it( 'should bind items in panel to proper commands (RTL content)', () => {
			const element = document.createElement( 'div' );

			document.body.appendChild( element );

			return ClassicTestEditor
				.create( element, {
					language: {
						ui: 'en',
						content: 'ar'
					},
					plugins: [ TableEditing, TableUI ]
				} )
				.then( editor => {
					const dropdown = editor.ui.componentFactory.create( 'tableColumn' );

					dropdown.isOpen = true;

					const items = dropdown.listView.items;

					expect( items.get( 2 ).children.first.label ).toEqual( 'Insert column left' );
					expect( items.get( 2 ).children.first.commandName ).toEqual( 'insertTableColumnRight' );

					expect( items.get( 3 ).children.first.label ).toEqual( 'Insert column right' );
					expect( items.get( 3 ).children.first.commandName ).toEqual( 'insertTableColumnLeft' );

					element.remove();

					return editor.destroy();
				} );
		} );

		it( 'should focus view after command execution', () => {
			dropdown.isOpen = true;

			const focusSpy = vi.spyOn( editor.editing.view, 'focus' );

			dropdown.listView.items.get( 2 ).children.first.fire( 'execute' );

			expect( focusSpy ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'should not focus view after using a switchbutton', () => {
			dropdown.isOpen = true;

			const focusSpy = vi.spyOn( editor.editing.view, 'focus' );

			dropdown.listView.items.first.children.last.fire( 'execute' );

			expect( focusSpy ).not.toHaveBeenCalled();
		} );

		it( 'executes command when it\'s executed', () => {
			dropdown.isOpen = true;

			const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

			dropdown.listView.items.first.children.first.fire( 'execute' );

			expect( spy ).toHaveBeenCalledTimes( 1 );
			expect( spy.mock.calls[ 0 ][ 0 ] ).toEqual( 'setTableColumnHeader' );
		} );

		it( 'should use a toggle switch for the setTableColumnHeader item', () => {
			dropdown.isOpen = true;

			const items = dropdown.listView.items;

			expect( items.first.children.first ).toBeInstanceOf( SwitchButtonView );
		} );

		it( 'should bind set header column command value to dropdown item', () => {
			dropdown.isOpen = true;

			const items = dropdown.listView.items;

			const setColumnHeaderCommand = editor.commands.get( 'setTableColumnHeader' );

			setColumnHeaderCommand.value = false;
			expect( items.first.children.first.isOn ).toBe( false );

			setColumnHeaderCommand.value = true;
			expect( items.first.children.first.isOn ).toBe( true );
		} );
	} );

	describe( 'mergeTableCell split button', () => {
		let dropdown, command;

		beforeEach( () => {
			dropdown = editor.ui.componentFactory.create( 'mergeTableCells' );
			command = editor.commands.get( 'mergeTableCells' );

			dropdown.render();
			document.body.appendChild( dropdown.element );
		} );

		afterEach( () => {
			dropdown.element.remove();
		} );

		it( 'have button with proper properties set', () => {
			expect( dropdown ).toBeInstanceOf( DropdownView );

			const button = dropdown.buttonView;

			expect( button.isOn ).toBe( false );
			expect( button.tooltip ).toBe( true );
			expect( button.label ).toEqual( 'Merge cells' );
			expect( button.icon ).toMatch( /<svg / );
		} );

		it( 'should have a split button', () => {
			expect( dropdown.buttonView ).toBeInstanceOf( SplitButtonView );
		} );

		it( 'should be disabled if all of the merge commands are disabled, along with the main merge command', () => {
			[
				'mergeTableCells',
				'mergeTableCellUp',
				'mergeTableCellRight',
				'mergeTableCellDown',
				'mergeTableCellLeft',
				'splitTableCellVertically',
				'splitTableCellHorizontally'
			].forEach( command => {
				editor.commands.get( command ).isEnabled = false;
			} );

			expect( dropdown.isEnabled ).toBe( false );

			editor.commands.get( 'mergeTableCellLeft' ).isEnabled = true;

			expect( dropdown.isEnabled ).toBe( true );

			editor.commands.get( 'mergeTableCellLeft' ).isEnabled = false;
			command.isEnabled = true;

			expect( dropdown.isEnabled ).toBe( true );
		} );

		it( 'should execute the "mergeTableCells" command when the main part of the split button is clicked', () => {
			const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

			dropdown.buttonView.fire( 'execute' );

			expect( spy ).toHaveBeenCalledTimes( 1 );
			expect( spy ).toHaveBeenCalledWith( 'mergeTableCells' );
		} );

		it( 'should have proper items in panel', () => {
			dropdown.isOpen = true;

			const listView = dropdown.listView;

			const labels = listView.items.map( item => item instanceof ListSeparatorView ? '|' : item.children.first.label );

			expect( labels ).toEqual( [
				'Merge cell up',
				'Merge cell right',
				'Merge cell down',
				'Merge cell left',
				'|',
				'Split cell vertically',
				'Split cell horizontally'
			] );
		} );

		it( 'should bind items in panel to proper commands (LTR content)', () => {
			dropdown.isOpen = true;

			const items = dropdown.listView.items;

			const mergeCellUpCommand = editor.commands.get( 'mergeTableCellUp' );
			const mergeCellRightCommand = editor.commands.get( 'mergeTableCellRight' );
			const mergeCellDownCommand = editor.commands.get( 'mergeTableCellDown' );
			const mergeCellLeftCommand = editor.commands.get( 'mergeTableCellLeft' );
			const splitCellVerticallyCommand = editor.commands.get( 'splitTableCellVertically' );
			const splitCellHorizontallyCommand = editor.commands.get( 'splitTableCellHorizontally' );

			mergeCellUpCommand.isEnabled = true;
			mergeCellRightCommand.isEnabled = true;
			mergeCellDownCommand.isEnabled = true;
			mergeCellLeftCommand.isEnabled = true;
			splitCellVerticallyCommand.isEnabled = true;
			splitCellHorizontallyCommand.isEnabled = true;

			const mergeCellUpButton = items.first;
			const mergeCellRightButton = items.get( 1 );
			const mergeCellDownButton = items.get( 2 );
			const mergeCellLeftButton = items.get( 3 );
			// separator
			const splitVerticallyButton = items.get( 5 );
			const splitHorizontallyButton = items.get( 6 );

			expect( mergeCellUpButton.children.first.isEnabled ).toBe( true );
			expect( mergeCellRightButton.children.first.isEnabled ).toBe( true );
			expect( mergeCellDownButton.children.first.isEnabled ).toBe( true );
			expect( mergeCellLeftButton.children.first.isEnabled ).toBe( true );
			expect( splitVerticallyButton.children.first.isEnabled ).toBe( true );
			expect( splitHorizontallyButton.children.first.isEnabled ).toBe( true );

			mergeCellUpCommand.isEnabled = false;
			expect( mergeCellUpButton.children.first.isEnabled ).toBe( false );

			mergeCellRightCommand.isEnabled = false;
			expect( mergeCellRightButton.children.first.isEnabled ).toBe( false );

			mergeCellDownCommand.isEnabled = false;
			expect( mergeCellDownButton.children.first.isEnabled ).toBe( false );

			mergeCellLeftCommand.isEnabled = false;
			expect( mergeCellLeftButton.children.first.isEnabled ).toBe( false );

			splitCellVerticallyCommand.isEnabled = false;
			expect( splitVerticallyButton.children.first.isEnabled ).toBe( false );

			splitCellHorizontallyCommand.isEnabled = false;
			expect( splitHorizontallyButton.children.first.isEnabled ).toBe( false );
		} );

		it( 'should bind items in panel to proper commands (RTL content)', () => {
			const element = document.createElement( 'div' );

			document.body.appendChild( element );

			return ClassicTestEditor
				.create( element, {
					language: {
						ui: 'en',
						content: 'ar'
					},
					plugins: [ TableEditing, TableUI ]
				} )
				.then( editor => {
					const dropdown = editor.ui.componentFactory.create( 'mergeTableCells' );

					dropdown.isOpen = true;

					const items = dropdown.listView.items;

					expect( items.get( 1 ).children.first.label ).toEqual( 'Merge cell right' );
					expect( items.get( 1 ).children.first.commandName ).toEqual( 'mergeTableCellLeft' );

					expect( items.get( 3 ).children.first.label ).toEqual( 'Merge cell left' );
					expect( items.get( 3 ).children.first.commandName ).toEqual( 'mergeTableCellRight' );

					element.remove();

					return editor.destroy();
				} );
		} );

		it( 'should focus view after command execution', () => {
			dropdown.isOpen = true;

			const focusSpy = vi.spyOn( editor.editing.view, 'focus' );

			dropdown.listView.items.first.children.first.fire( 'execute' );

			expect( focusSpy ).toHaveBeenCalledTimes( 1 );
		} );

		it( 'executes command when it\'s executed', () => {
			dropdown.isOpen = true;

			const spy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );

			dropdown.listView.items.first.children.first.fire( 'execute' );

			expect( spy ).toHaveBeenCalledTimes( 1 );
			expect( spy.mock.calls[ 0 ][ 0 ] ).toEqual( 'mergeTableCellUp' );
		} );
	} );
} );
