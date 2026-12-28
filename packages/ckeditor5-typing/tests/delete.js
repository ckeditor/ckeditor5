/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { Delete } from '../src/delete.js';
import { Typing } from '../src/typing.js';
import { Widget, toWidget, toWidgetEditable } from '@ckeditor/ckeditor5-widget';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { UndoEditing } from '@ckeditor/ckeditor5-undo';
import { TodoList, List } from '@ckeditor/ckeditor5-list';
import { Heading } from '@ckeditor/ckeditor5-heading';
import { ViewDocumentDomEventData, _setModelData, _getModelData, Batch } from '@ckeditor/ckeditor5-engine';
import { EventInfo, env, getCode } from '@ckeditor/ckeditor5-utils';
import { fireBeforeInputDomEvent } from './_utils/utils.js';

describe( 'Delete feature', () => {
	let element, editor, model, viewDocument;

	beforeEach( () => {
		element = document.createElement( 'div' );
		document.body.appendChild( element );

		return ClassicTestEditor
			.create( element, { plugins: [ Paragraph, Widget, Delete, Typing, TodoList, List, Heading ] } )
			.then( newEditor => {
				editor = newEditor;
				model = editor.model;
				viewDocument = editor.editing.view.document;

				model.schema.register( 'widget', {
					inheritAllFrom: '$blockObject'
				} );

				model.schema.register( 'nested', {
					allowIn: 'widget',
					isLimit: true
				} );

				model.schema.register( 'nested-description', {
					isLimit: true,
					allowIn: 'widget',
					allowContentOf: '$root'
				} );

				model.schema.extend( '$text', {
					allowIn: [ 'nested' ],
					allowAttributes: [ 'attr', 'bttr' ]
				} );

				model.schema.extend( 'paragraph', {
					allowIn: 'nested'
				} );

				editor.conversion.for( 'downcast' )
					.elementToElement( {
						model: 'widget',
						view: ( modelItem, { writer } ) => {
							const div = writer.createContainerElement( 'div' );

							return toWidget( div, writer, { label: 'element label' } );
						}
					} )
					.elementToElement( {
						model: 'nested',
						view: ( modelItem, { writer } ) =>
							toWidgetEditable( writer.createEditableElement( 'figcaption', { contenteditable: true } ), writer )
					} );

				editor.conversion.for( 'editingDowncast' ).elementToElement( {
					model: 'nested-description',
					view: ( modelElement, { writer: viewWriter } ) => {
						const div = viewWriter.createEditableElement( 'div' );

						return toWidgetEditable( div, viewWriter );
					}
				} );
			} );
	} );

	afterEach( () => {
		element.remove();
		return editor.destroy();
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( Delete.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( Delete.isPremiumPlugin ).toBe( false );
	} );

	it( 'creates two commands', () => {
		expect( editor.commands.get( 'delete' ) ).to.have.property( 'direction', 'backward' );
		expect( editor.commands.get( 'deleteForward' ) ).to.have.property( 'direction', 'forward' );
	} );

	it( 'should register forwardDelete command as an alias for deleteForward command', () => {
		expect( editor.commands.get( 'forwardDelete' ) ).toEqual( editor.commands.get( 'deleteForward' ) );
	} );

	it( 'listens to the editing view document delete event', () => {
		const spy = editor.execute = vi.fn();
		const viewDocument = editor.editing.view.document;
		const domEvt = getDomEvent();

		viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, domEvt, {
			direction: 'forward',
			unit: 'character',
			sequence: 1
		} ) );

		expect( spy ).toHaveBeenCalledOnce();
		expect( spy ).toHaveBeenCalledWith( 'deleteForward', expect.objectContaining( { unit: 'character', sequence: 1 } ) );

		viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
			direction: 'backward',
			unit: 'character',
			sequence: 5
		} ) );

		expect( spy ).toHaveBeenCalledTimes( 2 );
		expect( spy ).toHaveBeenCalledWith( 'delete', expect.objectContaining( { unit: 'character', sequence: 5 } ) );
	} );

	// See https://github.com/ckeditor/ckeditor5/issues/17383.
	it( 'handles the backspace key in a nested editable', () => {
		_setModelData( model, '<widget><nested>fo[]</nested></widget>' );

		expect( clickBackspace( editor ).preventedKeyDown ).toBe( false );

		expect( _getModelData( model ) ).toEqual( '<widget><nested>f[]</nested></widget>' );

		expect( clickBackspace( editor ).preventedKeyDown ).toBe( false );

		expect( _getModelData( model ) ).toEqual( '<widget><nested>[]</nested></widget>' );
	} );

	it( 'passes options.selection parameter to delete command if selection to remove was specified and unit is "selection"', () => {
		editor.setData( '<p>Foobar</p>' );

		const spy = editor.execute = vi.fn();
		const view = editor.editing.view;
		const viewDocument = view.document;
		const domEvt = getDomEvent();

		const viewSelection = view.createSelection( view.createRangeIn( viewDocument.getRoot() ) );

		viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, domEvt, {
			direction: 'backward',
			unit: 'selection',
			sequence: 1,
			selectionToRemove: viewSelection
		} ) );

		expect( spy ).toHaveBeenCalledOnce();

		const commandName = spy.mock.calls[ 0 ][ 0 ];
		const options = spy.mock.calls[ 0 ][ 1 ];
		const expectedSelection = editor.model.createSelection(
			editor.model.createRangeIn( editor.model.document.getRoot().getChild( 0 ) )
		);

		expect( commandName ).toEqual( 'delete' );
		expect( options.selection.isEqual( expectedSelection ) ).toBe( true );
	} );

	it( 'should fix options.selection parameter of delete command when it ends in block object (deleteContentBackward)', () => {
		_setModelData( model,
			'<paragraph>foo</paragraph>' +
			'<widget></widget>' +
			'<paragraph>bar</paragraph>'
		);

		const spy = vi.spyOn( editor, 'execute' );
		const view = editor.editing.view;
		const viewDocument = view.document;
		const domEvt = getDomEvent();

		const viewSelection = view.createSelection( view.createRange(
			view.createPositionAt( viewDocument.getRoot().getChild( 1 ), 0 ),
			view.createPositionAt( viewDocument.getRoot().getChild( 2 ).getChild( 0 ), 0 )
		) );

		viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, domEvt, {
			direction: 'backward',
			unit: 'selection',
			sequence: 1,
			selectionToRemove: viewSelection
		} ) );

		expect( spy ).toHaveBeenCalledOnce();

		const commandName = spy.mock.calls[ 0 ][ 0 ];
		const options = spy.mock.calls[ 0 ][ 1 ];
		const expectedSelection = editor.model.createSelection(
			editor.model.createRange(
				editor.model.createPositionAt( editor.model.document.getRoot(), 1 ),
				editor.model.createPositionAt( editor.model.document.getRoot().getChild( 2 ), 0 )
			)
		);

		expect( commandName ).toEqual( 'delete' );
		expect( options.selection.isEqual( expectedSelection ) ).toBe( true );
	} );

	it( 'should fix options.selection parameter of delete command when it ends in block object (deleteContentForward)', () => {
		_setModelData( model,
			'<paragraph>foo</paragraph>' +
			'<widget></widget>' +
			'<paragraph>bar</paragraph>'
		);

		const spy = vi.spyOn( editor, 'execute' );
		const view = editor.editing.view;
		const viewDocument = view.document;
		const domEvt = getDomEvent();

		const viewSelection = view.createSelection( view.createRange(
			view.createPositionAt( viewDocument.getRoot().getChild( 0 ).getChild( 0 ), 3 ),
			view.createPositionAt( viewDocument.getRoot().getChild( 1 ), 0 )
		) );

		viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, domEvt, {
			direction: 'forward',
			unit: 'selection',
			sequence: 1,
			selectionToRemove: viewSelection
		} ) );

		expect( spy ).toHaveBeenCalledOnce();

		const commandName = spy.mock.calls[ 0 ][ 0 ];
		const options = spy.mock.calls[ 0 ][ 1 ];
		const expectedSelection = editor.model.createSelection(
			editor.model.createRange(
				editor.model.createPositionAt( editor.model.document.getRoot().getChild( 0 ), 3 ),
				editor.model.createPositionAt( editor.model.document.getRoot(), 2 )
			)
		);

		expect( commandName ).toEqual( 'deleteForward' );
		expect( options.selection.isEqual( expectedSelection ) ).toBe( true );
	} );

	it( 'scrolls the editing document to the selection after executing the command', () => {
		const scrollSpy = vi.spyOn( editor.editing.view, 'scrollToTheSelection' ).mockImplementation( () => {} );
		const executeSpy = editor.execute = vi.fn();

		viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
			direction: 'backward',
			unit: 'character'
		} ) );

		expect( scrollSpy ).toHaveBeenCalledOnce();
		expect( executeSpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( scrollSpy.mock.invocationCallOrder[ 0 ] );
	} );

	it( 'should preventDefault() the original beforeinput event if not while composing', () => {
		const spy = vi.fn();

		viewDocument.fire( 'delete', {
			preventDefault: spy,
			direction: 'backward',
			unit: 'character'
		} );

		expect( spy ).toHaveBeenCalledOnce();
	} );

	it( 'should not preventDefault() the original beforeinput event if while composing', () => {
		const spy = vi.fn();

		viewDocument.isComposing = true;

		viewDocument.fire( 'delete', {
			preventDefault: spy,
			direction: 'backward',
			unit: 'character'
		} );

		expect( spy ).not.toHaveBeenCalled();
	} );

	// See:
	// https://github.com/ckeditor/ckeditor5/issues/17383
	// https://github.com/ckeditor/ckeditor5/issues/18356
	describe( 'prevent backspace at the beginning of editables', () => {
		it( 'handles the backspace key in an empty nested editable', () => {
			_setModelData( model, '<widget><nested>[]</nested></widget>' );

			expect( clickBackspace( editor ).preventedKeyDown ).toBe( true );

			expect( _getModelData( model ) ).toEqual( '<widget><nested><paragraph>[]</paragraph></nested></widget>' );
		} );

		it( 'fires the delete event with the view document as the event source', () => {
			const sources = [];

			viewDocument.on( 'delete', evt => {
				sources.push( evt.source );
			}, { priority: 'highest' } );

			_setModelData( model, '<widget><nested>[]</nested></widget>' );

			clickBackspace( editor );

			expect( sources ).toHaveLength( 1 );
			expect( sources[ 0 ] ).toBe( viewDocument );
		} );

		it( 'handles the backspace key + meta key in a nested editable', () => {
			_setModelData( model, '<widget><nested>[]</nested></widget>' );

			expect( clickBackspace( editor, true ).preventedKeyDown ).toBe( true );

			expect( _getModelData( model ) ).toEqual( '<widget><nested><paragraph>[]</paragraph></nested></widget>' );
		} );

		it( 'handles backspace on list items (root editable)', () => {
			_setModelData( model, '<paragraph listIndent="0" listItemId="e5f06169" listType="todo">[]</paragraph>' );

			expect( clickBackspace( editor ).preventedKeyDown ).toBe( true );

			expect( _getModelData( model ) ).toEqual( '<paragraph>[]</paragraph>' );
		} );

		it( 'handles backspace on list items (nested root-like editable)', () => {
			_setModelData(
				model,
				'<widget>' +
					'<nested-description>' +
						'<paragraph listIndent="0" listItemId="e5f06162" listType="todo">[]</paragraph>' +
					'</nested-description>' +
				'</widget>'
			);

			expect( clickBackspace( editor ).preventedKeyDown ).toBe( true );

			expect( _getModelData( model ) ).toEqual( '<widget>' +
					'<nested-description>' +
						'<paragraph>[]</paragraph>' +
					'</nested-description>' +
				'</widget>' );
		} );

		it( 'handles backspace on empty headings (root editable)', () => {
			_setModelData( model, '<heading1>[]</heading1>' );

			expect( clickBackspace( editor ).preventedKeyDown ).toBe( true );

			expect( _getModelData( model ) ).toEqual( '<paragraph>[]</paragraph>' );
		} );

		it( 'handles backspace on empty headings (nested root-like editable)', () => {
			_setModelData(
				model,
				'<widget>' +
					'<nested-description>' +
						'<heading1>[]</heading1>' +
					'</nested-description>' +
				'</widget>'
			);

			expect( clickBackspace( editor ).preventedKeyDown ).toBe( true );

			expect( _getModelData( model ) ).toEqual( '<widget>' +
					'<nested-description>' +
						'<paragraph>[]</paragraph>' +
					'</nested-description>' +
				'</widget>' );
		} );

		it( 'should handle case where there is no valid selection range available', () => {
			model.schema.register( 'emptyLimitContainer', {
				allowIn: '$root',
				isLimit: true
			} );

			editor.conversion.for( 'downcast' ).elementToElement( {
				model: 'emptyLimitContainer',
				view: ( modelItem, { writer } ) => writer.createContainerElement( 'div' )
			} );

			_setModelData( model, '<emptyLimitContainer>[]</emptyLimitContainer>' );

			expect( clickBackspace( editor ).preventedKeyDown ).toBe( true );

			expect( _getModelData( model ) ).toEqual( '<emptyLimitContainer>[]</emptyLimitContainer>' );
		} );
	} );
} );

