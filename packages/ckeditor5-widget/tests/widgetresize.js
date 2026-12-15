/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach, aroundEach } from 'vitest';
import { WidgetResize } from '../src/widgetresize.js';

// ClassicTestEditor can't be used, as it doesn't handle the focus, which is needed to test resizer visual cues.
import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { ArticlePluginSet } from '@ckeditor/ckeditor5-core/tests/_utils/articlepluginset.js';

import { toWidget } from '../src/utils.js';
import { _setModelData, _getViewData } from '@ckeditor/ckeditor5-engine';

import { resizerMouseSimulator, focusEditor, getHandleCenterPoint, getWidgetDomParts } from './widgetresize/_utils/utils.js';

describe( 'WidgetResize', () => {
	let editor, editorElement, widget, commitStub;
	const INITIAL_WIDGET_WIDTH = '25%';

	beforeEach( async () => {
		editorElement = createEditorElement();
		editor = await createEditor( editorElement );

		_setModelData( editor.model, '[<widget></widget>]' );

		await focusEditor( editor );

		widget = editor.editing.view.document.getRoot().getChild( 0 );

		// It's crucial to have a precisely defined editor size for this test suite.
		editor.editing.view.change( writer => {
			const viewEditableRoot = editor.editing.view.document.getRoot();
			writer.setAttribute( 'style', 'width: 400px; padding: 0px; overflow: hidden', viewEditableRoot );
		} );

		commitStub = vi.fn();

		vi.spyOn( WidgetResize.prototype, '_mouseDownListener' );
		vi.spyOn( WidgetResize.prototype, '_mouseMoveListener' );
		vi.spyOn( WidgetResize.prototype, '_mouseUpListener' );
	} );

	afterEach( () => {
		editorElement.remove();

		if ( editor ) {
			return editor.destroy();
		}
	} );

	describe( 'plugin', () => {
		it( 'is loaded', () => {
			expect( editor.plugins.get( WidgetResize ) ).toBeInstanceOf( WidgetResize );
		} );

		it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
			expect( WidgetResize.isOfficialPlugin ).toBe( true );
		} );

		it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
			expect( WidgetResize.isPremiumPlugin ).toBe( false );
		} );
	} );

	describe( 'mouse listeners', () => {
		beforeEach( () => {
			createResizer();
		} );

		it( 'don\'t break when called with unexpected element', () => {
			const unrelatedElement = document.createElement( 'div' );

			expect( () => {
				editor.plugins.get( WidgetResize )._mouseDownListener( {}, {
					domTarget: unrelatedElement,
					preventDefault: vi.fn()
				} );
			} ).not.toThrow();
		} );

		it( 'passes new width to the options.onCommit()', () => {
			const usedResizer = 'top-right';
			const domParts = getWidgetDomParts( editor, widget, usedResizer );
			const initialPointerPosition = getHandleCenterPoint( domParts.widget, usedResizer );
			const finalPointerPosition = initialPointerPosition.clone().moveBy( 20, 0 );

			resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, finalPointerPosition );

			expect( commitStub.mock.calls.length ).toBe( 1 );
			expect( commitStub ).toHaveBeenCalledWith( '120px' );
		} );

		it( 'are detached when plugin is destroyed', async () => {
			await editor.destroy();
			const plugin = editor.plugins.get( WidgetResize );
			editor = null;

			const event = new Event( 'mousedown', { bubbles: true } );
			document.body.dispatchEvent( event );

			// Ensure nothing got called.
			expect( plugin._mouseDownListener.mock.calls.length ).toBe( 0 );
		} );

		it( 'nothing bad happens if activeResizer got unset', () => {
			createResizer( {
				isCentered: () => true
			} );

			const usedResizer = 'top-right';
			const domParts = getWidgetDomParts( editor, widget, usedResizer );
			const initialPointerPosition = getHandleCenterPoint( domParts.widget, usedResizer );

			editor.plugins.get( WidgetResize )._getResizerByHandle = vi.fn().mockReturnValue( null );

			expect( () => {
				resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, initialPointerPosition );
			} ).not.toThrow();
		} );

		it( 'stops the event after starting resizing', () => {
			const stopSpy = vi.fn();

			const domParts = getWidgetDomParts( editor, widget, 'top-right' );

			resizerMouseSimulator.down( editor, domParts.resizeHandle, { stop: stopSpy } );

			expect( stopSpy.mock.calls.length > 0 ).toBe( true );
		} );

		it( 'prevents default action after starting resizing', () => {
			const preventDefaultSpy = vi.fn();

			const domParts = getWidgetDomParts( editor, widget, 'top-right' );

			resizerMouseSimulator.down( editor, domParts.resizeHandle, { preventDefault: preventDefaultSpy } );

			expect( preventDefaultSpy.mock.calls.length > 0 ).toBe( true );
		} );
	} );

	describe( 'redrawSelectedResizer()', () => {
		beforeEach( () => {
			createResizer();
		} );

		it( 'should redraw the selected resizer', () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );
			const selectedResizer = widgetResizePlugin.selectedResizer;
			const spy = vi.spyOn( selectedResizer, 'redraw' );

			selectedResizer.isVisible = true;

			widgetResizePlugin.redrawSelectedResizer();

			expect( spy.mock.calls.length > 0 ).toBe( true );
		} );

		it( 'should not redraw the selected resizer if it is not visible', () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );
			const selectedResizer = widgetResizePlugin.selectedResizer;
			const spy = vi.spyOn( selectedResizer, 'redraw' );

			selectedResizer.isVisible = false;

			widgetResizePlugin.redrawSelectedResizer();

			expect( spy.mock.calls.length > 0 ).toBe( false );
		} );

		it( 'should not crash if there is no selected resizer', () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );
			widgetResizePlugin.selectedResizer = null;

			expect( () => {
				widgetResizePlugin.redrawSelectedResizer();
			} ).not.toThrow();
		} );
	} );

	describe( 'redrawing the resizer', () => {
		aroundEach( async runTest => {
			vi.useFakeTimers();
			// Let focusEditor() finish during the shared editor setup.
			vi.setTimerTickMode( 'nextTimerAsync' );

			try {
				await runTest();
			} finally {
				vi.useRealTimers();
			}
		} );

		beforeEach( () => {
			vi.setTimerTickMode( 'manual' );
			createResizer();
			vi.advanceTimersByTime( 200 );
		} );

		it( 'should redraw the resizer after editor ui update', () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );
			const spy = vi.spyOn( widgetResizePlugin, 'redrawSelectedResizer' );

			editor.ui.fire( 'update' );
			vi.advanceTimersByTime( 200 );

			expect( spy ).toHaveBeenCalled();
		} );

		it( 'should redraw the resizer after window resize', () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );
			const spy = vi.spyOn( widgetResizePlugin, 'redrawSelectedResizer' );

			window.dispatchEvent( new Event( 'resize' ) );
			vi.advanceTimersByTime( 200 );

			expect( spy ).toHaveBeenCalled();
		} );
	} );

	describe( 'selectability', () => {
		let resizer;

		beforeEach( () => {
			resizer = createResizer();
		} );

		it( 'deselect() should properly deselected currently selected resizer', () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );
			const selectedResizer = widgetResizePlugin.selectedResizer;

			expect( selectedResizer ).not.toBeNull();
			expect( selectedResizer.isSelected ).toBe( true );

			widgetResizePlugin.deselect();

			expect( widgetResizePlugin.selectedResizer ).toBeNull();
			expect( selectedResizer.isSelected ).toBe( false );
		} );

		it( 'select() should properly set selected resizer', () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );

			widgetResizePlugin.deselect();
			widgetResizePlugin.select( resizer );

			expect( widgetResizePlugin.selectedResizer ).toBe( resizer );
			expect( resizer.isSelected ).toBe( true );
		} );

		it( 'select() should deselect current resizer if different resizer is selected', () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );
			const otherResizer = createResizer();

			widgetResizePlugin.select( resizer );
			widgetResizePlugin.select( otherResizer );

			expect( resizer.isSelected ).toBe( false );
		} );

		it( 'should deselect and select resizer when view element with attached resizer is selected and deselected', () => {
			const view = editor.editing.view;
			const widgetResizePlugin = editor.plugins.get( WidgetResize );

			vi.spyOn( widgetResizePlugin, 'select' );
			vi.spyOn( widgetResizePlugin, 'deselect' );

			view.change( writer => {
				writer.setSelection( null );
			} );

			expect( widgetResizePlugin.deselect.mock.calls.length ).toBe( 1 );
			expect( widgetResizePlugin.select.mock.calls.length > 0 ).toBe( false );

			view.change( writer => {
				writer.setSelection( widget, 'on' );
			} );

			expect( widgetResizePlugin.select ).toHaveBeenCalledWith( resizer );

			widgetResizePlugin.deselect.mockClear();
			widgetResizePlugin.select.mockClear();

			view.change( writer => {
				writer.setSelection( null );
			} );

			expect( widgetResizePlugin.deselect.mock.calls.length ).toBe( 1 );
			expect( widgetResizePlugin.select.mock.calls.length > 0 ).toBe( false );
		} );

		it( 'should not select resizer after attaching when selection was not on resizer', async () => {
			const widgetResizePlugin = editor.plugins.get( WidgetResize );
			const spy = vi.spyOn( widgetResizePlugin, 'select' );
			const view = editor.editing.view;

			view.change( writer => {
				writer.setSelection( null );
			} );
			widgetResizePlugin.attachTo( gerResizerOptions( editor ) );

			expect( spy.mock.calls.length > 0 ).toBe( false );
		} );
	} );

	describe( 'integration (pixels)', () => {
		describe( 'aligned widget', () => {
			beforeEach( () => {
				createResizer();
			} );

			it( 'properly sets the state for subsequent resizes', () => {
				const usedResizer = 'top-right';
				const domParts = getWidgetDomParts( editor, widget, usedResizer );
				const initialPointerPosition = getHandleCenterPoint( domParts.widget, usedResizer );

				const intermediatePointerPosition = initialPointerPosition.clone().moveBy( 50, 0 );
				resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, intermediatePointerPosition );
				expect( commitStub ).toHaveBeenNthCalledWith( 1, '150px' );

				const finalPointerPosition = intermediatePointerPosition.clone().moveBy( 50, 0 );
				resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, finalPointerPosition );
				expect( commitStub ).toHaveBeenNthCalledWith( 2, '200px' );

				expect( commitStub.mock.calls.length ).toBe( 2 );
			} );

			it( 'shrinks correctly with left-bottom handler', expectResize( {
				usedHandle: 'bottom-left',
				movePointerBy: { x: 20, y: -10 },
				expectedWidth: '80px'
			} ) );

			it( 'shrinks correctly with right-bottom handler', expectResize( {
				usedHandle: 'bottom-right',
				movePointerBy: { x: -20, y: -10 },
				expectedWidth: '80px'
			} ) );

			it( 'shrinks correctly with left-top handler', expectResize( {
				usedHandle: 'top-left',
				movePointerBy: { x: 20, y: 10 },
				expectedWidth: '80px'
			} ) );

			it( 'shrinks correctly with right-top handler', expectResize( {
				usedHandle: 'top-right',
				movePointerBy: { x: -20, y: 10 },
				expectedWidth: '80px'
			} ) );

			it( 'enlarges correctly with left-bottom handler', expectResize( {
				usedHandle: 'bottom-left',
				movePointerBy: { x: -10, y: 10 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with right-bottom handler', expectResize( {
				usedHandle: 'bottom-right',
				movePointerBy: { x: 10, y: 10 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with right-bottom handler, y axis only', expectResize( {
				usedHandle: 'bottom-right',
				movePointerBy: { x: 0, y: 20 },
				expectedWidth: '140px'
			} ) );

			it( 'enlarges correctly with right-bottom handler, x axis only', expectResize( {
				usedHandle: 'bottom-right',
				movePointerBy: { x: 40, y: 0 },
				expectedWidth: '140px'
			} ) );

			it( 'enlarges correctly with left-top handler', expectResize( {
				usedHandle: 'top-left',
				movePointerBy: { x: -20, y: -10 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with right-top handler', expectResize( {
				usedHandle: 'top-right',
				movePointerBy: { x: 20, y: 10 },
				expectedWidth: '120px'
			} ) );
		} );

		describe( 'centered widget', () => {
			beforeEach( () => {
				createResizer( {
					isCentered: () => true
				} );
			} );

			it( 'shrinks correctly with left-bottom handler', expectResize( {
				usedHandle: 'bottom-left',
				movePointerBy: { x: 10, y: -10 },
				expectedWidth: '80px'
			} ) );

			it( 'shrinks correctly with right-bottom handler', expectResize( {
				usedHandle: 'bottom-right',
				movePointerBy: { x: -10, y: -10 },
				expectedWidth: '80px'
			} ) );

			it( 'enlarges correctly with right-bottom handler, x axis only', expectResize( {
				usedHandle: 'bottom-right',
				movePointerBy: { x: 10, y: 0 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with right-bottom handler, y axis only', expectResize( {
				usedHandle: 'bottom-right',
				movePointerBy: { x: 0, y: 10 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with left-bottom handler, x axis only', expectResize( {
				usedHandle: 'bottom-left',
				movePointerBy: { x: -10, y: 0 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with left-bottom handler, y axis only', expectResize( {
				usedHandle: 'bottom-left',
				movePointerBy: { x: 0, y: 10 },
				expectedWidth: '120px'
			} ) );

			// --- top handlers ---

			it( 'enlarges correctly with left-top handler', expectResize( {
				usedHandle: 'top-left',
				movePointerBy: { x: -10, y: -10 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with left-top handler, y axis only', expectResize( {
				usedHandle: 'top-left',
				movePointerBy: { x: 0, y: -10 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with right-top handler', expectResize( {
				usedHandle: 'top-right',
				movePointerBy: { x: 10, y: -10 },
				expectedWidth: '120px'
			} ) );

			it( 'enlarges correctly with right-top handler, y axis only', expectResize( {
				usedHandle: 'top-right',
				movePointerBy: { x: 0, y: -10 },
				expectedWidth: '120px'
			} ) );
		} );
	} );

	describe( 'integration (percents)', () => {
		describe( 'side aligned widget', () => {
			beforeEach( () => {
				createResizer( {
					unit: undefined
				} );
			} );

			it( 'properly sets the state for subsequent resizes', () => {
				const usedResizer = 'top-right';
				const domParts = getWidgetDomParts( editor, widget, usedResizer );
				const initialPointerPosition = getHandleCenterPoint( domParts.widget, usedResizer );

				const intermediatePointerPosition = initialPointerPosition.clone().moveBy( 100, 0 );
				resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, intermediatePointerPosition );
				expect( commitStub ).toHaveBeenNthCalledWith( 1, '50%' );

				const finalPointerPosition = intermediatePointerPosition.clone().moveBy( 100, 0 );
				resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, finalPointerPosition );
				expect( commitStub ).toHaveBeenNthCalledWith( 2, '75%' );

				expect( commitStub.mock.calls.length ).toBe( 2 );
			} );

			it( 'shrinks correctly with bottom-left handler', expectResize( {
				usedHandle: 'bottom-left',
				movePointerBy: { x: 10, y: -10 },
				expectedWidth: '22.5%'
			} ) );
		} );

		describe( 'centered widget', () => {
			beforeEach( () => {
				createResizer( {
					isCentered: () => true,
					unit: undefined
				} );
			} );

			it( 'shrinks correctly with bottom-left handler', expectResize( {
				usedHandle: 'bottom-left',
				movePointerBy: { x: 10, y: -10 },
				expectedWidth: '20%'
			} ) );

			it( 'enlarges correctly with bottom-right handler', expectResize( {
				usedHandle: 'bottom-right',
				movePointerBy: { x: 0, y: 5 },
				expectedWidth: '27.5%'
			} ) );

			it( 'enlarges correctly an image with unsupported width unit', () => {
				editor.editing.view.change( writer => {
					writer.setStyle( 'width', '100pt', widget );
				} );

				expectResize( {
					usedHandle: 'bottom-right',
					movePointerBy: { x: 0, y: 5 },
					expectedWidth: '36.67%'
				} )();
			} );
		} );

		it( 'doesn\'t call options.onCommit() in case of no change', () => {
			const commitStub = vi.fn();
			createResizer( {
				onCommit: commitStub
			} );

			const domParts = getWidgetDomParts( editor, widget, 'top-left' );

			resizerMouseSimulator.down( editor, domParts.resizeHandle );
			resizerMouseSimulator.up( editor );
			expect( commitStub.mock.calls.length ).toEqual( 0 );
		} );

		// Note that ultimately width should be changed, but through a model converter, not with direct view changes.
		// See https://github.com/ckeditor/ckeditor5/issues/6060.
		it( 'restores the original view width after resize is done', () => {
			createResizer();

			const usedHandle = 'bottom-right';
			const domParts = getWidgetDomParts( editor, widget, usedHandle );
			const finalPointerPosition = getHandleCenterPoint( domParts.widget, usedHandle ).moveBy( 40, 40 );

			resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, finalPointerPosition );

			expect( widget.getStyle( 'width' ) ).toBe( INITIAL_WIDGET_WIDTH );
		} );

		// Verify render count https://github.com/ckeditor/ckeditor5-widget/pull/122#issuecomment-617012777.
		it( 'renders the final result in one step', () => {
			const renderListener = vi.fn();
			const resizer = createResizer();

			const usedHandle = 'bottom-right';
			const domParts = getWidgetDomParts( editor, widget, usedHandle );
			const finalPointerPosition = getHandleCenterPoint( domParts.widget, usedHandle ).moveBy( 40, 40 );

			// Start listening on render at the last stage, to exclude rendering caused by moving the mouse.
			// Commit is triggered by mouse up and that's what interests us.
			resizer.on( 'commit', () => {
				editor.editing.view.on( 'render', renderListener );
			}, { priority: 'highest' } );

			resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, finalPointerPosition );

			expect( renderListener.mock.calls.length ).toBe( 1 );
		} );

		it( 'returns proper value when resize host is different from widget wrapper', () => {
			createResizer( {
				unit: undefined,
				getHandleHost( domWidgetElement ) {
					return domWidgetElement.querySelector( '.sub-div' );
				}
			} );

			const usedHandle = 'bottom-right';
			const pointerDifference = { x: -10, y: -10 };
			const expectedWidth = '20%';

			const domParts = getWidgetDomParts( editor, widget, usedHandle );
			const resizeHost = domParts.widget.querySelector( '.sub-div' );
			const initialPointerPosition = getHandleCenterPoint( resizeHost, usedHandle );
			const finalPointerPosition = initialPointerPosition.moveBy( pointerDifference.x, pointerDifference.y );

			resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, finalPointerPosition );
			expect( commitStub.mock.calls.length ).toEqual( 1 );
			expect( commitStub.mock.calls[ 0 ][ 0 ] ).toBe( expectedWidth );
			expect( commitStub ).toHaveBeenCalledOnce();
		} );

		it( 'doesn\'t break if the widget wrapper was removed from DOM', () => {
			const resizer = createResizer( {
				unit: undefined
			} );
			const domParts = getWidgetDomParts( editor, widget, 'bottom-right' );

			domParts.resizeWrapper.remove();

			expect( () => {
				resizer.redraw();
			} ).not.toThrow();
		} );
	} );

	describe( 'attachTo()', () => {
		let localEditorElement, localEditor;

		beforeEach( async () => {
			localEditorElement = createEditorElement();
			localEditor = await ClassicEditor.create( localEditorElement, {
				plugins: [
					ArticlePluginSet, WidgetResize, simpleWidgetPlugin
				],
				image: {
					toolbar: [ 'imageStyle:block', 'imageStyle:side' ]
				}
			} );
		} );

		afterEach( () => {
			localEditorElement.remove();
			return localEditor.destroy();
		} );

		it( 'works without WidgetToolbarRepository plugin', async () => {
			_setModelData( localEditor.model, '[<widget></widget>]' );

			expect( () => {
				localEditor.plugins.get( WidgetResize ).attachTo( gerResizerOptions( localEditor ) );
			} ).not.toThrow();
		} );

		it( 'sets the selected resizer if associated widget is already selected', async () => {
			_setModelData( localEditor.model, '[<widget></widget>]' );

			const widgetResizePlugin = localEditor.plugins.get( WidgetResize );
			const resizer = widgetResizePlugin.attachTo( gerResizerOptions( localEditor ) );

			expect( widgetResizePlugin.selectedResizer ).toEqual( resizer );
		} );

		it( 'sets the visible resizer if the associated inline widget surrounded by an attribute is already selected', async () => {
			localEditor.model.schema.register( 'inline-widget', {
				allowWhere: '$text',
				isObject: true,
				isInline: true,
				allowAttributes: [ 'attr' ]
			} );

			localEditor.model.schema.extend( '$text', {
				allowAttributes: [ 'attr' ]
			} );

			localEditor.conversion.for( 'downcast' )
				.elementToElement( {
					model: 'inline-widget',
					view: ( modelItem, { writer } ) => {
						const span = writer.createContainerElement( 'span' );

						return toWidget( span, writer );
					}
				} )
				.attributeToElement( {
					model: 'attr',
					view: ( attributeValue, { writer } ) => {
						return writer.createAttributeElement( 'attr' );
					}
				} );

			_setModelData( localEditor.model, '<paragraph>foo [<inline-widget attr="foo"></inline-widget>] bar</paragraph>' );

			expect( _getViewData( localEditor.editing.view ) ).toBe(
				'<p>' +
					'foo ' +
					'<attr>[<span class="ck-widget ck-widget_selected" contenteditable="false"></span>]</attr>' +
					' bar' +
				'</p>'
			);

			const widgetResizePlugin = localEditor.plugins.get( WidgetResize );
			const resizer = widgetResizePlugin.attachTo( {
				modelElement: localEditor.model.document.getRoot().getChild( 0 ).getChild( 1 ),
				viewElement: localEditor.editing.view.document.getRoot().getChild( 0 ).getChild( 1 ).getChild( 0 ),
				editor: localEditor,

				isCentered: () => false,
				getHandleHost: domWidgetElement => domWidgetElement,
				getResizeHost: domWidgetElement => domWidgetElement,

				onCommit: commitStub
			} );

			expect( widgetResizePlugin.selectedResizer ).toEqual( resizer );
		} );
	} );

	describe( 'init()', () => {
		// https://github.com/ckeditor/ckeditor5/issues/10156
		it( 'removes references to and destroys resizers of widget removed from the model document', () => {
			const plugin = editor.plugins.get( WidgetResize );
			const resizer = plugin.attachTo( gerResizerOptions( editor ) );
			const widgetViewElement = editor.editing.view.document.getRoot().getChild( 0 );
			const resizerDestroySpy = vi.spyOn( resizer, 'destroy' );

			expect( plugin.getResizerByViewElement( widgetViewElement ) ).toBe( resizer );
			expect( resizerDestroySpy ).not.toHaveBeenCalled();

			editor.setData( '' );

			expect( plugin.getResizerByViewElement( widgetViewElement ) ).toBeUndefined();
			expect( resizerDestroySpy ).toHaveBeenCalledOnce();
		} );

		// https://github.com/ckeditor/ckeditor5/issues/10266
		it( 'removes references to and destroys resizers of widgets moved in the model document (but re-rendered in view)', () => {
			const plugin = editor.plugins.get( WidgetResize );
			const resizer = plugin.attachTo( gerResizerOptions( editor ) );
			const widgetViewElement = editor.editing.view.document.getRoot().getChild( 0 );
			const resizerDestroySpy = vi.spyOn( resizer, 'destroy' );

			editor.model.schema.register( 'wrapperBlock', {
				allowIn: '$root',
				allowChildren: [ 'widget' ]
			} );

			editor.conversion.elementToElement( {
				model: 'wrapperBlock',
				view: 'wrapperBlock'
			} );

			editor.model.change( writer => {
				writer.setSelection( null );
			} );

			expect( plugin.getResizerByViewElement( widgetViewElement ) ).toBe( resizer );
			expect( resizerDestroySpy ).not.toHaveBeenCalled();

			editor.model.change( writer => {
				writer.wrap( writer.createRangeIn( editor.model.document.getRoot() ), 'wrapperBlock' );
			} );

			expect( plugin.getResizerByViewElement( widgetViewElement ) ).toBeUndefined();
			expect( resizerDestroySpy ).toHaveBeenCalledOnce();
		} );

		it( 'does not remove resizer when model document has been changed, but resizer is still attached', () => {
			const plugin = editor.plugins.get( WidgetResize );
			const resizer = plugin.attachTo( gerResizerOptions( editor ) );
			const widgetViewElement = editor.editing.view.document.getRoot().getChild( 0 );
			const resizerDestroySpy = vi.spyOn( resizer, 'destroy' );

			editor.model.change( writer => {
				writer.setSelection( null );
			} );

			expect( plugin.getResizerByViewElement( widgetViewElement ) ).toBe( resizer );
			expect( resizerDestroySpy ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'cancel()', () => {
		it( 'restores original view width', () => {
			const resizer = createResizer();

			const usedHandle = 'bottom-right';
			const domParts = getWidgetDomParts( editor, widget, usedHandle );
			const startingPosition = getHandleCenterPoint( domParts.widget, usedHandle ).moveBy( 100, 0 );
			const domTarget = domParts.resizeHandle;

			resizerMouseSimulator.down( editor, domTarget );
			resizerMouseSimulator.move( editor, domTarget, {
				pageX: startingPosition.x,
				pageY: startingPosition.y
			} );

			resizer.cancel();

			// Value should be restored to the initial value (https://github.com/ckeditor/ckeditor5/issues/6060).
			expect( widget.getStyle( 'width' ) ).toBe( INITIAL_WIDGET_WIDTH );
		} );
	} );

	describe( '_getResizerByHandle()', () => {
		it( 'returns properly in case of invalid handle element', () => {
			const randomElement = document.createElement( 'span' );
			const plugin = editor.plugins.get( WidgetResize );

			createResizer();

			expect( plugin._getResizerByHandle( randomElement ) ).toBeUndefined();
		} );
	} );

	/**
	 * @param {Object} options
	 * @param {String} options.usedHandle Handle that should be used for resize, e.g. 'bottom-right'.
	 * @param {Object} options.movePointerBy How much should the pointer move during the drag compared to the initial position.
	 * @param {String} options.expectedWidth
	 */
	function expectResize( options ) {
		return () => {
			options = options || {};

			const usedHandle = options.usedHandle;
			const domParts = getWidgetDomParts( editor, widget, usedHandle );
			const initialPointerPosition = getHandleCenterPoint( domParts.widget, usedHandle );
			const pointerDifference = options.movePointerBy;
			const finalPointerPosition = initialPointerPosition.moveBy( pointerDifference.x, pointerDifference.y );

			resizerMouseSimulator.dragTo( editor, domParts.resizeHandle, finalPointerPosition );
			expect( commitStub.mock.calls.length ).toEqual( 1 );
			expect( commitStub.mock.calls[ 0 ][ 0 ] ).toBe( options.expectedWidth );
			expect( commitStub ).toHaveBeenCalledOnce();
		};
	}

	function createEditor( element ) {
		return ClassicEditor
			.create( element, {
				plugins: [
					ArticlePluginSet, WidgetResize, simpleWidgetPlugin
				],
				image: {
					toolbar: [ 'imageStyle:block', 'imageStyle:side' ]
				}
			} );
	}

	function simpleWidgetPlugin( editor ) {
		editor.model.schema.register( 'widget', {
			inheritAllFrom: '$block',
			isObject: true
		} );

		editor.conversion.for( 'downcast' )
			.elementToElement( {
				model: 'widget',
				view: ( modelItem, { writer } ) => {
					const parentDiv = writer.createContainerElement( 'div' );
					writer.setStyle( 'height', '50px', parentDiv );
					writer.setStyle( 'width', '25%', parentDiv ); // It evaluates to 100px.

					const subDiv = writer.createContainerElement( 'div' );
					writer.insert( writer.createPositionAt( subDiv, 'start' ), writer.createText( 'foo' ) );
					writer.addClass( 'sub-div', subDiv );
					writer.setStyle( 'height', '20px', subDiv );
					writer.setStyle( 'width', '50px', subDiv );
					writer.insert( writer.createPositionAt( parentDiv, 'start' ), subDiv );

					return toWidget( parentDiv, writer, {
						label: 'element label'
					} );
				}
			} );
	}

	function createEditorElement() {
		const element = document.createElement( 'div' );
		document.body.appendChild( element );
		return element;
	}

	function createResizer( resizerOptions ) {
		const widgetModel = editor.model.document.getRoot().getChild( 0 );

		const defaultOptions = {
			unit: 'px',

			modelElement: widgetModel,
			viewElement: widget,
			editor,

			isCentered: () => false,
			getHandleHost( domWidgetElement ) {
				return domWidgetElement;
			},
			getResizeHost( domWidgetElement ) {
				return domWidgetElement;
			},

			onCommit: commitStub
		};

		return editor.plugins.get( WidgetResize ).attachTo( Object.assign( defaultOptions, resizerOptions ) );
	}

	function gerResizerOptions( editor ) {
		return {
			modelElement: editor.model.document.getRoot().getChild( 0 ),
			viewElement: editor.editing.view.document.getRoot().getChild( 0 ),
			editor,

			isCentered: () => false,
			getHandleHost( domWidgetElement ) {
				return domWidgetElement;
			},
			getResizeHost( domWidgetElement ) {
				return domWidgetElement;
			},

			onCommit: commitStub
		};
	}
} );
