/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { Enter } from '@ckeditor/ckeditor5-enter';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { Widget } from '../src/widget.js';
import { WidgetTypeAround } from '../src/widgettypearound/widgettypearound.js';
import { Typing, Delete } from '@ckeditor/ckeditor5-typing';
import {
	MouseObserver,
	PointerObserver,
	ViewDocumentDomEventData,
	_setModelData,
	_getModelData,
	_getViewData,
	EditingView,
	ViewRootEditableElement,
	ViewEditableElement
} from '@ckeditor/ckeditor5-engine';
import { toWidget } from '../src/utils.js';
import { getCode, keyCodes, toArray, env } from '@ckeditor/ckeditor5-utils';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe( 'Widget', () => {
	let element, editor, model, view, viewDocument;

	beforeEach( () => {
		element = document.createElement( 'div' );
		document.body.appendChild( element );

		return ClassicTestEditor
			.create( element, {
				plugins: [ Paragraph, Widget, Typing, Enter ]
			} )
			.then( newEditor => {
				editor = newEditor;
				model = editor.model;
				view = editor.editing.view;
				viewDocument = view.document;

				model.schema.register( 'widget', {
					inheritAllFrom: '$block',
					isObject: true,
					allowIn: [ '$root', 'div', 'editable' ]
				} );

				model.schema.extend( 'paragraph', {
					allowIn: 'div'
				} );
				model.schema.register( 'inline', {
					allowWhere: '$text',
					isObject: true,
					allowAttributes: [ 'attr' ]
				} );
				model.schema.register( 'nested', {
					allowIn: 'widget',
					isLimit: true
				} );
				model.schema.extend( '$text', {
					allowIn: [ 'nested', 'editable' ],
					allowAttributes: [ 'attr', 'bttr' ]
				} );
				model.schema.register( 'editable', {
					allowIn: [ 'widget', '$root' ]
				} );
				model.schema.register( 'inline-widget', {
					allowWhere: '$text',
					isObject: true,
					isInline: true,
					allowAttributes: [ 'attr', 'bttr' ]
				} );

				// Image feature.
				model.schema.register( 'imageBlock', {
					allowIn: '$root',
					isObject: true,
					isBlock: true
				} );

				// Block-quote feature.
				model.schema.register( 'blockQuote', {
					allowIn: '$root'
				} );
				model.schema.extend( '$block', { allowIn: 'blockQuote' } );

				// Div element which helps nesting elements.
				model.schema.register( 'div', {
					allowIn: [ 'blockQuote', 'div' ]
				} );

				editor.conversion.for( 'downcast' )
					.elementToElement( { model: 'inline', view: ( modelItem, { writer } ) => {
						return writer.createContainerElement( 'figure' );
					} } )
					.elementToElement( { model: 'imageBlock', view: 'img' } )
					.elementToElement( { model: 'blockQuote', view: 'blockquote' } )
					.elementToElement( { model: 'div', view: 'div' } )
					.elementToElement( {
						model: 'widget',
						view: ( modelItem, { writer } ) => {
							const b = writer.createAttributeElement( 'b' );
							const div = writer.createContainerElement( 'div' );
							writer.insert( writer.createPositionAt( div, 0 ), b );

							return toWidget( div, writer, { label: 'element label' } );
						}
					} )
					.elementToElement( {
						model: 'inline-widget',
						view: ( modelItem, { writer } ) => {
							const span = writer.createContainerElement( 'span' );

							return toWidget( span, writer );
						}
					} )
					.elementToElement( {
						model: 'nested',
						view: ( modelItem, { writer } ) => writer.createEditableElement( 'figcaption', { contenteditable: true } )
					} )
					.elementToElement( {
						model: 'editable',
						view: ( modelItem, { writer } ) => writer.createEditableElement( 'figcaption', { contenteditable: true } )
					} )
					.attributeToElement( { model: 'attr', view: ( modelAttributeValue, conversionApi ) => {
						return conversionApi.writer.createAttributeElement( 'attr', { value: modelAttributeValue } );
					} } )
					.attributeToElement( { model: 'bttr', view: ( modelAttributeValue, conversionApi ) => {
						return conversionApi.writer.createAttributeElement( 'bttr', { value: modelAttributeValue } );
					} } );
			} );
	} );

	afterEach( () => {
		element.remove();

		return editor.destroy();
	} );

	it( 'should have a name', () => {
		expect( Widget.pluginName ).toBe( 'Widget' );
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( Widget.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( Widget.isPremiumPlugin ).toBe( false );
	} );

	it( 'should add keystroke accessibility info', () => {
		expect( editor.accessibility.keystrokeInfos.get( 'contentEditing' ).groups.get( 'widget' ).label ).toBe(
			'Keystrokes that can be used when a widget is selected (for example: image, table, etc.)'
		);

		const keystrokes = editor.accessibility.keystrokeInfos.get( 'contentEditing' ).groups.get( 'widget' ).keystrokes;

		expect( keystrokes ).toEqual( expect.arrayContaining( [ {
			label: 'Move focus from an editable area back to the parent widget',
			keystroke: 'Esc'
		} ] ) );

		expect( keystrokes ).toEqual( expect.arrayContaining( [ {
			label: 'Insert a new paragraph directly after a widget',
			keystroke: 'Enter'
		} ] ) );

		expect( keystrokes ).toEqual( expect.arrayContaining( [ {
			label: 'Insert a new paragraph directly before a widget',
			keystroke: 'Shift+Enter'
		} ] ) );

		expect( keystrokes ).toEqual( expect.arrayContaining( [ {
			label: 'Move the caret to allow typing directly before a widget',
			keystroke: [ [ 'arrowup' ], [ 'arrowleft' ] ]
		} ] ) );

		expect( keystrokes ).toEqual( expect.arrayContaining( [ {
			label: 'Move the caret to allow typing directly after a widget',
			keystroke: [ [ 'arrowdown' ], [ 'arrowright' ] ]
		} ] ) );
	} );

	it( 'should be loaded', () => {
		expect( editor.plugins.get( Widget ) ).toBeInstanceOf( Widget );
	} );

	it( 'should add MouseObserver', () => {
		expect( view.getObserver( MouseObserver ) ).toBeInstanceOf( MouseObserver );
	} );

	it( 'should add PointerObserver', () => {
		expect( view.getObserver( PointerObserver ) ).toBeInstanceOf( PointerObserver );
	} );

	it( 'should require the WidgetTypeAround and Delete plugins', () => {
		expect( Widget.requires ).toEqual( [ WidgetTypeAround, Delete ] );
	} );

	it( 'should not focus anything when there is no editable ancestor on pointerdown', () => {
		_setModelData( model, '<paragraph>Hello</paragraph>' );

		const paragraphView = viewDocument.getRoot().getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( paragraphView ),
			isPrimary: true,
			preventDefault: vi.fn()
		} );

		const isEditableElementStub = vi
			.spyOn( ViewRootEditableElement.prototype, '_is' )
			.mockImplementation( type => type !== 'editableElement' );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).not.toHaveBeenCalled();

		isEditableElementStub.mockRestore();
		focusSpy.mockRestore();
	} );

	it( 'should not crash if the click target is not inside nested editable', () => {
		_setModelData( model, '<widget><nested>Hello</nested></widget>' );

		const nestedView = viewDocument.getRoot().getChild( 0 ).getChild( 0 );

		nestedView.parent = null;

		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( nestedView ),
			isPrimary: true,
			preventDefault: vi.fn()
		} );

		const isEditableElementStub = vi
			.spyOn( ViewEditableElement.prototype, '_is' )
			.mockImplementation( type => type !== 'editableElement' );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).not.toHaveBeenCalled();

		isEditableElementStub.mockRestore();
		focusSpy.mockRestore();
	} );

	it( 'should not focus anything when the range start element is not present', () => {
		_setModelData( model, '<paragraph>Hello</paragraph>' );

		const paragraphView = viewDocument.getRoot().getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( paragraphView ),
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument, domEventDataMock.domTarget );

		vi.spyOn( view.domConverter, 'domRangeToView' ).mockReturnValue( {
			start: {
				parent: null
			}
		} );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).not.toHaveBeenCalled();
	} );

	it( 'should use `createRange` fallback if extracting range from mouse event is not possible', () => {
		_setModelData( model, '<editable><widget></widget></editable>' );

		const editableView = viewDocument.getRoot().getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( editableView ),
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument );

		// Expect to execute `createRangeIn` in hope to find the range.
		// Let's assume it won't find it and return null.
		const createPositionAtSpy = vi.spyOn( editor.editing.view, 'createPositionAt' );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( createPositionAtSpy ).toHaveBeenCalledOnce();
		expect( createPositionAtSpy ).toHaveBeenCalledWith( editableView, 0 );
		expect( focusSpy ).toHaveBeenCalledOnce();
	} );

	it( 'should not crash and not focus anything if event target is null', () => {
		_setModelData( model, '<editable><widget></widget></editable>' );

		const editableView = viewDocument.getRoot().getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( editableView ),
			isPrimary: true,
			preventDefault: vi.fn()
		} );

		// Lets simulate that the other plugin overrides the target to null.
		editor.plugins.get( Widget ).listenTo(
			viewDocument, 'pointerdown',
			( eventInfo, domEventData ) => {
				vi.spyOn( domEventData, 'target', 'get' ).mockReturnValue( null );
			},
			{
				priority: 'high'
			}
		);

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' );
		viewDocument.fire( 'pointerdown', domEventDataMock );
		expect( focusSpy ).not.toHaveBeenCalled();
	} );

	it( 'should not focus anything when it\'s not possible to extract range from mouse event', () => {
		_setModelData( model, '<widget><nested></nested></widget>' );

		const widgetView = viewDocument.getRoot().getChild( 0 ).getChild( 0 );
		const target = view.domConverter.mapViewToDom( widgetView );

		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target,
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument );

		// Expect to execute `createRangeIn` in hope to find the range.
		// Let's assume it won't find it and return null.
		const position = editor.editing.view.createPositionAt( target, 0 );
		const createRangeStub = vi.spyOn( editor.editing.view, 'createPositionAt' ).mockReturnValue( position );

		vi.spyOn( editor.editing.view, 'createRange' ).mockReturnValue( null );

		vi.spyOn( view.domConverter, 'domRangeToView' ).mockReturnValue( {
			start: {
				parent: widgetView
			}
		} );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( createRangeStub ).toHaveBeenCalledOnce();
		expect( focusSpy ).not.toHaveBeenCalled();
	} );

	it( 'should not focus anything when the range start element is text node', () => {
		_setModelData( model, '<paragraph>Hello</paragraph>' );

		const paragraphView = viewDocument.getRoot().getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( paragraphView ),
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument, domEventDataMock.domTarget );

		vi.spyOn( view.domConverter, 'domRangeToView' ).mockReturnValue( {
			start: {
				parent: {
					is: vi.fn().mockImplementation( type => type === '$text' )
				}
			}
		} );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).not.toHaveBeenCalled();
	} );

	it( 'should not focus anything if there is no widget ancestor of element found in click point', () => {
		_setModelData( model, '<paragraph>Hello</paragraph>' );

		const paragraphView = viewDocument.getRoot().getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( paragraphView ),
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument, domEventDataMock.domTarget );

		vi.spyOn( view.domConverter, 'domRangeToView' ).mockReturnValue( {
			start: {
				parent: paragraphView
			}
		} );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).not.toHaveBeenCalled();
	} );

	it( 'should not lookup for widget ancestor of element found in click point if it\'s widget', () => {
		_setModelData( model, '<paragraph>Hello</paragraph><widget>ABC</widget>' );

		const paragraphView = viewDocument.getRoot().getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( paragraphView ),
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument, domEventDataMock.domTarget );

		vi.spyOn( view.domConverter, 'domRangeToView' ).mockReturnValue( {
			start: {
				parent: viewDocument.getRoot( ).getChild( 1 )
			}
		} );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' ).mockReturnValue( true );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).toHaveBeenCalled();
	} );

	it( 'should focus widget if clicked node that is at the end and parent contenteditable is selected', () => {
		_setModelData( model, '<editable><inline-widget></inline-widget></editable>' );

		const parentView = viewDocument.getRoot().getChild( 0 );
		const widgetView = parentView.getChild( 0 );

		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( parentView ),
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument, domEventDataMock.domTarget );

		vi.spyOn( view.domConverter, 'domRangeToView' ).mockReturnValue( {
			start: {
				isAtEnd: true,
				parent: parentView,
				nodeBefore: widgetView
			}
		} );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' ).mockReturnValue( true );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).toHaveBeenCalled();
	} );

	it( 'should focus widget if clicked node that is at the start and parent contenteditable is selected', () => {
		_setModelData( model, '<editable><inline-widget></inline-widget></editable>' );

		const parentView = viewDocument.getRoot().getChild( 0 );
		const widgetView = parentView.getChild( 0 );

		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( parentView ),
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument, domEventDataMock.domTarget );

		vi.spyOn( view.domConverter, 'domRangeToView' ).mockReturnValue( {
			start: {
				isAtStart: true,
				parent: parentView,
				nodeAfter: widgetView
			}
		} );

		const focusSpy = vi.spyOn( EditingView.prototype, 'focus' ).mockReturnValue( true );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).toHaveBeenCalled();
	} );

	describe( 'clicking beside a block widget in an element that cannot hold the caret', () => {
		// The `widget` element above inherits `$text` from `$block`, so it can hold the caret itself. A real block
		// widget - an image, a table - cannot, which is the shape these tests need.
		beforeEach( () => {
			model.schema.register( 'block-widget', {
				allowIn: [ '$root', 'blockQuote' ],
				isObject: true,
				isBlock: true
			} );
			model.schema.register( 'block-widget-caption', {
				allowIn: 'block-widget',
				isLimit: true
			} );
			model.schema.extend( '$text', { allowIn: 'block-widget-caption' } );

			editor.conversion.for( 'downcast' )
				.elementToElement( {
					model: 'block-widget',
					view: ( modelItem, { writer } ) => toWidget( writer.createContainerElement( 'figure' ), writer )
				} )
				.elementToElement( {
					model: 'block-widget-caption',
					view: ( modelItem, { writer } ) => writer.createEditableElement( 'figcaption' )
				} );
		} );

		it( 'should select a widget that is the only child of a block quote when clicked after it', () => {
			_setModelData( model, '<paragraph>foo[]</paragraph><blockQuote><widget></widget></blockQuote>' );

			const domBlockQuote = view.domConverter.mapViewToDom( viewDocument.getRoot().getChild( 1 ) );

			// Where the browser resolves a click in the block quote's own padding to: after the widget, with no text
			// node for the caret. Only the hit test is stubbed, everything downstream of it runs for real.
			stubCaretPositionAt( domBlockQuote, 1 );

			viewDocument.fire( 'pointerdown', new ViewDocumentDomEventData( view, {
				target: domBlockQuote,
				isPrimary: true,
				preventDefault: vi.fn(),
				clientX: 0,
				clientY: 0
			} ) );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph><blockQuote>[<widget></widget>]</blockQuote>'
			);
		} );

		it( 'should select a widget that is the only child of a block quote when clicked before it', () => {
			_setModelData( model, '<paragraph>foo[]</paragraph><blockQuote><widget></widget></blockQuote>' );

			const domBlockQuote = view.domConverter.mapViewToDom( viewDocument.getRoot().getChild( 1 ) );

			stubCaretPositionAt( domBlockQuote, 0 );

			viewDocument.fire( 'pointerdown', new ViewDocumentDomEventData( view, {
				target: domBlockQuote,
				isPrimary: true,
				preventDefault: vi.fn(),
				clientX: 0,
				clientY: 0
			} ) );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph><blockQuote>[<widget></widget>]</blockQuote>'
			);
		} );

		it( 'should not select a widget in a block quote that has a paragraph after it', () => {
			_setModelData( model, '<paragraph>foo[]</paragraph><blockQuote><widget></widget><paragraph>bar</paragraph></blockQuote>' );

			const domBlockQuote = view.domConverter.mapViewToDom( viewDocument.getRoot().getChild( 1 ) );

			// The same position as above, but no longer at the end of the block quote, so the caret has the
			// paragraph to go to and the click is left to the browser.
			stubCaretPositionAt( domBlockQuote, 1 );

			viewDocument.fire( 'pointerdown', new ViewDocumentDomEventData( view, {
				target: domBlockQuote,
				isPrimary: true,
				preventDefault: vi.fn(),
				clientX: 0,
				clientY: 0
			} ) );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo[]</paragraph><blockQuote><widget></widget><paragraph>bar</paragraph></blockQuote>'
			);
		} );

		it( 'should select a widget when the click point resolves to the end of the widget itself', () => {
			_setModelData( model,
				'<paragraph>foo[]</paragraph><block-widget><block-widget-caption>abc</block-widget-caption></block-widget>'
			);

			const widgetView = viewDocument.getRoot().getChild( 1 );
			const domWidget = view.domConverter.mapViewToDom( widgetView );

			// A click that misses everything selectable resolves to a position inside the widget, while the event
			// target stays the root editable. The widget itself must be picked, not whatever child sits at that
			// position - a nested editable or the type around UI, neither of which is a widget.
			stubCaretPositionAt( domWidget, domWidget.childNodes.length );

			viewDocument.fire( 'pointerdown', new ViewDocumentDomEventData( view, {
				target: view.getDomRoot(),
				isPrimary: true,
				preventDefault: vi.fn(),
				clientX: 0,
				clientY: 0
			} ) );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>[<block-widget><block-widget-caption>abc</block-widget-caption></block-widget>]'
			);
		} );

		it( 'should not select an inline widget when clicking at the start of a paragraph holding it', () => {
			_setModelData( model, '<paragraph>foo[]</paragraph><paragraph><inline-widget></inline-widget></paragraph>' );

			const domParagraph = view.domConverter.mapViewToDom( viewDocument.getRoot().getChild( 1 ) );

			// A paragraph accepts `$text`, so the caret can sit in it and the widget must not be selected instead.
			stubCaretPositionAt( domParagraph, 0 );

			viewDocument.fire( 'pointerdown', new ViewDocumentDomEventData( view, {
				target: domParagraph,
				isPrimary: true,
				preventDefault: vi.fn(),
				clientX: 0,
				clientY: 0
			} ) );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo[]</paragraph><paragraph><inline-widget></inline-widget></paragraph>'
			);
		} );
	} );

	it( 'should create selection over clicked widget', () => {
		_setModelData( model, '<paragraph>[]</paragraph><widget></widget>' );
		const viewDiv = viewDocument.getRoot().getChild( 1 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( viewDiv ),
			isPrimary: true,
			preventDefault: vi.fn()
		} );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( _getModelData( model ) ).toBe( '<paragraph></paragraph>[<widget></widget>]' );
	} );

	it( 'should create selection over clicked widget (Android)', () => {
		env.isAndroid = true;

		_setModelData( model, '<paragraph>[]</paragraph><widget></widget>' );
		const viewDiv = viewDocument.getRoot().getChild( 1 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( viewDiv ),
			isPrimary: true,
			preventDefault: vi.fn()
		} );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( domEventDataMock.domEvent.preventDefault ).toHaveBeenCalledOnce();
		expect( _getModelData( model ) ).toBe( '<paragraph></paragraph>[<widget></widget>]' );

		env.isAndroid = false;
	} );

	it( 'should create selection over clicked widget (iOS)', () => {
		env.isiOS = true;

		_setModelData( model, '<paragraph>[]</paragraph><widget></widget>' );
		const viewDiv = viewDocument.getRoot().getChild( 1 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( viewDiv ),
			isPrimary: true,
			preventDefault: vi.fn()
		} );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( domEventDataMock.domEvent.preventDefault ).toHaveBeenCalledOnce();
		expect( _getModelData( model ) ).toBe( '<paragraph></paragraph>[<widget></widget>]' );

		env.isiOS = false;
	} );

	// https://github.com/ckeditor/ckeditor5/issues/20103
	it( 'should do nothing on pointerdown on a widget type around button (Android)', () => {
		env.isAndroid = true;

		_setModelData( model, '<paragraph>[]</paragraph><widget></widget>' );
		const viewDiv = viewDocument.getRoot().getChild( 1 );
		const domWidget = view.domConverter.mapViewToDom( viewDiv );
		const domButton = domWidget.querySelector( '.ck-widget__type-around__button' );

		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: domButton,
			isPrimary: true,
			preventDefault: vi.fn()
		} );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		// Canceling the event would suppress the compatibility mousedown that activates the button.
		expect( domEventDataMock.domEvent.preventDefault ).not.toHaveBeenCalled();
		expect( _getModelData( model ) ).toBe( '<paragraph>[]</paragraph><widget></widget>' );

		env.isAndroid = false;
	} );

	it( 'should create selection when clicked in nested element', () => {
		_setModelData( model, '<paragraph>[]</paragraph><widget></widget>' );
		const viewDiv = viewDocument.getRoot().getChild( 1 );
		const viewB = viewDiv.getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( viewB ),
			isPrimary: true,
			preventDefault: vi.fn()
		} );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( _getModelData( model ) ).toBe( '<paragraph></paragraph>[<widget></widget>]' );
	} );

	it( 'should do nothing when clicked widget with secondary touch', () => {
		_setModelData( model, '<paragraph>[]</paragraph><widget></widget>' );
		const viewDiv = viewDocument.getRoot().getChild( 1 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( viewDiv ),
			isPrimary: false,
			preventDefault: vi.fn()
		} );

		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( _getModelData( model ) ).toBe( '<paragraph>[]</paragraph><widget></widget>' );
		expect( domEventDataMock.domEvent.preventDefault ).not.toHaveBeenCalled();
	} );

	it( 'should do nothing if clicked in non-widget element', () => {
		_setModelData( model, '<paragraph>[]foo bar</paragraph><widget></widget>' );
		const viewP = viewDocument.getRoot().getChild( 0 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( viewP ),
			isPrimary: true,
			preventDefault: vi.fn(),
			clientX: 0,
			clientY: 0
		} );

		stubCaretFromPoint( domEventDataMock.domTarget.ownerDocument );

		view.focus();
		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( _getModelData( model ) ).toBe( '<paragraph>[]foo bar</paragraph><widget></widget>' );
		expect( domEventDataMock.domEvent.preventDefault ).not.toHaveBeenCalled();
	} );

	it( 'should not focus editable if already is focused', () => {
		_setModelData( model, '<paragraph></paragraph><widget></widget>' );
		const widget = viewDocument.getRoot().getChild( 1 );
		const domEventDataMock = new ViewDocumentDomEventData( view, {
			target: view.domConverter.mapViewToDom( widget ),
			isPrimary: true,
			preventDefault: vi.fn()
		} );
		const focusSpy = vi.spyOn( view, 'focus' );

		viewDocument.isFocused = true;
		viewDocument.fire( 'pointerdown', domEventDataMock );

		expect( focusSpy ).not.toHaveBeenCalled();
		expect( _getModelData( model ) ).toBe( '<paragraph></paragraph>[<widget></widget>]' );
	} );

	it( 'should apply fake view selection if model selection is on widget element', () => {
		_setModelData( model, '[<widget>foo bar</widget>]' );

		expect( _getViewData( view ) ).toBe(
			'[<div class="ck-widget ck-widget_selected" ' +
			'contenteditable="false">' +
				'foo bar' +
				'<b></b>' +
				'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
			'</div>]'
		);
		expect( viewDocument.selection.isFake ).toBe( true );
	} );

	it( 'should apply fake view selection when an inline widget is surrounded by an attribute element', () => {
		_setModelData( model, '<paragraph>foo [<inline-widget attr="foo"></inline-widget>] bar</paragraph>' );

		expect( _getViewData( view ) ).toBe(
			'<p>foo ' +
				'<attr value="foo">' +
					'[<span class="ck-widget ck-widget_selected" contenteditable="false"></span>]' +
				'</attr>' +
			' bar</p>'
		);

		expect( viewDocument.selection.isFake ).toBe( true );
	} );

	it( 'should apply fake view selection when an inline widget is surrounded by a couple of nested attribute elements', () => {
		_setModelData( model, '<paragraph>foo [<inline-widget attr="foo" bttr="bar"></inline-widget>] bar</paragraph>' );

		expect( _getViewData( view ) ).toBe(
			'<p>foo ' +
				'<attr value="foo">' +
					'<bttr value="bar">' +
						'[<span class="ck-widget ck-widget_selected" contenteditable="false"></span>]' +
					'</bttr>' +
				'</attr>' +
			' bar</p>'
		);

		expect( viewDocument.selection.isFake ).toBe( true );
	} );

	it( 'should apply fake view selection when the model selection surrounds the inline widget and an UI element', () => {
		_setModelData( model, '<paragraph>[]<inline-widget></inline-widget></paragraph>' );

		editor.conversion.for( 'editingDowncast' ).markerToElement( {
			model: 'testMarker',
			view: ( data, { writer } ) => writer.createUIElement( 'span', { class: 'ui' } )
		} );

		model.change( writer => {
			writer.addMarker( 'testMarker', {
				range: writer.createRange( writer.createPositionAt( model.document.getRoot().getChild( 0 ), 0 ) ),
				usingOperation: true
			} );

			writer.setSelection( model.document.getRoot().getChild( 0 ), 'in' );
		} );

		expect( _getViewData( view ) ).toBe(
			'<p>' +
				'<span class="ui"></span>' +
				'[<span class="ck-widget ck-widget_selected" contenteditable="false"></span>]' +
			'</p>'
		);

		expect( viewDocument.selection.isFake ).toBe( true );
	} );

	it( 'should allow overriding the selection downcast', () => {
		const spy = vi.fn();

		editor.conversion.for( 'editingDowncast' ).add(
			dispatcher => dispatcher.on( 'selection', ( evt, data, conversionApi ) => {
				const selection = data.selection;

				if ( !conversionApi.consumable.consume( selection, 'selection' ) ) {
					return;
				}

				const position = model.createPositionAt( selection.getFirstPosition().findAncestor( 'paragraph' ), 'end' );
				const viewPosition = conversionApi.mapper.toViewPosition( position );

				conversionApi.writer.setSelection( viewPosition );

				spy();
			}, { priority: 'high' } )
		);

		_setModelData( model, '<paragraph>foo[<inline-widget></inline-widget>]bar</paragraph>' );

		expect( spy ).toHaveBeenCalledOnce();
		expect( _getViewData( view ) ).toBe(
			'<p>' +
				'foo' +
				'<span class="ck-widget" contenteditable="false"></span>' +
				'bar{}' +
			'</p>'
		);
	} );

	it( 'should not apply fake view selection when an inline widget and some other content is surrounded by an attribute element', () => {
		_setModelData( model, '<paragraph>foo [<inline-widget attr="foo"></inline-widget><$text attr="foo">bar]</$text></paragraph>' );

		expect( _getViewData( view ) ).toBe(
			'<p>foo ' +
				'{<attr value="foo">' +
					'<span class="ck-widget ck-widget_selected" contenteditable="false"></span>bar' +
				'</attr>]' +
			'</p>'
		);

		expect( viewDocument.selection.isFake ).toBe( false );
	} );

	it( 'should not apply fake view selection when a non-widget element is surrounded by an attribute element', () => {
		_setModelData( model, '<paragraph>foo [<inline attr="foo"></inline>] bar</paragraph>' );

		expect( _getViewData( view ) ).toBe(
			'<p>foo ' +
				'{<attr value="foo">' +
					'<figure></figure>' +
				'</attr>}' +
				' bar' +
			'</p>'
		);

		expect( viewDocument.selection.isFake ).toBe( false );
	} );

	it( 'should use element\'s label to set fake selection if one is provided', () => {
		_setModelData( model, '[<widget>foo bar</widget>]' );

		expect( viewDocument.selection.fakeSelectionLabel ).toBe(
			'element label. Press Enter to type after or press Shift + Enter to type before the widget'
		);
	} );

	it( 'should add selected class when other content is selected with widget', () => {
		_setModelData( model, '[<paragraph>foo</paragraph><widget></widget><widget></widget>]' );

		expect( viewDocument.selection.isFake ).toBe( false );
		expect( _getViewData( view ) ).toBe(
			'<p>{foo</p>' +
			'<div class="ck-widget ck-widget_selected" contenteditable="false">' +
				'<b></b>' +
				'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
			'</div>' +
			'<div class="ck-widget ck-widget_selected" ' +
			'contenteditable="false">' +
				'<b></b>' +
				'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
			'</div>]'
		);
	} );

	it( 'fake selection should be empty if widget is not selected', () => {
		_setModelData( model, '<paragraph>foo</paragraph><widget>foo bar</widget>' );

		expect( viewDocument.selection.fakeSelectionLabel ).toBe( '' );
	} );

	it( 'should toggle selected class', () => {
		_setModelData( model, '<paragraph>foo</paragraph>[<widget>foo</widget>]' );

		expect( _getViewData( view ) ).toBe(
			'<p>foo</p>' +
			'[<div class="ck-widget ck-widget_selected" contenteditable="false">' +
				'foo' +
				'<b></b>' +
				'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
			'</div>]'
		);

		model.change( writer => {
			writer.setSelection( null );
		} );

		expect( _getViewData( view ) ).toBe(
			'<p>{}foo</p>' +
			'<div class="ck-widget" contenteditable="false">' +
				'foo' +
				'<b></b>' +
				'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
			'</div>'
		);
	} );

	it( 'should do nothing when selection is placed in other editable', () => {
		_setModelData( model, '<widget><editable>foo bar</editable></widget><editable>[baz]</editable>' );

		expect( _getViewData( view ) ).toBe(
			'<div class="ck-widget" contenteditable="false">' +
				'<figcaption contenteditable="true">foo bar</figcaption>' +
				'<b></b>' +
				'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
			'</div>' +
			'<figcaption contenteditable="true">{baz}</figcaption>'
		);
	} );

	describe( 'triple click', () => {
		it( 'should set selection on entire paragraph', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<paragraph>foo bar</paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const paragraph = viewRoot.getChild( 1 );
			const preventDefault = vi.fn();
			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( paragraph ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<paragraph>[foo bar]</paragraph>'
			);
		} );

		it( 'should set selection on entire paragraph with attributes in text', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<paragraph>foo <$text attr="true">bar</$text></paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const paragraph = viewRoot.getChild( 1 );
			const bold = paragraph.getChild( 1 );
			const preventDefault = vi.fn();
			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( bold ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<paragraph>[foo <$text attr="true">bar</$text>]</paragraph>'
			);
		} );

		it( 'should extend selection to include start of next text block', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<paragraph>foo bar</paragraph>' +
				'<paragraph>baz</paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const paragraph = viewRoot.getChild( 1 );
			const preventDefault = vi.fn();
			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( paragraph ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<paragraph>[foo bar</paragraph>' +
				'<paragraph>]baz</paragraph>'
			);
		} );

		it( 'should not extend selection to include following block widget', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<paragraph>foo bar</paragraph>' +
				'<widget><nested>foo bar</nested></widget>'
			);

			const viewRoot = viewDocument.getRoot();
			const paragraph = viewRoot.getChild( 1 );
			const preventDefault = vi.fn();
			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( paragraph ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<paragraph>[foo bar]</paragraph>' +
				'<widget><nested>foo bar</nested></widget>'
			);
		} );

		it( 'should extend selection to include start of next text block in block quote', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<paragraph>foo bar</paragraph>' +
				'<blockQuote><paragraph>foo bar</paragraph></blockQuote>'
			);

			const viewRoot = viewDocument.getRoot();
			const paragraph = viewRoot.getChild( 1 );
			const preventDefault = vi.fn();
			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( paragraph ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<paragraph>[foo bar</paragraph>' +
				'<blockQuote><paragraph>]foo bar</paragraph></blockQuote>'
			);
		} );

		it( 'should extend selection starting in block quote', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<blockQuote><paragraph>foo bar</paragraph></blockQuote>' +
				'<paragraph>foo bar</paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const blockQuote = viewRoot.getChild( 1 );
			const paragraph = blockQuote.getChild( 0 );
			const preventDefault = vi.fn();

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( paragraph ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<blockQuote><paragraph>[foo bar</paragraph></blockQuote>' +
				'<paragraph>]foo bar</paragraph>'
			);
		} );

		it( 'should set selection on entire parqgraph with inline inside', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<paragraph>foo<inline></inline>bar</paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const paragraph = viewRoot.getChild( 1 );
			const preventDefault = vi.fn();

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( paragraph ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<paragraph>[foo<inline></inline>bar]</paragraph>'
			);
		} );

		it( 'should extend selection with inline in paragraph', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<paragraph>foo<inline></inline>bar</paragraph>' +
				'<paragraph>foo</paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const paragraph = viewRoot.getChild( 1 );
			const preventDefault = vi.fn();

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( paragraph ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<paragraph>[foo<inline></inline>bar</paragraph>' +
				'<paragraph>]foo</paragraph>'
			);
		} );

		it( 'should extend selection with inline in paragraph (when inline widget clicked)', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<paragraph>foo<inline></inline>bar</paragraph>' +
				'<paragraph>foo</paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const paragraph = viewRoot.getChild( 1 );
			const inline = paragraph.getChild( 1 );
			const preventDefault = vi.fn();

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( inline ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<paragraph>[foo<inline></inline>bar</paragraph>' +
				'<paragraph>]foo</paragraph>'
			);
		} );

		it( 'should not extend selection inside widget', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<widget><nested>foo bar</nested></widget>' +
				'<paragraph>foo bar</paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const widget = viewRoot.getChild( 1 );
			const nested = widget.getChild( 0 );
			const preventDefault = vi.fn();
			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( nested ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<widget><nested>[foo bar]</nested></widget>' +
				'<paragraph>foo bar</paragraph>'
			);
		} );

		it( 'should not extend selection outside limit element', () => {
			_setModelData( model,
				'<paragraph>f[o]o</paragraph>' +
				'<widget>foo</widget>' +
				'<paragraph>foo bar</paragraph>'
			);

			const viewRoot = viewDocument.getRoot();
			const widget = viewRoot.getChild( 1 );
			const preventDefault = vi.fn();
			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( widget ),
				preventDefault,
				detail: 3
			} );

			viewDocument.fire( 'mousedown', domEventDataMock );

			expect( preventDefault ).toHaveBeenCalled();

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<widget>[foo]</widget>' +
				'<paragraph>foo bar</paragraph>'
			);
		} );

		it( 'should not crash if event target is null', () => {
			_setModelData( model, '<editable><widget></widget></editable>' );

			const editableView = viewDocument.getRoot().getChild( 0 );
			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( editableView ),
				detail: 3,
				preventDefault: vi.fn()
			} );

			// Lets simulate that the other plugin overrides the target to null.
			editor.plugins.get( Widget ).listenTo(
				viewDocument, 'mousedown',
				( eventInfo, domEventData ) => {
					vi.spyOn( domEventData, 'target', 'get' ).mockReturnValue( null );
				},
				{
					priority: 'high'
				}
			);

			expect( () => {
				viewDocument.fire( 'mousedown', domEventDataMock );
			} ).not.toThrow();
		} );
	} );

	describe( 'keys handling', () => {
		describe( 'arrows', () => {
			test(
				'should move selection forward from selected object - right arrow',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowright, keyCodes.arrowright ],
				'<widget></widget><paragraph>[]foo</paragraph>'
			);

			test(
				'should move selection forward from selected object - down arrow',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowdown, keyCodes.arrowdown ],
				'<widget></widget><paragraph>[]foo</paragraph>'
			);

			test(
				'should move selection backward from selected object - left arrow',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowleft, keyCodes.arrowleft ],
				'<paragraph>foo[]</paragraph><widget></widget>'
			);

			test(
				'should move selection backward from selected object - up arrow',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowup, keyCodes.arrowup ],
				'<paragraph>foo[]</paragraph><widget></widget>'
			);

			test(
				'should move selection to next widget - right arrow',
				'[<widget></widget>]<widget></widget>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowright, keyCodes.arrowright ],
				'<widget></widget>[<widget></widget>]'
			);

			test(
				'should move selection to next widget - down arrow',
				'[<widget></widget>]<widget></widget>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowdown, keyCodes.arrowdown ],
				'<widget></widget>[<widget></widget>]'
			);

			test(
				'should move selection to previous widget - left arrow',
				'<widget></widget>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowleft, keyCodes.arrowleft ],
				'[<widget></widget>]<widget></widget>'
			);

			test(
				'should move selection to previous widget - up arrow',
				'<widget></widget>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowup, keyCodes.arrowup ],
				'[<widget></widget>]<widget></widget>'
			);

			// Note: Testing an inline widget only because block widgets are handled and tested by the WidgetTypeAround plugin.
			test(
				'should do nothing on non-collapsed selection next to an inline widget - right arrow',
				'<paragraph>ba[r]<inline-widget></inline-widget></paragraph>',
				keyCodes.arrowright,
				'<paragraph>ba[r]<inline-widget></inline-widget></paragraph>'
			);

			// Note: Testing an inline widget only because block widgets are handled and tested by the WidgetTypeAround plugin.
			test(
				'should do nothing on non-collapsed selection next to an inline widget - down arrow',
				'<paragraph>ba[r]<inline-widget></inline-widget></paragraph>',
				keyCodes.arrowdown,
				'<paragraph>ba[r]<inline-widget></inline-widget></paragraph>'
			);

			// Note: Testing an inline widget only because block widgets are handled and tested by the WidgetTypeAround plugin.
			test(
				'should do nothing on non-collapsed selection next to an inline widget - left arrow',
				'<paragraph><inline-widget></inline-widget>[b]ar</paragraph>',
				keyCodes.arrowleft,
				'<paragraph><inline-widget></inline-widget>[b]ar</paragraph>'
			);

			// Note: Testing an inline widget only because block widgets are handled and tested by the WidgetTypeAround plugin.
			test(
				'should do nothing on non-collapsed selection next to an inline widget - up arrow',
				'<paragraph><inline-widget></inline-widget>[b]ar</paragraph>',
				keyCodes.arrowup,
				'<paragraph><inline-widget></inline-widget>[b]ar</paragraph>'
			);

			test(
				'should not move selection if there is no correct location - right arrow',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowright, keyCodes.arrowright ],
				'<paragraph>foo</paragraph>[<widget></widget>]'
			);

			test(
				'should not move selection if there is no correct location - down arrow',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowdown, keyCodes.arrowdown ],
				'<paragraph>foo</paragraph>[<widget></widget>]'
			);

			test(
				'should not move selection if there is no correct location - left arrow',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowleft, keyCodes.arrowleft ],
				'[<widget></widget>]<paragraph>foo</paragraph>'
			);

			test(
				'should not move selection if there is no correct location - up arrow',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[ keyCodes.arrowup, keyCodes.arrowup ],
				'[<widget></widget>]<paragraph>foo</paragraph>'
			);

			test(
				'should not move selection if there is no correct location after an inline widget - right arrow',
				'<paragraph>foo<inline-widget></inline-widget>[]</paragraph>',
				[ keyCodes.arrowright ],
				'<paragraph>foo<inline-widget></inline-widget>[]</paragraph>'
			);

			test(
				'should not move selection if there is no correct location after an inline widget - down arrow',
				'<paragraph>foo<inline-widget></inline-widget>[]</paragraph>',
				[ keyCodes.arrowdown ],
				'<paragraph>foo<inline-widget></inline-widget>[]</paragraph>'
			);

			test(
				'should not move selection if there is no correct location before an inline widget - left arrow',
				'<paragraph>[]<inline-widget></inline-widget>foo</paragraph>',
				[ keyCodes.arrowleft ],
				'<paragraph>[]<inline-widget></inline-widget>foo</paragraph>'
			);

			test(
				'should not move selection if there is no correct location before an inline widget - up arrow',
				'<paragraph>[]<inline-widget></inline-widget>foo</paragraph>',
				[ keyCodes.arrowup ],
				'<paragraph>[]<inline-widget></inline-widget>foo</paragraph>'
			);

			test(
				'should not move selection if there is an inline widget after caret - down arrow',
				'<paragraph>[]<inline-widget></inline-widget>foo</paragraph>',
				[ keyCodes.arrowdown ],
				'<paragraph>[]<inline-widget></inline-widget>foo</paragraph>'
			);

			test(
				'should not move selection if there is an inline widget before caret - up arrow',
				'<paragraph>foo<inline-widget></inline-widget>[]</paragraph>',
				[ keyCodes.arrowup ],
				'<paragraph>foo<inline-widget></inline-widget>[]</paragraph>'
			);

			test(
				'should do nothing if other key is pressed',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Use a safe key (alt) to not trigger the Input features "unsafe keys" handler.
				18,
				'[<widget></widget>]<paragraph>foo</paragraph>'
			);

			it( 'should prevent default behaviour when there is no correct location - document end', () => {
				const keydownHandler = vi.fn();
				const domEventDataMock = {
					keyCode: keyCodes.arrowright,
					preventDefault: vi.fn()
				};
				_setModelData( model, '<paragraph>foo</paragraph>[<widget></widget>]' );
				viewDocument.on( 'keydown', keydownHandler );

				// Note: The first step is handled by the WidgetTypeAround plugin.
				viewDocument.fire( 'keydown', domEventDataMock );
				viewDocument.fire( 'keydown', domEventDataMock );

				expect( _getModelData( model ) ).toBe( '<paragraph>foo</paragraph>[<widget></widget>]' );
				expect( domEventDataMock.preventDefault ).toHaveBeenCalled();
				expect( keydownHandler ).not.toHaveBeenCalled();
			} );

			it( 'should prevent default behaviour when there is no correct location - document start', () => {
				const keydownHandler = vi.fn();
				const domEventDataMock = {
					keyCode: keyCodes.arrowleft,
					preventDefault: vi.fn()
				};
				_setModelData( model, '[<widget></widget>]<paragraph>foo</paragraph>' );
				viewDocument.on( 'keydown', keydownHandler );

				// Note: The first step is handled by the WidgetTypeAround plugin.
				viewDocument.fire( 'keydown', domEventDataMock );
				viewDocument.fire( 'keydown', domEventDataMock );

				expect( _getModelData( model ) ).toBe( '[<widget></widget>]<paragraph>foo</paragraph>' );
				expect( domEventDataMock.preventDefault ).toHaveBeenCalled();
				expect( keydownHandler ).not.toHaveBeenCalled();
			} );

			test(
				'should move selection to object element - right arrow',
				'<paragraph>foo[]</paragraph><widget></widget>',
				keyCodes.arrowright,
				'<paragraph>foo</paragraph>[<widget></widget>]'
			);

			test(
				'should move selection to object element - down arrow',
				'<paragraph>foo[]</paragraph><widget></widget>',
				keyCodes.arrowdown,
				'<paragraph>foo</paragraph>[<widget></widget>]'
			);

			test(
				'should move selection to object element - left arrow',
				'<widget></widget><paragraph>[]foo</paragraph>',
				keyCodes.arrowleft,
				'[<widget></widget>]<paragraph>foo</paragraph>'
			);

			test(
				'should move selection to object element - up arrow',
				'<widget></widget><paragraph>[]foo</paragraph>',
				keyCodes.arrowup,
				'[<widget></widget>]<paragraph>foo</paragraph>'
			);

			test(
				'do nothing on non objects - right arrow',
				'<paragraph>foo[]</paragraph><paragraph>bar</paragraph>',
				keyCodes.arrowright,
				'<paragraph>foo[]</paragraph><paragraph>bar</paragraph>'
			);

			test(
				'do nothing on non objects - down arrow',
				'<paragraph>foo[]</paragraph><paragraph>bar</paragraph>',
				keyCodes.arrowdown,
				'<paragraph>foo[]</paragraph><paragraph>bar</paragraph>'
			);

			test(
				'do nothing on non objects - left arrow',
				'<paragraph>foo</paragraph><paragraph>[]bar</paragraph>',
				keyCodes.arrowleft,
				'<paragraph>foo</paragraph><paragraph>[]bar</paragraph>'
			);

			test(
				'do nothing on non objects - up arrow',
				'<paragraph>foo</paragraph><paragraph>[]bar</paragraph>',
				keyCodes.arrowup,
				'<paragraph>foo</paragraph><paragraph>[]bar</paragraph>'
			);

			test(
				'should work correctly with modifier key: right arrow + ctrl',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowright, ctrlKey: true },
					{ keyCode: keyCodes.arrowright, ctrlKey: true }
				],
				'<widget></widget><paragraph>[]foo</paragraph>'
			);

			test(
				'should work correctly with modifier key: right arrow + alt',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowright, altKey: true },
					{ keyCode: keyCodes.arrowright, altKey: true }
				],
				'<widget></widget><paragraph>[]foo</paragraph>'
			);

			test(
				'should work correctly with modifier key: right arrow + shift',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowright, shiftKey: true },
					{ keyCode: keyCodes.arrowright, shiftKey: true }
				],
				'[<widget></widget><paragraph>f]oo</paragraph>'
			);

			test(
				'should work correctly with modifier key when selection starts before widget: right arrow + shift',
				'<paragraph>fo[o</paragraph><widget></widget>]<paragraph>bar</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowright, shiftKey: true },
					{ keyCode: keyCodes.arrowright, shiftKey: true }
				],
				'<paragraph>fo[o</paragraph><widget></widget><paragraph>b]ar</paragraph>'
			);

			test(
				'should work correctly with modifier key: down arrow + ctrl',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowdown, ctrlKey: true },
					{ keyCode: keyCodes.arrowdown, ctrlKey: true }
				],
				'<widget></widget><paragraph>[]foo</paragraph>'
			);

			test(
				'should work correctly with modifier key: down arrow + alt',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowdown, altKey: true },
					{ keyCode: keyCodes.arrowdown, altKey: true }
				],
				'<widget></widget><paragraph>[]foo</paragraph>'
			);

			test(
				'should work correctly with modifier key: down arrow + shift',
				'[<widget></widget>]<paragraph>foo</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowdown, shiftKey: true },
					{ keyCode: keyCodes.arrowdown, shiftKey: true }
				],
				'[<widget></widget><paragraph>f]oo</paragraph>'
			);

			test(
				'should work correctly with modifier key: left arrow + ctrl',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowleft, ctrlKey: true },
					{ keyCode: keyCodes.arrowleft, ctrlKey: true }
				],
				'<paragraph>foo[]</paragraph><widget></widget>'
			);

			test(
				'should work correctly with modifier key: left arrow + alt',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowleft, altKey: true },
					{ keyCode: keyCodes.arrowleft, altKey: true }
				],
				'<paragraph>foo[]</paragraph><widget></widget>'
			);

			test(
				'should work correctly with modifier key: left arrow + shift',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowleft, shiftKey: true },
					{ keyCode: keyCodes.arrowleft, shiftKey: true }
				],
				'<paragraph>fo[o</paragraph><widget></widget>]'
			);

			test(
				'should work correctly with modifier key when selection starts after widget: left arrow + shift',
				'<paragraph>foo</paragraph>[<widget></widget><paragraph>b]ar</paragraph>',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowleft, shiftKey: true },
					{ keyCode: keyCodes.arrowleft, shiftKey: true }
				],
				'<paragraph>fo[o</paragraph><widget></widget><paragraph>b]ar</paragraph>',
				undefined,
				undefined,
				undefined,
				{ lastRangeBackward: true }
			);

			test(
				'should work correctly with modifier key: up arrow + ctrl',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowup, ctrlKey: true },
					{ keyCode: keyCodes.arrowup, ctrlKey: true }
				],
				'<paragraph>foo[]</paragraph><widget></widget>'
			);

			test(
				'should work correctly with modifier key: up arrow + alt',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowup, altKey: true },
					{ keyCode: keyCodes.arrowup, altKey: true }
				],
				'<paragraph>foo[]</paragraph><widget></widget>'
			);

			test(
				'should work correctly with modifier key: up arrow + shift',
				'<paragraph>foo</paragraph>[<widget></widget>]',
				// Note: The first step is handled by the WidgetTypeAround plugin.
				[
					{ keyCode: keyCodes.arrowup, shiftKey: true },
					{ keyCode: keyCodes.arrowup, shiftKey: true }
				],
				'<paragraph>fo[o</paragraph><widget></widget>]'
			);

			test(
				'should do nothing if there is more than one selection in model',
				'<paragraph>[foo]</paragraph><widget></widget><paragraph>[bar]</paragraph>',
				keyCodes.arrowright,
				'<paragraph>[foo]</paragraph><widget></widget><paragraph>[bar]</paragraph>'
			);

			test(
				'should work if selection is in nested element (left arrow)',

				'<paragraph>foo</paragraph>' +
				'<imageBlock></imageBlock>' +
				'<blockQuote>' +
					'<div>' +
						'<div>' +
							'<paragraph>[]</paragraph>' +
						'</div>' +
					'</div>' +
				'</blockQuote>' +
				'<paragraph>foo</paragraph>',

				keyCodes.arrowleft,

				'<paragraph>foo</paragraph>' +
				'[<imageBlock></imageBlock>]' +
				'<blockQuote>' +
					'<div>' +
						'<div>' +
							'<paragraph></paragraph>' +
						'</div>' +
					'</div>' +
				'</blockQuote>' +
				'<paragraph>foo</paragraph>'
			);

			test(
				'should work if selection is in nested element (up arrow)',

				'<paragraph>foo</paragraph>' +
				'<imageBlock></imageBlock>' +
				'<blockQuote>' +
					'<div>' +
						'<div>' +
							'<paragraph>[]</paragraph>' +
						'</div>' +
					'</div>' +
				'</blockQuote>' +
				'<paragraph>foo</paragraph>',

				keyCodes.arrowup,

				'<paragraph>foo</paragraph>' +
				'[<imageBlock></imageBlock>]' +
				'<blockQuote>' +
					'<div>' +
						'<div>' +
							'<paragraph></paragraph>' +
						'</div>' +
					'</div>' +
				'</blockQuote>' +
				'<paragraph>foo</paragraph>'
			);

			test(
				'should work if selection is in nested element (right arrow)',

				'<paragraph>foo</paragraph>' +
				'<blockQuote>' +
					'<div>' +
						'<div>' +
							'<paragraph>[]</paragraph>' +
						'</div>' +
					'</div>' +
				'</blockQuote>' +
				'<imageBlock></imageBlock>' +
				'<paragraph>foo</paragraph>',

				keyCodes.arrowright,

				'<paragraph>foo</paragraph>' +
				'<blockQuote>' +
					'<div>' +
						'<div>' +
							'<paragraph></paragraph>' +
						'</div>' +
					'</div>' +
				'</blockQuote>' +
				'[<imageBlock></imageBlock>]' +
				'<paragraph>foo</paragraph>'
			);

			test(
				'should work if selection is in nested element (down arrow)',

				'<paragraph>foo</paragraph>' +
				'<blockQuote>' +
					'<div>' +
						'<div>' +
							'<paragraph>[]</paragraph>' +
						'</div>' +
					'</div>' +
				'</blockQuote>' +
				'<imageBlock></imageBlock>' +
				'<paragraph>foo</paragraph>',

				keyCodes.arrowdown,

				'<paragraph>foo</paragraph>' +
				'<blockQuote>' +
					'<div>' +
						'<div>' +
							'<paragraph></paragraph>' +
						'</div>' +
					'</div>' +
				'</blockQuote>' +
				'[<imageBlock></imageBlock>]' +
				'<paragraph>foo</paragraph>'
			);

			describe( 'navigation between empty paragraphs and widgets', () => {
				test(
					'arrow-up should work if selection is at the beginning of paragraph, that is placed after widget and empty paragraph',

					'<imageBlock></imageBlock>' +
					'<paragraph></paragraph>' +
					'<paragraph>[]Foo</paragraph>',

					keyCodes.arrowup,

					// It's expected that selection will stay here, because the browser should move the caret.
					'<imageBlock></imageBlock>' +
					'<paragraph></paragraph>' +
					'<paragraph>[]Foo</paragraph>'
				);

				test(
					'arrow-down should work if selection is at the beginning of paragraph, that is placed after widget and empty paragraph',

					'<paragraph>Foo[]</paragraph>' +
					'<paragraph></paragraph>' +
					'<imageBlock></imageBlock>',

					keyCodes.arrowdown,

					// It's expected that selection will stay here, because the browser should move the caret.
					'<paragraph>Foo[]</paragraph>' +
					'<paragraph></paragraph>' +
					'<imageBlock></imageBlock>'
				);

				test(
					'shift+arrow-up should work if selection is at the beginning of paragraph, ' +
						'that is placed after widget and empty paragraph',

					'<imageBlock></imageBlock>' +
					'<paragraph></paragraph>' +
					'<paragraph>[]Foo</paragraph>',

					// It's expected that selection will stay here, because the browser should move the caret.
					{
						keyCode: keyCodes.arrowup,
						shiftKey: true
					},

					'<imageBlock></imageBlock>' +
					'<paragraph></paragraph>' +
					'<paragraph>[]Foo</paragraph>'
				);

				test(
					'shift+arrow-down should work if selection is at the beginning of paragraph, ' +
						'that is placed after widget and empty paragraph',

					'<paragraph>Foo[]</paragraph>' +
					'<paragraph></paragraph>' +
					'<imageBlock></imageBlock>',

					// It's expected that selection will stay here, because the browser should move the caret.
					{
						keyCode: keyCodes.arrowdown,
						shiftKey: true
					},

					'<paragraph>Foo[]</paragraph>' +
					'<paragraph></paragraph>' +
					'<imageBlock></imageBlock>'
				);
			} );

			describe( 'RTL (right-to-left) content', () => {
				test(
					'should move selection forward from selected object - left arrow',
					'[<widget></widget>]<paragraph>foo</paragraph>',
					// Note: The first step is handled by the WidgetTypeAround plugin.
					[ keyCodes.arrowleft, keyCodes.arrowleft ],
					'<widget></widget><paragraph>[]foo</paragraph>',
					null,
					'rtl'
				);

				test(
					'should move selection backward from selected object - right arrow',
					'<paragraph>foo</paragraph>[<widget></widget>]',
					// Note: The first step is handled by the WidgetTypeAround plugin.
					[ keyCodes.arrowright, keyCodes.arrowright ],
					'<paragraph>foo[]</paragraph><widget></widget>',
					null,
					'rtl'
				);

				test(
					'should move selection to next widget - left arrow',
					'[<widget></widget>]<widget></widget>',
					// Note: The first step is handled by the WidgetTypeAround plugin.
					[ keyCodes.arrowleft, keyCodes.arrowleft ],
					'<widget></widget>[<widget></widget>]',
					null,
					'rtl'
				);

				test(
					'should move selection to previous widget - right arrow',
					'<widget></widget>[<widget></widget>]',
					// Note: The first step is handled by the WidgetTypeAround plugin.
					[ keyCodes.arrowright, keyCodes.arrowright ],
					'[<widget></widget>]<widget></widget>',
					null,
					'rtl'
				);
			} );
		} );

		describe( 'tab, shift+tab, esc', () => {
			beforeEach( () => {
				model.schema.register( 'table', {
					inheritAllFrom: '$blockObject'
				} );

				model.schema.register( 'tableRow', {
					allowIn: 'table',
					isLimit: true
				} );

				model.schema.register( 'tableCell', {
					allowContentOf: '$container',
					allowIn: 'tableRow',
					isLimit: true,
					isSelectable: true
				} );

				model.schema.register( 'tableCellLimited', {
					allowIn: 'tableCell',
					allowContentOf: '$block',
					isLimit: true
				} );

				editor.conversion.for( 'downcast' )
					.elementToElement( {
						model: 'table',
						view: ( modelItem, { writer } ) => toWidget( writer.createContainerElement( 'div' ), writer )
					} )
					.elementToElement( {
						model: 'tableRow',
						view: 'div'
					} )
					.elementToElement( {
						model: 'tableCell',
						view: ( modelItem, { writer } ) => writer.createEditableElement( 'div', { contenteditable: true } )
					} )
					.elementToElement( {
						model: 'tableCellLimited',
						view: 'div'
					} );

				model.schema.extend( '$text', { allowAttributes: 'bold' } );

				editor.conversion.for( 'downcast' )
					.attributeToElement( { model: 'bold', view: 'b' } );
			} );

			describe( 'tab', () => {
				test(
					'should move selection into first nested editable when widget is selected',
					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[a]</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to widget when selection is before a widget',
					'<paragraph>f[]oo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to next editable when selection is on a widget',
					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[a]</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to a next editable when other editable in widget is selected',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[a]</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>[b]</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to a next editable when other editable in widget is selected (attribute element)',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[<$text bold="true">a</$text>]</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph><$text bold="true">a</$text></paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>[b]</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to a next editable with limit element inside',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<tableCellLimited>[]a</tableCellLimited>' +
							'</tableCell>' +
							'<tableCell>' +
								'<tableCellLimited>b</tableCellLimited>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<tableCellLimited>a</tableCellLimited>' +
							'</tableCell>' +
							'<tableCell>' +
								'<tableCellLimited>[b]</tableCellLimited>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection after a widget if there is no more editable elements in the widget',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>[]b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>[]bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to next widget when inside a nested editable element',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[]a</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to top nested when selection is backward',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'[<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>]' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'[<tableCell>' +
								'<paragraph>c</paragraph>' +
							'</tableCell>]' +
							'<tableCell>' +
								'<paragraph>d</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>[b]</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>c</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>d</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 },
					{ lastRangeBackward: true }
				);

				test(
					'should move selection to bottom nested when selection is forward',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'[<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>]' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'[<tableCell>' +
								'<paragraph>c</paragraph>' +
							'</tableCell>]' +
							'<tableCell>' +
								'<paragraph>d</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>c</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>[d]</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 },
					{ lastRangeBackward: false }
				);

				test(
					'should move selection after widget when widget has no nested editable',
					'<paragraph>foo</paragraph>[<widget></widget>]<paragraph>bar</paragraph>',
					keyCodes.tab,
					'<paragraph>foo</paragraph><widget></widget><paragraph>[]bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should not change selection when tab pressed outside widget and no following editable elements',
					'<paragraph>foo</paragraph><widget><nested>abc</nested></widget><paragraph>[]bar</paragraph>',
					keyCodes.tab,
					'<paragraph>foo</paragraph><widget><nested>abc</nested></widget><paragraph>[]bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 0 }
				);

				test(
					'should move selection to paragraph between widgets',
					'<table><tableRow><tableCell><paragraph>[]a</paragraph></tableCell></tableRow></table>' +
					'<paragraph>foo</paragraph>' +
					'<table><tableRow><tableCell><paragraph>a</paragraph></tableCell></tableRow></table>',

					keyCodes.tab,

					'<table><tableRow><tableCell><paragraph>a</paragraph></tableCell></tableRow></table>' +
					'<paragraph>[]foo</paragraph>' +
					'<table><tableRow><tableCell><paragraph>a</paragraph></tableCell></tableRow></table>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to next editable when selection is in the last nested editable',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<table>' +
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>[]a</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
								'</table>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<table>' +
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>a</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
								'</table>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>[b]</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection after nested widget when selection is in the last nested editable',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<table>' +
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>[]a</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
								'</table>' +
								'<paragraph>x</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<table>' +
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>a</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
								'</table>' +
								'<paragraph>[]x</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should not select inline widget',
					'<paragraph>f[]oo</paragraph>' +
					'<paragraph>abc<inline-widget></inline-widget>def</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.tab,

					'<paragraph>foo</paragraph>' +
					'<paragraph>abc<inline-widget></inline-widget>def</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);
			} );

			describe( 'shift+tab', () => {
				test(
					'should move selection into last nested editable when widget is selected',
					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>[b]</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to widget when selection is after a widget',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>ba[]r</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to a next editable when other editable in widget is selected',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>[b]</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[a]</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to a next editable with limit element inside',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<tableCellLimited>a</tableCellLimited>' +
							'</tableCell>' +
							'<tableCell>' +
								'<tableCellLimited>[b]</tableCellLimited>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<tableCellLimited>[a]</tableCellLimited>' +
							'</tableCell>' +
							'<tableCell>' +
								'<tableCellLimited>b</tableCellLimited>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection after a widget if there is no more editable elements in the widget',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[]a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo[]</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to next widget if there is no more editables',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[]b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to top nested when selection is backward',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'[<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>]' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>c</paragraph>' +
							'</tableCell>' +
							'[<tableCell>' +
								'<paragraph>d</paragraph>' +
							'</tableCell>]' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[a]</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>c</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>d</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 },
					{ lastRangeBackward: true }
				);

				test(
					'should move selection to bottom nested when selection is forward',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'[<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>]' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>c</paragraph>' +
							'</tableCell>' +
							'[<tableCell>' +
								'<paragraph>d</paragraph>' +
							'</tableCell>]' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[c]</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>d</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 },
					{ lastRangeBackward: false }
				);

				test(
					'should move selection before widget when widget has no nested editable',
					'<paragraph>foo</paragraph>[<widget></widget>]<paragraph>bar</paragraph>',
					{ keyCode: keyCodes.tab, shiftKey: true },
					'<paragraph>foo[]</paragraph><widget></widget><paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should not change selection when shift+tab pressed outside widget and no following editable elements',
					'<paragraph>foo[]</paragraph><widget><nested>abc</nested></widget><paragraph>bar</paragraph>',
					{ keyCode: keyCodes.tab, shiftKey: true },
					'<paragraph>foo[]</paragraph><widget><nested>abc</nested></widget><paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 0 }
				);

				test(
					'should move selection to paragraph between widgets',
					'<table><tableRow><tableCell><paragraph>a</paragraph></tableCell></tableRow></table>' +
					'<paragraph>foo</paragraph>' +
					'<table><tableRow><tableCell><paragraph>[]a</paragraph></tableCell></tableRow></table>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<table><tableRow><tableCell><paragraph>a</paragraph></tableCell></tableRow></table>' +
					'<paragraph>foo[]</paragraph>' +
					'<table><tableRow><tableCell><paragraph>a</paragraph></tableCell></tableRow></table>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection to next editable when selection is in the last nested editable',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<table>' +
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>[]a</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
								'</table>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>[b]</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<table>' +
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>a</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
								'</table>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should move selection after nested widget when selection is in the last nested editable',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>x</paragraph>' +
								'<table>' +
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>[]a</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
								'</table>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>b</paragraph>' +
							'</tableCell>' +
							'<tableCell>' +
								'<paragraph>x[]</paragraph>' +
								'<table>' +
									'<tableRow>' +
										'<tableCell>' +
											'<paragraph>a</paragraph>' +
										'</tableCell>' +
									'</tableRow>' +
								'</table>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should not select inline widget',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>abc<inline-widget></inline-widget>def</paragraph>' +
					'<paragraph>b[]ar</paragraph>',

					{ keyCode: keyCodes.tab, shiftKey: true },

					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>abc<inline-widget></inline-widget>def</paragraph>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);
			} );

			describe( 'esc', () => {
				test(
					'should select widget when esc pressed inside nested editable',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>a[]bc</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.esc,

					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>abc</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				test(
					'should select widget when esc pressed inside widget but not inside nested editable',
					'<paragraph>foo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'[<tableCell>' +
								'<paragraph>abc</paragraph>' +
							'</tableCell>]' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.esc,

					'<paragraph>foo</paragraph>' +
					'[<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>abc</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>]' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 1 }
				);

				it( 'should not handle esc when ancestor widget cannot be mapped to a model element', () => {
					const preventDefaultSpy = vi.fn();
					const stopPropagationSpy = vi.fn();

					_setModelData(
						model,
						'<paragraph>foo</paragraph>' +
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>a[]bc</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
						'</table>' +
						'<paragraph>bar</paragraph>'
					);

					vi.spyOn( editor.editing.mapper, 'toModelElement' ).mockReturnValue( undefined );

					viewDocument.fire( 'keydown', new ViewDocumentDomEventData(
						viewDocument,
						{
							target: document.createElement( 'div' ),
							preventDefault: preventDefaultSpy,
							stopPropagation: stopPropagationSpy
						},
						{
							keyCode: keyCodes.esc,
							get keystroke() {
								return getCode( this );
							}
						}
					) );

					expect( _getModelData( model ) ).toBe(
						'<paragraph>foo</paragraph>' +
						'<table>' +
							'<tableRow>' +
								'<tableCell>' +
									'<paragraph>a[]bc</paragraph>' +
								'</tableCell>' +
							'</tableRow>' +
						'</table>' +
						'<paragraph>bar</paragraph>'
					);
					expect( preventDefaultSpy ).not.toHaveBeenCalled();
					expect( stopPropagationSpy ).not.toHaveBeenCalled();
				} );

				test(
					'should not change selection when esc pressed outside widget',
					'<paragraph>f[]oo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>abc</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',

					keyCodes.esc,

					'<paragraph>f[]oo</paragraph>' +
					'<table>' +
						'<tableRow>' +
							'<tableCell>' +
								'<paragraph>abc</paragraph>' +
							'</tableCell>' +
						'</tableRow>' +
					'</table>' +
					'<paragraph>bar</paragraph>',
					undefined,
					undefined,
					{ preventDefault: 0 }
				);
			} );
		} );

		function test( name, data, actions, expected, expectedView, contentLanguageDirection = 'ltr', stubCalls = null, modelOptions ) {
			it( `${ name }`, () => {
				vi.spyOn( editor.locale, 'contentLanguageDirection', 'get' ).mockReturnValue( contentLanguageDirection );

				const preventDefaultSpy = vi.fn();
				const stopPropagationSpy = vi.fn();

				actions = toArray( actions );
				actions = actions.map( action => {
					if ( typeof action === 'object' ) {
						return action;
					}

					return {
						keyCode: action,
						get keystroke() {
							return getCode( this );
						}
					};
				} );

				_setModelData( model, data, modelOptions );

				for ( const action of actions ) {
					viewDocument.fire( 'keydown', new ViewDocumentDomEventData(
						viewDocument,
						{
							target: view.getDomRoot(),
							preventDefault: preventDefaultSpy,
							stopPropagation: stopPropagationSpy
						},
						action
					) );
				}

				expect( _getModelData( model ) ).toBe( expected );

				// The view and stub assertions are optional. To avoid conditional expects, both sides
				// are normalized to `null` when a given expectation is not provided.
				const actualViewData = expectedView ? _getViewData( view ) : null;

				expect( actualViewData ).toBe( expectedView || null );

				const actualPreventDefaultCalls = stubCalls ? preventDefaultSpy.mock.calls.length : null;
				const expectedPreventDefaultCalls = stubCalls ? stubCalls.preventDefault : null;

				expect( actualPreventDefaultCalls, 'preventDefault' ).toBe( expectedPreventDefaultCalls );
			} );
		}
	} );

	describe( 'delete integration', () => {
		function test( name, input, direction, expected ) {
			it( `${ name }`, () => {
				_setModelData( model, input );
				const scrollStub = vi.spyOn( view, 'scrollToTheSelection' ).mockImplementation( () => {} );

				viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, {
					preventDefault: () => {}
				}, {
					direction,
					unit: 'selection',
					selectionToRemove: view.createSelection( view.document.selection ),
					inputType: direction == 'backward' ? 'deleteContentBackward' : 'deleteContentForward'
				} ) );

				expect( _getModelData( model ) ).toBe( expected );
				scrollStub.mockRestore();
			} );
		}

		// Let's make this integration tests real which will help covering
		// cases like https://github.com/ckeditor/ckeditor5/issues/753.
		// Originally, this test file used the Delete feature only which was not "integrational" enough.
		it( 'tests are executed with the Typing feature', () => {
			expect( editor.plugins.get( 'Typing' ) ).not.toBeUndefined();
		} );

		test(
			'should select widget when backspace is pressed',
			'<widget></widget><paragraph>[]foo</paragraph>',
			'backward',
			'[<widget></widget>]<paragraph>foo</paragraph>'
		);

		test(
			'should remove empty element after selecting widget when backspace is pressed',
			'<widget></widget><paragraph>[]</paragraph>',
			'backward',
			'[<widget></widget>]'
		);

		test(
			'should select widget when delete is pressed',
			'<paragraph>foo[]</paragraph><widget></widget>',
			'forward',
			'<paragraph>foo</paragraph>[<widget></widget>]'
		);

		test(
			'should remove empty element after selecting widget when delete is pressed',
			'<paragraph>[]</paragraph><widget></widget>',
			'forward',
			'[<widget></widget>]'
		);

		test(
			'should not select widget on non-collapsed selection',
			'<widget></widget><paragraph>[f]oo</paragraph>',
			'backward',
			'<widget></widget><paragraph>[]oo</paragraph>'
		);

		test(
			'should not affect non-object elements',
			'<paragraph>foo</paragraph><paragraph>[]bar</paragraph>',
			'backward',
			'<paragraph>foo[]bar</paragraph>'
		);

		test(
			'should not modify backward delete default behaviour in single paragraph boundaries',
			'<paragraph>[]foo</paragraph>',
			'backward',
			'<paragraph>[]foo</paragraph>'
		);

		test(
			'should not modify delete forward default behaviour in single paragraph boundaries',
			'<paragraph>foo[]</paragraph>',
			'forward',
			'<paragraph>foo[]</paragraph>'
		);

		test(
			'should delete selected widget with paragraph before - backward',
			'<paragraph>foo</paragraph>[<widget></widget>]',
			'backward',
			'<paragraph>foo</paragraph><paragraph>[]</paragraph>'
		);

		test(
			'should delete selected widget with paragraph before - forward',
			'<paragraph>foo</paragraph>[<widget></widget>]',
			'forward',
			'<paragraph>foo</paragraph><paragraph>[]</paragraph>'
		);

		test(
			'should delete selected widget with paragraph after - backward',
			'[<widget></widget>]<paragraph>foo</paragraph>',
			'backward',
			'<paragraph>[]</paragraph><paragraph>foo</paragraph>'
		);

		test(
			'should delete selected widget with paragraph after - forward',
			'[<widget></widget>]<paragraph>foo</paragraph>',
			'forward',
			'<paragraph>[]</paragraph><paragraph>foo</paragraph>'
		);

		test(
			'should delete selected widget between paragraphs - backward',
			'<paragraph>bar</paragraph>[<widget></widget>]<paragraph>foo</paragraph>',
			'backward',
			'<paragraph>bar</paragraph><paragraph>[]</paragraph><paragraph>foo</paragraph>'
		);

		test(
			'should delete selected widget between paragraphs - forward',
			'<paragraph>bar</paragraph>[<widget></widget>]<paragraph>foo</paragraph>',
			'forward',
			'<paragraph>bar</paragraph><paragraph>[]</paragraph><paragraph>foo</paragraph>'
		);

		test(
			'should delete selected widget preceded by another widget - backward',
			'<widget></widget>[<widget></widget>]',
			'backward',
			'<widget></widget><paragraph>[]</paragraph>'
		);

		test(
			'should delete selected widget preceded by another widget - forward',
			'<widget></widget>[<widget></widget>]',
			'forward',
			'<widget></widget><paragraph>[]</paragraph>'
		);

		test(
			'should delete selected widget before another widget - forward',
			'[<widget></widget>]<widget></widget>',
			'forward',
			'<paragraph>[]</paragraph><widget></widget>'
		);

		test(
			'should delete selected widget before another widget - backward',
			'[<widget></widget>]<widget></widget>',
			'backward',
			'<paragraph>[]</paragraph><widget></widget>'
		);

		test(
			'should delete selected widget between other widgets - forward',
			'<widget></widget>[<widget></widget>]<widget></widget>',
			'forward',
			'<widget></widget><paragraph>[]</paragraph><widget></widget>'
		);

		test(
			'should delete selected widget between other widgets - backward',
			'<widget></widget>[<widget></widget>]<widget></widget>',
			'backward',
			'<widget></widget><paragraph>[]</paragraph><widget></widget>'
		);

		test(
			'should select inline objects - backward',
			'<paragraph>foo<inline></inline>[]bar</paragraph>',
			'backward',
			'<paragraph>foo[<inline></inline>]bar</paragraph>'
		);

		test(
			'should select inline objects - forward',
			'<paragraph>foo[]<inline></inline>bar</paragraph>',
			'forward',
			'<paragraph>foo[<inline></inline>]bar</paragraph>'
		);

		test(
			'should delete selected inline objects - backward',
			'<paragraph>foo[<inline></inline>]bar</paragraph>',
			'backward',
			'<paragraph>foo[]bar</paragraph>'
		);

		test(
			'should delete selected inline objects - forward',
			'<paragraph>foo[<inline></inline>]bar</paragraph>',
			'forward',
			'<paragraph>foo[]bar</paragraph>'
		);

		test(
			'should use standard delete behaviour when after first letter - backward',
			'<paragraph>a[]</paragraph>',
			'backward',
			'<paragraph>[]</paragraph>'
		);

		test(
			'should use standard delete behaviour when before first letter - forward',
			'<paragraph>[]a</paragraph>',
			'forward',
			'<paragraph>[]</paragraph>'
		);

		it( 'should prevent default behaviour and stop event propagation', () => {
			_setModelData( model, '<paragraph>foo[]</paragraph><widget></widget>' );
			const scrollStub = vi.spyOn( view, 'scrollToTheSelection' ).mockImplementation( () => {} );
			const deleteSpy = vi.fn();
			const preventDefaultSpy = vi.fn();

			viewDocument.on( 'delete', deleteSpy );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, {
				preventDefault: preventDefaultSpy
			}, {
				direction: 'forward',
				unit: 'character',
				selectionToRemove: view.document.selection,
				inputType: 'deleteContentForward'
			} ) );

			expect( preventDefaultSpy ).toHaveBeenCalledOnce();
			expect( deleteSpy ).not.toHaveBeenCalled();
			scrollStub.mockRestore();
		} );

		test(
			'should remove the entire empty element if it is next to a widget',

			'<paragraph>foo</paragraph>' +
			'<imageBlock></imageBlock>' +
			'<blockQuote><paragraph>[]</paragraph></blockQuote>' +
			'<paragraph>foo</paragraph>',

			'backward',

			'<paragraph>foo</paragraph>[<imageBlock></imageBlock>]<paragraph>foo</paragraph>'
		);

		test(
			'should remove the entire empty element (deeper structure) if it is next to a widget',

			'<paragraph>foo</paragraph>' +
			'<imageBlock></imageBlock>' +
			'<blockQuote><div><div><paragraph>[]</paragraph></div></div></blockQuote>' +
			'<paragraph>foo</paragraph>',

			'backward',

			'<paragraph>foo</paragraph>' +
			'[<imageBlock></imageBlock>]' +
			'<paragraph>foo</paragraph>'
		);

		test(
			'should remove the entire empty element (deeper structure) if it is next to a widget (delete forward)',

			'<paragraph>foo</paragraph>' +
			'<blockQuote><div><div><paragraph>[]</paragraph></div></div></blockQuote>' +
			'<imageBlock></imageBlock>' +
			'<paragraph>foo</paragraph>',

			'forward',

			'<paragraph>foo</paragraph>' +
			'[<imageBlock></imageBlock>]' +
			'<paragraph>foo</paragraph>'
		);

		test(
			'should not remove the entire element which is not empty and the element is next to a widget',

			'<paragraph>foo</paragraph>' +
			'<imageBlock></imageBlock>' +
			'<blockQuote><paragraph>[]</paragraph><paragraph></paragraph></blockQuote>' +
			'<paragraph>foo</paragraph>',

			'backward',

			'<paragraph>foo</paragraph>' +
			'[<imageBlock></imageBlock>]' +
			'<blockQuote><paragraph></paragraph></blockQuote>' +
			'<paragraph>foo</paragraph>'
		);

		test(
			'should not remove the entire element which is not empty and the element is next to a widget (delete forward)',

			'<paragraph>foo</paragraph>' +
			'<blockQuote><paragraph>Foo</paragraph><paragraph>[]</paragraph></blockQuote>' +
			'<imageBlock></imageBlock>' +
			'<paragraph>foo</paragraph>',

			'forward',

			'<paragraph>foo</paragraph>' +
			'<blockQuote><paragraph>Foo</paragraph></blockQuote>' +
			'[<imageBlock></imageBlock>]' +
			'<paragraph>foo</paragraph>'
		);

		test(
			'should not remove the entire element (deeper structure) which is not empty and the element is next to a widget',

			'<paragraph>foo</paragraph>' +
			'<imageBlock></imageBlock>' +
			'<blockQuote>' +
			'<div>' +
			'<div>' +
			'<paragraph>[]</paragraph>' +
			'</div>' +
			'</div>' +
			'<paragraph></paragraph>' +
			'</blockQuote>' +
			'<paragraph>foo</paragraph>',

			'backward',

			'<paragraph>foo</paragraph>' +
			'[<imageBlock></imageBlock>]' +
			'<blockQuote>' +
			'<paragraph></paragraph>' +
			'</blockQuote>' +
			'<paragraph>foo</paragraph>'
		);

		test(
			'should do nothing if the nested element is not empty and the element is next to a widget',

			'<paragraph>foo</paragraph>' +
			'<imageBlock></imageBlock>' +
			'<blockQuote>' +
			'<div>' +
			'<div>' +
			'<paragraph>Foo[]</paragraph>' +
			'</div>' +
			'</div>' +
			'</blockQuote>' +
			'<paragraph>foo</paragraph>',

			'backward',

			'<paragraph>foo</paragraph>' +
			'<imageBlock></imageBlock>' +
			'<blockQuote>' +
			'<div>' +
			'<div>' +
			'<paragraph>Fo[]</paragraph>' +
			'</div>' +
			'</div>' +
			'</blockQuote>' +
			'<paragraph>foo</paragraph>'
		);

		it( 'does nothing when editor when read only mode is enabled (delete)', () => {
			const scrollStub = vi.spyOn( view, 'scrollToTheSelection' ).mockImplementation( () => {} );
			_setModelData( model,
				'<paragraph>foo</paragraph>' +
				'<imageBlock></imageBlock>' +
				'<blockQuote><paragraph>[]</paragraph></blockQuote>' +
				'<paragraph>foo</paragraph>'
			);

			editor.enableReadOnlyMode( 'unit-test' );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, {
				preventDefault: vi.fn()
			}, {
				direction: 'backward',
				unit: 'character',
				selectionToRemove: view.document.selection,
				inputType: 'deleteContentBackward',
				sequence: 0
			} ) );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<imageBlock></imageBlock>' +
				'<blockQuote><paragraph>[]</paragraph></blockQuote>' +
				'<paragraph>foo</paragraph>'
			);
			scrollStub.mockRestore();
		} );

		it( 'does nothing when editor when read only mode is enabled (delete forward)', () => {
			const scrollStub = vi.spyOn( view, 'scrollToTheSelection' ).mockImplementation( () => {} );
			_setModelData( model,
				'<paragraph>foo</paragraph>' +
				'<imageBlock></imageBlock>' +
				'<blockQuote><paragraph>[]</paragraph></blockQuote>' +
				'<paragraph>foo</paragraph>'
			);

			editor.enableReadOnlyMode( 'unit-test' );

			viewDocument.fire( 'delete', new ViewDocumentDomEventData( viewDocument, {
				preventDefault: vi.fn()
			}, {
				direction: 'forward',
				unit: 'character',
				selectionToRemove: view.document.selection,
				inputType: 'deleteContentForward',
				sequence: 0
			} ) );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>foo</paragraph>' +
				'<imageBlock></imageBlock>' +
				'<blockQuote><paragraph>[]</paragraph></blockQuote>' +
				'<paragraph>foo</paragraph>'
			);
			scrollStub.mockRestore();
		} );
	} );

	describe( 'selection handle', () => {
		let element, editor;

		beforeEach( () => {
			element = document.createElement( 'div' );
			document.body.appendChild( element );

			return ClassicTestEditor
				.create( element, {
					plugins: [ Paragraph, Widget, Typing ]
				} )
				.then( newEditor => {
					editor = newEditor;
					model = editor.model;
					view = editor.editing.view;
					viewDocument = view.document;

					model.schema.register( 'widget', {
						inheritAllFrom: '$block',
						allowIn: 'widget',
						isObject: true
					} );
					model.schema.register( 'nested', {
						allowIn: 'widget',
						isLimit: true
					} );
					model.schema.extend( '$text', {
						allowIn: 'nested'
					} );

					editor.conversion.for( 'downcast' )
						.elementToElement( { model: 'paragraph', view: 'p' } )
						.elementToElement( {
							model: 'widget',
							view: ( modelItem, { writer } ) => {
								const widget = writer.createContainerElement( 'div' );

								return toWidget( widget, writer, { hasSelectionHandle: true } );
							}
						} )
						.elementToElement( {
							model: 'nested',
							view: ( modelItem, { writer } ) => writer.createEditableElement( 'figcaption', { contenteditable: true } )
						} );
				} );
		} );

		afterEach( () => {
			element.remove();

			return editor.destroy();
		} );

		it( 'should select a widget on mouse click', () => {
			_setModelData( model, '<paragraph>bar</paragraph><widget></widget><paragraph>foo[]</paragraph>' );

			const viewWidgetSelectionHandle = viewDocument.getRoot().getChild( 1 ).getChild( 0 );

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( viewWidgetSelectionHandle ),
				isPrimary: true,
				preventDefault: vi.fn()
			} );

			viewDocument.fire( 'pointerdown', domEventDataMock );

			expect( _getModelData( model ) ).toBe( '<paragraph>bar</paragraph>[<widget></widget>]<paragraph>foo</paragraph>' );
		} );

		it( 'should select the most top-outer widget if widgets are nested', () => {
			_setModelData( model, '<widget><widget></widget><widget></widget></widget>' );

			// The top-outer widget.
			const viewWidgetSelectionHandle = viewDocument.getRoot().getChild( 0 );

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( viewWidgetSelectionHandle ),
				isPrimary: true,
				preventDefault: vi.fn()
			} );

			viewDocument.fire( 'pointerdown', domEventDataMock );

			expect( _getViewData( view ) ).toBe(
				'[<div class="' +
					'ck-widget ' +
					'ck-widget_selected ck-widget_with-selection-handle" contenteditable="false"' +
				'>' +
					'<div class="' +
						'ck-widget ' +
						'ck-widget_with-selection-handle" contenteditable="false"' +
					'>' +
						'<div class="ck ck-widget__selection-handle"></div>' +
						'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
					'</div>' +
					'<div class="ck-widget ck-widget_with-selection-handle" contenteditable="false">' +
						'<div class="ck ck-widget__selection-handle"></div>' +
						'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
					'</div>' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>]'
			);
		} );

		it( 'should select a proper widget if they are nested and multiplied', () => {
			_setModelData( model,
				'<widget></widget>' +
				'<widget>' +
					'<widget></widget>' +
					'<widget></widget>' +
				'</widget>' +
				'<widget></widget>'
			);

			const viewWidgetSelectionHandle = viewDocument.getRoot().getChild( 1 );

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( viewWidgetSelectionHandle ),
				isPrimary: true,
				preventDefault: vi.fn()
			} );

			viewDocument.fire( 'pointerdown', domEventDataMock );

			expect( _getViewData( view ) ).toBe(
				'<div class="ck-widget ck-widget_with-selection-handle" ' +
				'contenteditable="false">' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>' +
				'[<div class="' +
					'ck-widget ' +
					'ck-widget_selected ck-widget_with-selection-handle" contenteditable="false"' +
				'>' +
					'<div ' +
					'class="ck-widget ck-widget_with-selection-handle" ' +
					'contenteditable="false">' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>' +
					'<div class="ck-widget ck-widget_with-selection-handle" ' +
					'contenteditable="false">' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>]' +
					'<div ' +
					'class="ck-widget ck-widget_with-selection-handle" ' +
					'contenteditable="false">' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>'
			);
		} );

		it( 'works fine with a widget that contains more children', () => {
			_setModelData( model,
				'<widget>' +
					'<nested>foo bar</nested>' +
					'<widget></widget>' +
				'</widget>'
			);

			const viewWidgetSelectionHandle = viewDocument.getRoot().getChild( 0 );

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( viewWidgetSelectionHandle ),
				isPrimary: true,
				preventDefault: vi.fn()
			} );

			viewDocument.fire( 'pointerdown', domEventDataMock );

			expect( _getViewData( view ) ).toBe(
				'[<div class="' +
					'ck-widget ' +
					'ck-widget_selected ck-widget_with-selection-handle" contenteditable="false"' +
				'>' +
					'<figcaption contenteditable="true">foo bar</figcaption>' +
					'<div class="ck-widget ck-widget_with-selection-handle" contenteditable="false">' +
						'<div class="ck ck-widget__selection-handle"></div>' +
						'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
					'</div>' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>]'
			);
		} );

		it( 'should select a proper widget for more complex structures', () => {
			_setModelData( model,
				'<widget>' +
					'<widget></widget>' +
					'<widget>' +
						'<widget></widget>' +
					'</widget>' +
				'</widget>'
			);

			const viewWidgetSelectionHandle = viewDocument.getRoot().getChild( 0 ).getChild( 1 );

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( viewWidgetSelectionHandle ),
				isPrimary: true,
				preventDefault: vi.fn()
			} );

			viewDocument.fire( 'pointerdown', domEventDataMock );

			expect( _getViewData( view ) ).toBe(
				'<div class="' +
					'ck-widget ' +
					'ck-widget_with-selection-handle" contenteditable="false"' +
				'>' +
					'<div class="' +
						'ck-widget ' +
						'ck-widget_with-selection-handle" contenteditable="false"' +
					'>' +
						'<div class="ck ck-widget__selection-handle"></div>' +
						'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
					'</div>' +
					'[<div class="' +
						'ck-widget ' +
						'ck-widget_selected ck-widget_with-selection-handle" contenteditable="false"' +
					'>' +
						'<div class="ck-widget ck-widget_with-selection-handle" contenteditable="false">' +
							'<div class="ck ck-widget__selection-handle"></div>' +
							'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
						'</div>' +
						'<div class="ck ck-widget__selection-handle"></div>' +
						'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
					'</div>]' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>'
			);
		} );

		it( 'should select widget in editable', () => {
			model.schema.extend( 'widget', { allowIn: 'nested' } );

			_setModelData( model, '[]<widget><nested><widget></widget></nested></widget>' );

			const widgetInEditable = viewDocument.getRoot().getChild( 0 ).getChild( 0 ).getChild( 0 );

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target: view.domConverter.mapViewToDom( widgetInEditable ),
				isPrimary: true,
				preventDefault: vi.fn()
			} );

			viewDocument.fire( 'pointerdown', domEventDataMock );

			expect( _getViewData( view ) ).toBe(
				'<div class="' +
					'ck-widget ' +
					'ck-widget_with-selection-handle" contenteditable="false"' +
				'>' +
					'<figcaption contenteditable="true">[' +
						'<div class="' +
							'ck-widget ' +
							'ck-widget_selected ck-widget_with-selection-handle" contenteditable="false"' +
						'>' +
							'<div class="ck ck-widget__selection-handle"></div>' +
							'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
						'</div>]' +
					'</figcaption>' +
					'<div class="ck ck-widget__selection-handle"></div>' +
					'<div class="ck ck-reset_all ck-widget__type-around"></div>' +
				'</div>'
			);
		} );

		it( 'should show the selection handle only for selected widget if widgets are nested', () => {
			_setModelData( model, '<widget><widget></widget><widget></widget></widget>' );

			// The top-outer widget.
			const viewWidgetSelectionHandle = viewDocument.getRoot().getChild( 0 );

			const target = view.domConverter.mapViewToDom( viewWidgetSelectionHandle );

			const domEventDataMock = new ViewDocumentDomEventData( view, {
				target,
				isPrimary: true,
				preventDefault: vi.fn()
			} );

			viewDocument.fire( 'pointerdown', domEventDataMock );

			// Get all selection handles for all widgets nested inside the top-most one.
			const selectionHandles = target.querySelectorAll( ':scope .ck-widget .ck-widget__selection-handle' );

			for ( const selectionHandle of selectionHandles ) {
				const opacity = window.getComputedStyle( selectionHandle ).getPropertyValue( 'opacity' );

				expect( opacity ).toBe( '0' );
			}
		} );
	} );
} );

function stubCaretPositionAt( domNode, offset ) {
	const domDocument = domNode.ownerDocument;

	if ( domDocument.caretPositionFromPoint ) {
		vi.spyOn( domDocument, 'caretPositionFromPoint' ).mockReturnValue( { offsetNode: domNode, offset } );
	}

	vi.spyOn( domDocument, 'caretRangeFromPoint' ).mockImplementation( () => {
		const domRange = domDocument.createRange();

		domRange.setStart( domNode, offset );
		domRange.collapse( true );

		return domRange;
	} );
}

function stubCaretFromPoint( domDocument, offsetNode = null ) {
	if ( domDocument.caretPositionFromPoint ) {
		vi
			.spyOn( domDocument, 'caretPositionFromPoint' )
			.mockReturnValue( offsetNode ? { offsetNode, offset: 0 } : null );
	}

	vi
		.spyOn( domDocument, 'caretRangeFromPoint' )
		.mockReturnValue( offsetNode ? {} : null );
}