describe( 'Delete using the beforeinput event', () => {
	let element, editor, view, viewDocument, executeSpy;

	beforeEach( async () => {
		element = document.createElement( 'div' );
		document.body.appendChild( element );

		editor = await ClassicTestEditor.create( element, {
			plugins: [ Delete, Paragraph ],
			initialData: '<p>foo</p>'
		} );

		view = editor.editing.view;
		viewDocument = editor.editing.view.document;

		executeSpy = vi.spyOn( editor, 'execute' );
	} );

	afterEach( async () => {
		element.remove();

		await editor.destroy();
	} );

	it( 'should scroll the editing view after delete', () => {
		const viewFooText = viewDocument.getRoot().getChild( 0 ).getChild( 0 );
		const scrollSpy = vi.spyOn( view, 'scrollToTheSelection' );

		viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
			direction: 'backward',
			unit: 'word',
			sequence: 42,
			selectionToRemove: view.createSelection( viewFooText, 2 )
		} ) );

		expect( scrollSpy ).toHaveBeenCalledOnce();
		expect( executeSpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( scrollSpy.mock.invocationCallOrder[ 0 ] );
	} );

	describe( 'for "codePoint" and "character" delete units', () => {
		it( 'should always use the #unit despite #selectionToRemove available next to "codePoint" (non-Android)', () => {
			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'backward',
				unit: 'codePoint',
				sequence: 3,
				selectionToRemove: view.createSelection( viewDocument.getRoot(), 'in' )
			} ) );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( executeSpy.mock.calls[ 0 ][ 0 ] ).toEqual( 'delete' );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].sequence ).toEqual( 3 );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].unit ).toEqual( 'codePoint' );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].selection ).toBeUndefined();
		} );

		it( 'should use the #selectionToRemove for the "codePoint" unit on Android', () => {
			vi.spyOn( env, 'isAndroid', 'get' ).mockReturnValue( true );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'backward',
				unit: 'selection',
				sequence: 3,
				selectionToRemove: view.createSelection( viewDocument.getRoot(), 'in' )
			} ) );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( executeSpy ).toHaveBeenCalledWith( 'delete', expect.objectContaining( {
				sequence: 3,
				selection: expect.any( Object )
			} ) );
		} );

		it( 'should always use the #unit despite #selectionToRemove available next to "character" (non-Android)', () => {
			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'forward',
				unit: 'character',
				sequence: 5,
				selectionToRemove: view.createSelection( viewDocument.getRoot(), 'in' )
			} ) );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( executeSpy.mock.calls[ 0 ][ 0 ] ).toEqual( 'deleteForward' );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].sequence ).toEqual( 5 );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].unit ).toEqual( 'character' );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].selection ).toBeUndefined();
		} );

		it( 'should always use the #unit despite #selectionToRemove available next to "character" (Android)', () => {
			vi.spyOn( env, 'isAndroid', 'get' ).mockReturnValue( true );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'forward',
				unit: 'character',
				sequence: 5,
				selectionToRemove: view.createSelection( viewDocument.getRoot(), 'in' )
			} ) );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( executeSpy.mock.calls[ 0 ][ 0 ] ).toEqual( 'deleteForward' );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].sequence ).toEqual( 5 );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].unit ).toEqual( 'character' );
			expect( executeSpy.mock.calls[ 0 ][ 1 ].selection ).toBeUndefined();
		} );
	} );

	describe( 'for other input types', () => {
		it.skip( 'should always use the #selectionToRemove passed from the DeleteObserver', () => {
			const modelParagraph = editor.model.document.getRoot().getChild( 0 );

			// <paragraph>fo[]o</paragraph>
			const expectedFirstCallDeleteRange = editor.model.createRange(
				editor.model.createPositionAt( modelParagraph, 2 ),
				editor.model.createPositionAt( modelParagraph, 2 )
			);

			// <paragraph>f[]o</paragraph>
			const expectedSecondCallDeleteRange = editor.model.createRange(
				editor.model.createPositionAt( modelParagraph, 1 ),
				editor.model.createPositionAt( modelParagraph, 1 )
			);

			// <paragraph>f[]</paragraph>
			const expectedThirdCallDeleteRange = editor.model.createRange(
				editor.model.createPositionAt( modelParagraph, 1 ),
				editor.model.createPositionAt( modelParagraph, 1 )
			);

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'backward',
				unit: 'word',
				sequence: 1,
				selectionToRemove: view.createSelection( viewDocument.getRoot().getChild( 0 ).getChild( 0 ), 2 )
			} ) );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'forward',
				unit: 'selection',
				sequence: 1,
				selectionToRemove: view.createSelection( viewDocument.getRoot().getChild( 0 ).getChild( 0 ), 1 )
			} ) );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'forward',
				sequence: 1,
				selectionToRemove: view.createSelection( viewDocument.getRoot().getChild( 0 ).getChild( 0 ), 0 )
			} ) );

			expect( executeSpy ).toHaveBeenCalledTimes( 3 );
			expect( executeSpy ).toHaveBeenNthCalledWith( 1, 'delete', expect.objectContaining( {
				sequence: 1,
				unit: 'selection',
				selection: expect.any( Object )
			} ) );

			expect( executeSpy ).toHaveBeenNthCalledWith( 2, 'deleteForward', expect.objectContaining( {
				sequence: 1,
				unit: 'selection',
				selection: expect.any( Object )
			} ) );

			expect( executeSpy ).toHaveBeenNthCalledWith( 3, 'deleteForward', expect.objectContaining( {
				sequence: 1,
				unit: 'selection',
				selection: expect.any( Object )
			} ) );

			const firstCallModelRange = executeSpy.mock.calls[ 0 ][ 1 ].selection.getFirstRange();
			const secondCallModelRange = executeSpy.mock.calls[ 1 ][ 1 ].selection.getFirstRange();
			const thirdCallModelRange = executeSpy.mock.calls[ 1 ][ 1 ].selection.getFirstRange();

			expect( firstCallModelRange.isEqual( expectedFirstCallDeleteRange ) ).toBe( true );
			expect( secondCallModelRange.isEqual( expectedSecondCallDeleteRange ) ).toBe( true );
			expect( thirdCallModelRange.isEqual( expectedThirdCallDeleteRange ) ).toBe( true );
		} );

		it( 'should respect the #direction passed from the DeleteObserver observer', () => {
			const viewFooText = viewDocument.getRoot().getChild( 0 ).getChild( 0 );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'forward',
				selectionToRemove: view.createSelection( viewFooText, 2 )
			} ) );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'backward',
				selectionToRemove: view.createSelection( viewFooText, 2 )
			} ) );

			expect( executeSpy ).toHaveBeenCalledTimes( 2 );
			expect( executeSpy.mock.calls[ 0 ][ 0 ] ).toEqual( 'deleteForward' );
			expect( executeSpy.mock.calls[ 1 ][ 0 ] ).toEqual( 'delete' );
		} );

		it( 'should respect the #sequence passed from the DeleteObserver observer', () => {
			const viewFooText = viewDocument.getRoot().getChild( 0 ).getChild( 0 );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'backward',
				unit: 'word',
				sequence: 42,
				selectionToRemove: view.createSelection( viewFooText, 2 )
			} ) );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( executeSpy ).toHaveBeenCalledWith( 'delete', expect.objectContaining( {
				sequence: 42
			} ) );
		} );
	} );

	function getDomEvent() {
		return {
			preventDefault: vi.fn()
		};
	}
} );

describe( 'Delete feature - undo by pressing backspace', () => {
	let element, editor, viewDocument, plugin;

	const deleteEventEventData = {
		direction: 'backward',
		unit: 'codePoint',
		sequence: 1
	};

	beforeEach( () => {
		element = document.createElement( 'div' );
		document.body.appendChild( element );

		return ClassicTestEditor
			.create( element, { plugins: [ Delete, UndoEditing ] } )
			.then( newEditor => {
				editor = newEditor;
				viewDocument = editor.editing.view.document;
				plugin = newEditor.plugins.get( 'Delete' );
			} );
	} );

	afterEach( () => {
		element.remove();
		return editor.destroy();
	} );

	it( 'executes `undo` once on pressing backspace after requestUndoOnBackspace()', () => {
		const spy = editor.execute = vi.fn();
		const domEvt = getDomEvent();
		const event = new EventInfo( viewDocument, 'delete' );

		plugin.requestUndoOnBackspace();

		viewDocument.fire( event, new ViewDocumentDomEventData( viewDocument, domEvt, deleteEventEventData ) );

		expect( spy ).toHaveBeenCalledOnce();
		expect( spy ).toHaveBeenCalledWith( 'undo' );

		expect( event.stop.called ).toBe( true );
		expect( domEvt.preventDefault ).toHaveBeenCalledOnce();

		viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), deleteEventEventData ) );

		expect( spy ).toHaveBeenCalledTimes( 2 );
		expect( spy ).toHaveBeenCalledWith( 'delete', expect.objectContaining( {} ) );
	} );

	describe( 'does not execute `undo` instead of deleting', () => {
		const testCases = [
			{
				condition: 'it\'s forward deletion',
				eventData: { direction: 'forward', unit: 'codePoint', sequence: 1 }
			},
			{
				condition: 'the sequence doesn\'t equal 1',
				eventData: { direction: 'backward', unit: 'codePoint', sequence: 2 }
			},
			{
				condition: 'the unit is not `codePoint`',
				eventData: { direction: 'backward', unit: 'word', sequence: 1 }
			}
		];

		testCases.forEach( ( { condition, eventData } ) => {
			it( 'if ' + condition, () => {
				const spy = editor.execute = vi.fn();

				eventData.selectionToRemove = viewDocument.selection;

				plugin.requestUndoOnBackspace();

				viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), eventData ) );

				expect( spy ).toHaveBeenCalledOnce();
				expect( spy ).not.toHaveBeenCalledWith( expect.stringContaining( 'undo' ) );
				expect( spy ).toHaveBeenCalledWith( expect.stringContaining( 'delete' ), expect.any( Object ) );
			} );
		} );

		it( 'if requestUndoOnBackspace() hasn\'t been called', () => {
			const spy = editor.execute = vi.fn();

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), deleteEventEventData ) );

			expect( spy ).toHaveBeenCalledOnce();
			expect( spy ).not.toHaveBeenCalledWith( expect.stringContaining( 'undo' ) );
			expect( spy ).toHaveBeenCalledWith( expect.stringContaining( 'delete' ), expect.any( Object ) );
		} );

		it( 'if `UndoEditing` plugin is not loaded', async () => {
			await editor.destroy();

			editor = await ClassicTestEditor.create( element, { plugins: [ Delete ] } );
			viewDocument = editor.editing.view.document;
			plugin = editor.plugins.get( 'Delete' );

			const spy = editor.execute = vi.fn();

			plugin.requestUndoOnBackspace();

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), {
				direction: 'backward',
				unit: 'word',
				sequence: 1,
				selectionToRemove: viewDocument.selection
			} ) );

			expect( spy ).toHaveBeenCalledOnce();
			expect( spy ).not.toHaveBeenCalledWith( 'undo' );
			expect( spy ).toHaveBeenCalledWith( 'delete', expect.objectContaining( {} ) );
		} );

		it( 'after model has changed', () => {
			const modelDocument = editor.model.document;
			const spy = editor.execute = vi.fn();

			plugin.requestUndoOnBackspace();

			modelDocument.fire( 'change', new Batch() );
			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, getDomEvent(), deleteEventEventData ) );

			expect( spy ).toHaveBeenCalledOnce();
			expect( spy ).not.toHaveBeenCalledWith( 'undo' );
			expect( spy ).toHaveBeenCalledWith( 'delete', expect.objectContaining( {} ) );
		} );
	} );

	describe( 'Android env - composition and Backspace', () => {
		let element, editor, model, view, viewDocument, domRoot;

		beforeEach( async () => {
			vi.spyOn( env, 'isAndroid', 'get' ).mockReturnValue( true );

			element = document.createElement( 'div' );
			document.body.appendChild( element );

			editor = await ClassicTestEditor.create( element, {
				plugins: [ Typing, Paragraph ]
			} );

			model = editor.model;
			view = editor.editing.view;
			viewDocument = view.document;
			domRoot = view.getDomRoot();

			// Ensure DOM selection is inside the editable.
			view.focus();
		} );

		afterEach( async () => {
			vi.useRealTimers();
			element.remove();

			await editor.destroy();
		} );

		function simulateAndroidBackspace( {
			targetRanges = [],
			cancelable = false,
			mutateDom = true
		} = {} ) {
			const beforeInputEvent = new InputEvent( 'beforeinput', {
				inputType: 'deleteContentBackward',
				data: null,
				isComposing: viewDocument.isComposing,
				bubbles: true,
				cancelable
			} );

			Object.defineProperty( beforeInputEvent, 'getTargetRanges', {
				value: () => targetRanges
			} );

			domRoot.dispatchEvent( beforeInputEvent );

			if ( mutateDom ) {
				const domSelection = window.getSelection();
				const range = domSelection.getRangeAt( 0 );

				if ( !range.collapsed ) {
					range.deleteContents();
				} else if ( range.startContainer.nodeType === 3 && range.startOffset > 0 ) {
					const textNode = range.startContainer;
					const newOffset = range.startOffset - 1;

					textNode.deleteData( newOffset, 1 );
					domSelection.setBaseAndExtent( textNode, newOffset, textNode, newOffset );
				}

				document.dispatchEvent( new Event( 'selectionchange' ) );
			}
		}

		it( 'should handle repeated Backspace at the end of a word during composition without restoring chars', () => {
			_setModelData( model, '<paragraph>this is a test[]</paragraph>' );

			const rendererUpdateSpy = vi.spyOn( view._renderer, '_updateTextNodeInternal' );

			viewDocument.fire( 'compositionstart' );
			expect( viewDocument.isComposing ).toBe( true );

			// Backspace 1: "this is a test[]" -> "this is a tes[]"
			simulateAndroidBackspace();
			expect( _getModelData( model ) ).toBe( '<paragraph>this is a tes[]</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'this is a tes' );

			// Backspace 2: "this is a tes[]" -> "this is a te[]"
			simulateAndroidBackspace();
			expect( _getModelData( model ) ).toBe( '<paragraph>this is a te[]</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'this is a te' );

			// Backspace 3: "this is a te[]" -> "this is a t[]"
			simulateAndroidBackspace();
			expect( _getModelData( model ) ).toBe( '<paragraph>this is a t[]</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'this is a t' );

			// Backspace 4 (final character of word): "this is a t[]" -> "this is a []"
			simulateAndroidBackspace();
			expect( _getModelData( model ) ).toBe( '<paragraph>this is a []</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'this is a ' );

			viewDocument.fire( 'compositionend', new ViewDocumentDomEventData( viewDocument, {}, { data: '' } ) );
			expect( viewDocument.isComposing ).toBe( false );

			expect( rendererUpdateSpy ).not.toHaveBeenCalled();
		} );

		it( 'should handle deletion of the final character in a paragraph during composition', () => {
			_setModelData( model, '<paragraph>t[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			simulateAndroidBackspace();

			expect( _getModelData( model ) ).toBe( '<paragraph>[]</paragraph>' );
		} );

		it( 'should handle insertCompositionText followed by deleteContentBackward during composition', () => {
			_setModelData( model, '<paragraph>this is a tes[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			const domP = domRoot.querySelector( 'p' );
			const textNode = domP.firstChild;
			const targetRange = document.createRange();
			targetRange.setStart( textNode, 10 );
			targetRange.setEnd( textNode, 13 );

			const insertBeforeInput = new InputEvent( 'beforeinput', {
				inputType: 'insertCompositionText',
				data: 'test',
				isComposing: true,
				bubbles: true,
				cancelable: false
			} );
			Object.defineProperty( insertBeforeInput, 'getTargetRanges', {
				value: () => [ targetRange ]
			} );

			domRoot.dispatchEvent( insertBeforeInput );

			// Simulate browser mutating DOM for insertCompositionText ('tes' -> 'test') without waiting for selectionchange.
			textNode.replaceData( 10, 3, 'test' );
			window.getSelection().setBaseAndExtent( textNode, 14, textNode, 14 );

			simulateAndroidBackspace();

			expect( _getModelData( model ) ).toBe( '<paragraph>this is a tes[]</paragraph>' );
			expect( domP.textContent ).toBe( 'this is a tes' );
		} );

		it( 'should handle non-empty single-character getTargetRanges() on deleteContentBackward during composition', () => {
			_setModelData( model, '<paragraph>test[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			const textNode = domRoot.querySelector( 'p' ).firstChild;
			const targetRange = document.createRange();
			targetRange.setStart( textNode, 3 );
			targetRange.setEnd( textNode, 4 );

			simulateAndroidBackspace( { targetRanges: [ targetRange ] } );

			expect( _getModelData( model ) ).toBe( '<paragraph>tes[]</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'tes' );
		} );

		it( 'should handle non-collapsed selection deletion during composition on Android', () => {
			_setModelData( model, '<paragraph>this is a [test]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			simulateAndroidBackspace();

			expect( _getModelData( model ) ).toBe( '<paragraph>this is a []</paragraph>' );
		} );

		it( 'should defer deletion on non-cancelable deleteContentBackward even when not composing on Android', () => {
			_setModelData( model, '<paragraph>test[]</paragraph>' );

			expect( viewDocument.isComposing ).toBe( false );

			const executeSpy = vi.spyOn( editor, 'execute' );

			simulateAndroidBackspace( { cancelable: false, mutateDom: false } );

			expect( executeSpy ).not.toHaveBeenCalled();

			const textNode = domRoot.querySelector( 'p' ).firstChild;
			textNode.deleteData( 3, 1 );
			window.getSelection().setBaseAndExtent( textNode, 3, textNode, 3 );
			document.dispatchEvent( new Event( 'selectionchange' ) );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( _getModelData( model ) ).toBe( '<paragraph>tes[]</paragraph>' );
		} );

		it( 'should flush pending delete on next beforeinput if MutationObserver has not fired yet', () => {
			_setModelData( model, '<paragraph>test[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			simulateAndroidBackspace( { mutateDom: false } );
			const textNode = domRoot.querySelector( 'p' ).firstChild;
			textNode.deleteData( 3, 1 );
			window.getSelection().setBaseAndExtent( textNode, 3, textNode, 3 );

			simulateAndroidBackspace();

			expect( _getModelData( model ) ).toBe( '<paragraph>te[]</paragraph>' );
		} );

		it( 'should flush pending delete via fallback timeout if no DOM mutation occurs', () => {
			vi.useFakeTimers();
			_setModelData( model, '<paragraph>test[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			simulateAndroidBackspace( { mutateDom: false } );

			expect( _getModelData( model ) ).toBe( '<paragraph>test[]</paragraph>' );

			vi.advanceTimersByTime( 50 );

			expect( _getModelData( model ) ).toBe( '<paragraph>tes[]</paragraph>' );
		} );

		it( 'should keep desktop (non-Android) synchronous delete behavior during composition', () => {
			vi.spyOn( env, 'isAndroid', 'get' ).mockReturnValue( false );

			_setModelData( model, '<paragraph>test[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			const executeSpy = vi.spyOn( editor, 'execute' );

			simulateAndroidBackspace( { mutateDom: false } );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( _getModelData( model ) ).toBe( '<paragraph>tes[]</paragraph>' );
		} );

		it( 'should not flush pending delete on unrelated DOM mutations', () => {
			_setModelData( model, '<paragraph>foo</paragraph><paragraph>bar[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			const executeSpy = vi.spyOn( editor, 'execute' );

			simulateAndroidBackspace( { mutateDom: false } );
			expect( executeSpy ).not.toHaveBeenCalled();

			const firstViewParagraph = viewDocument.getRoot().getChild( 0 );

			viewDocument.fire( 'mutations', {
				mutations: [ { type: 'text', node: firstViewParagraph.getChild( 0 ) } ]
			} );

			expect( executeSpy ).not.toHaveBeenCalled();
			expect( _getModelData( model ) ).toBe( '<paragraph>foo</paragraph><paragraph>bar[]</paragraph>' );

			const secondDomText = domRoot.querySelectorAll( 'p' )[ 1 ].firstChild;
			secondDomText.deleteData( 2, 1 );
			window.getSelection().setBaseAndExtent( secondDomText, 2, secondDomText, 2 );
			document.dispatchEvent( new Event( 'selectionchange' ) );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( _getModelData( model ) ).toBe( '<paragraph>foo</paragraph><paragraph>ba[]</paragraph>' );
		} );

		it( 'should preserve the original deletion position if model selection changes before flush', () => {
			_setModelData( model, '<paragraph>hello world[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			simulateAndroidBackspace( { mutateDom: false } );

			model.change( writer => {
				writer.setSelection( model.document.getRoot().getChild( 0 ), 2 );
			} );

			expect( _getModelData( model ) ).toBe( '<paragraph>he[]llo world</paragraph>' );

			const textNode = domRoot.querySelector( 'p' ).firstChild;
			textNode.deleteData( 10, 1 );
			window.getSelection().setBaseAndExtent( textNode, 10, textNode, 10 );
			document.dispatchEvent( new Event( 'selectionchange' ) );

			expect( _getModelData( model ) ).toBe( '<paragraph>hello worl[]</paragraph>' );
		} );

		it( 'should not cause a second deletion or model/DOM divergence when a delayed DOM mutation arrives after 50ms fallback', () => {
			vi.useFakeTimers();
			_setModelData( model, '<paragraph>test[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			const executeSpy = vi.spyOn( editor, 'execute' );

			simulateAndroidBackspace( { mutateDom: false } );
			vi.advanceTimersByTime( 50 );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( _getModelData( model ) ).toBe( '<paragraph>tes[]</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'tes' );

			const textNode = domRoot.querySelector( 'p' ).firstChild;
			textNode.deleteData( 2, 1 );
			window.getSelection().setBaseAndExtent( textNode, 2, textNode, 2 );
			document.dispatchEvent( new Event( 'selectionchange' ) );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( _getModelData( model ) ).toBe( '<paragraph>te[]s</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'tes' );
			expect( window.getSelection().anchorOffset ).toBe( 2 );

			simulateAndroidBackspace();
			expect( executeSpy ).toHaveBeenCalledTimes( 2 );
			expect( _getModelData( model ) ).toBe( '<paragraph>t[]s</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'ts' );
			expect( window.getSelection().anchorOffset ).toBe( 1 );
		} );

		it( 'should handle deletion at the beginning of a paragraph (block merge) and at an empty paragraph boundary', () => {
			_setModelData( model, '<paragraph>foo</paragraph><paragraph>[]bar</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			simulateAndroidBackspace( { mutateDom: false } );

			const paragraphs = domRoot.querySelectorAll( 'p' );
			paragraphs[ 0 ].textContent = 'foobar';
			paragraphs[ 1 ].remove();
			window.getSelection().setBaseAndExtent( paragraphs[ 0 ].firstChild, 3, paragraphs[ 0 ].firstChild, 3 );
			document.dispatchEvent( new Event( 'selectionchange' ) );

			expect( _getModelData( model ) ).toBe( '<paragraph>foo[]bar</paragraph>' );

			vi.useFakeTimers();
			_setModelData( model, '<paragraph>[]</paragraph>' );
			simulateAndroidBackspace( { mutateDom: false } );
			vi.advanceTimersByTime( 50 );

			expect( _getModelData( model ) ).toBe( '<paragraph>[]</paragraph>' );
		} );

		it( 'should flush pending delete on compositionend before isComposing becomes false', () => {
			_setModelData( model, '<paragraph>test[]</paragraph>' );

			viewDocument.fire( 'compositionstart' );

			simulateAndroidBackspace( { mutateDom: false } );
			expect( _getModelData( model ) ).toBe( '<paragraph>test[]</paragraph>' );

			const textNode = domRoot.querySelector( 'p' ).firstChild;
			textNode.deleteData( 3, 1 );
			window.getSelection().setBaseAndExtent( textNode, 3, textNode, 3 );

			viewDocument.fire( 'compositionend', new ViewDocumentDomEventData( viewDocument, {}, { data: '' } ) );

			expect( viewDocument.isComposing ).toBe( false );
			expect( _getModelData( model ) ).toBe( '<paragraph>tes[]</paragraph>' );
			expect( domRoot.querySelector( 'p' ).textContent ).toBe( 'tes' );
			expect( window.getSelection().anchorOffset ).toBe( 3 );
		} );
	} );
} );

function clickBackspace( editor, metaKey = false ) {
	const view = editor.editing.view;
	const viewDocument = view.document;

	const keyEventData = {
		keyCode: getCode( 'Backspace' ),
		preventDefault: vi.fn(),
		domTarget: view.getDomRoot(),
		metaKey
	};

	const viewRange = viewDocument.selection.getFirstRange();
	const viewRoot = view.domConverter.viewToDom( view.document.getRoot() );
	const domRange = view.domConverter.viewRangeToDom( viewRange );

	// First fire keydown event.
	viewDocument.fire( 'keydown', new ViewDocumentDomEventData( viewDocument, keyEventData, keyEventData ) );

	// Then fire beforeinput if it's not suppressed.
	const preventedKeyDown = keyEventData.preventDefault.mock.calls.length > 0;

	if ( !preventedKeyDown ) {
		fireBeforeInputDomEvent( viewRoot, {
			inputType: 'deleteContentBackward',
			ranges: [ domRange ]
		} );
	}

	return {
		preventedKeyDown
	};
}

function getDomEvent() {
	return {
		preventDefault: vi.fn()
	};
}
