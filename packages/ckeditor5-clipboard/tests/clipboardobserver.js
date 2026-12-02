/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { ClipboardObserver } from '../src/clipboardobserver.js';

import { EditingView, FocusObserver, ViewDataTransfer, ViewDowncastWriter } from '@ckeditor/ckeditor5-engine';
import { createViewRoot } from '@ckeditor/ckeditor5-engine/tests/view/_utils/createroot.js';

describe( 'ClipboardObserver', () => {
	let view, doc, writer, observer, root, el, range, eventSpy, preventDefaultSpy, stopPropagationSpy, mockedDomDataTransferFilesSpy;

	beforeEach( () => {
		view = new EditingView();
		doc = view.document;
		writer = new ViewDowncastWriter( doc );
		root = createViewRoot( doc );

		// Create view and DOM structures.
		el = writer.createContainerElement( 'p' );
		writer.insert( writer.createPositionAt( root, 0 ), el );
		view.domConverter.viewToDom( root, { withChildren: true, bind: true } );

		doc.selection._setTo( el, 0 );
		range = writer.createRange( writer.createPositionAt( root, 1 ) );
		// Just making sure that the following tests will check anything.
		// eslint-disable-next-line vitest/no-standalone-expect
		expect( range.isEqual( doc.selection.getFirstRange() ) ).toBe( false );

		observer = view.addObserver( ClipboardObserver );

		eventSpy = vi.fn();
		preventDefaultSpy = vi.fn();
		stopPropagationSpy = vi.fn();
	} );

	it( 'should define domEventType', () => {
		expect( observer.domEventType ).toEqual(
			[ 'paste', 'copy', 'cut', 'drop', 'dragover', 'dragstart', 'dragend', 'dragenter', 'dragleave' ]
		);
	} );

	describe( 'paste event', () => {
		it( 'should be fired with the right event data', () => {
			const dataTransfer = mockDomDataTransfer();
			const targetElement = mockDomTargetElement( {} );

			doc.on( 'paste', eventSpy );

			observer.onDomEvent( {
				type: 'paste',
				target: targetElement,
				clipboardData: dataTransfer,
				preventDefault: preventDefaultSpy
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];

			expect( data.domTarget ).toBe( targetElement );

			expect( data.dataTransfer ).toBeInstanceOf( ViewDataTransfer );
			expect( data.dataTransfer.getData( 'x/y' ) ).toBe( 'foo:x/y' );

			expect( preventDefaultSpy ).toHaveBeenCalledOnce();
			expect( mockedDomDataTransferFilesSpy ).toHaveBeenCalledOnce();
		} );
	} );

	describe( 'drop event', () => {
		it( 'should be fired with the right event data - basics', () => {
			const dataTransfer = mockDomDataTransfer();
			const targetElement = mockDomTargetElement( {} );

			doc.on( 'drop', eventSpy );

			observer.onDomEvent( {
				type: 'drop',
				target: targetElement,
				dataTransfer,
				preventDefault: preventDefaultSpy
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];

			expect( data.domTarget ).toBe( targetElement );

			expect( data.dataTransfer ).toBeInstanceOf( ViewDataTransfer );
			expect( data.dataTransfer.getData( 'x/y' ) ).toBe( 'foo:x/y' );

			expect( data.dropRange ).toBeNull();

			expect( preventDefaultSpy ).toHaveBeenCalledOnce();
			expect( mockedDomDataTransferFilesSpy ).toHaveBeenCalledOnce();
		} );

		it( 'should be fired with the right event data – dropRange (when no info about it in the drop event)', () => {
			const dataTransfer = mockDomDataTransfer();
			const targetElement = mockDomTargetElement( {} );

			doc.on( 'drop', eventSpy );

			observer.onDomEvent( {
				type: 'drop',
				target: targetElement,
				dataTransfer,
				preventDefault() {}
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];

			expect( data.dropRange ).toBeNull();
		} );

		it( 'should be fired with the right event data – dropRange (when document.caretRangeFromPoint present)', () => {
			let caretRangeFromPointCalledWith;

			const domRange = view.domConverter.viewRangeToDom( range );
			const dataTransfer = mockDomDataTransfer();
			const targetElement = mockDomTargetElement( {
				caretRangeFromPoint( x, y ) {
					caretRangeFromPointCalledWith = [ x, y ];

					return domRange;
				}
			} );

			doc.on( 'drop', eventSpy );

			observer.onDomEvent( {
				type: 'drop',
				target: targetElement,
				dataTransfer,
				clientX: 10,
				clientY: 20,
				preventDefault() {}
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];

			expect( data.dropRange.isEqual( range ) ).toBe( true );
			expect( caretRangeFromPointCalledWith ).toEqual( [ 10, 20 ] );
		} );

		it( 'should be fired with the right event data – dropRange (when evt.rangeParent|Offset present)', () => {
			const domRange = view.domConverter.viewRangeToDom( range );
			const dataTransfer = mockDomDataTransfer();
			const targetElement = mockDomTargetElement( {
				createRange() {
					return document.createRange();
				}
			} );

			doc.on( 'drop', eventSpy );

			observer.onDomEvent( {
				type: 'drop',
				target: targetElement,
				dataTransfer,
				rangeParent: domRange.startContainer,
				rangeOffset: domRange.startOffset,
				preventDefault() {}
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];

			expect( data.dropRange.isEqual( range ) ).toBe( true );
		} );
	} );

	describe( 'clipboardInput event', () => {
		it( 'should be fired on paste', () => {
			const dataTransfer = new ViewDataTransfer( mockDomDataTransfer() );
			const normalPrioritySpy = vi.fn();

			doc.on( 'clipboardInput', eventSpy );
			doc.on( 'paste', normalPrioritySpy );

			doc.fire( 'paste', {
				dataTransfer,
				preventDefault: preventDefaultSpy
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();
			expect( preventDefaultSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];
			expect( data.dataTransfer ).toBe( dataTransfer );

			expect( data.targetRanges ).toBeNull();

			expect( normalPrioritySpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( eventSpy.mock.invocationCallOrder[ 0 ] );
		} );

		it( 'should be fired on drop', () => {
			const dataTransfer = new ViewDataTransfer( mockDomDataTransfer() );
			const normalPrioritySpy = vi.fn();

			doc.on( 'clipboardInput', eventSpy );
			doc.on( 'drop', normalPrioritySpy );

			doc.fire( 'drop', {
				dataTransfer,
				preventDefault: preventDefaultSpy,
				dropRange: range
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();
			expect( preventDefaultSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];
			expect( data.dataTransfer ).toBe( dataTransfer );

			expect( data.targetRanges ).toHaveLength( 1 );
			expect( data.targetRanges[ 0 ].isEqual( range ) ).toBe( true );

			expect( normalPrioritySpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( eventSpy.mock.invocationCallOrder[ 0 ] );
		} );

		// https://github.com/ckeditor/ckeditor5-upload/issues/92
		it( 'should stop propagation of the original event if handled by the editor', () => {
			const dataTransfer = new ViewDataTransfer( mockDomDataTransfer() );

			doc.fire( 'drop', {
				dataTransfer,
				preventDefault: preventDefaultSpy,
				stopPropagation: stopPropagationSpy,
				dropRange: range
			} );

			expect( stopPropagationSpy ).not.toHaveBeenCalled();

			doc.on( 'clipboardInput', evt => {
				// E.g. some feature handled the input.
				evt.stop();
			} );

			doc.fire( 'drop', {
				dataTransfer,
				preventDefault: preventDefaultSpy,
				stopPropagation: stopPropagationSpy,
				dropRange: range
			} );

			expect( stopPropagationSpy ).toHaveBeenCalledOnce();
		} );
	} );

	describe( 'dragging event', () => {
		it( 'should be fired on dragover', () => {
			const dataTransfer = new ViewDataTransfer( mockDomDataTransfer() );
			const normalPrioritySpy = vi.fn();

			doc.on( 'dragging', eventSpy );
			doc.on( 'dragover', normalPrioritySpy );

			doc.fire( 'dragover', {
				dataTransfer,
				preventDefault: preventDefaultSpy,
				dropRange: range
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();
			expect( preventDefaultSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];
			expect( data.dataTransfer ).toBe( dataTransfer );

			expect( data.targetRanges ).toHaveLength( 1 );
			expect( data.targetRanges[ 0 ].isEqual( range ) ).toBe( true );

			expect( normalPrioritySpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( eventSpy.mock.invocationCallOrder[ 0 ] );
		} );

		// https://github.com/ckeditor/ckeditor5/issues/13366
		it( 'should not fall back to the URI list nor access native DataTransfer files on dragover', () => {
			const filesSpy = vi.fn();
			const dataTransfer = {
				get files() {
					filesSpy();
					return [];
				},
				getData( type ) {
					return type == 'text/uri-list' ? 'file:///home/user/document.pdf' : '';
				}
			};

			doc.on( 'dragging', eventSpy );

			observer.onDomEvent( {
				type: 'dragover',
				target: mockDomTargetElement( {} ),
				dataTransfer,
				preventDefault: preventDefaultSpy
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();
			expect( eventSpy.mock.calls[ 0 ][ 1 ].content ).toBe( '' );
			expect( filesSpy ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'dragover event', () => {
		it( 'should fire when a file is dragging over the document', () => {
			const targetElement = mockDomTargetElement( {} );
			const dataTransfer = mockDomDataTransfer();

			doc.on( 'dragover', eventSpy );

			observer.onDomEvent( {
				type: 'dragover',
				target: targetElement,
				dataTransfer,
				preventDefault: preventDefaultSpy,
				stopPropagation: stopPropagationSpy
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();
			expect( preventDefaultSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];

			expect( data.document ).toBe( doc );
			expect( data.domTarget ).toBe( targetElement );
			expect( data.domEvent.type ).toBe( 'dragover' );
			expect( data.dataTransfer.files ).toEqual( dataTransfer.files );
		} );

		// https://github.com/ckeditor/ckeditor5/issues/13366
		it( 'should not access native DataTransfer files if not needed', () => {
			const dataTransfer = mockDomDataTransfer();
			const targetElement = mockDomTargetElement( {} );

			doc.on( 'dragover', eventSpy );

			observer.onDomEvent( {
				type: 'dragover',
				target: targetElement,
				dataTransfer,
				preventDefault: preventDefaultSpy
			} );

			expect( eventSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];

			expect( data.domTarget ).toBe( targetElement );

			expect( data.dataTransfer ).toBeInstanceOf( ViewDataTransfer );
			expect( data.dataTransfer.getData( 'x/y' ) ).toBe( 'foo:x/y' );

			expect( data.dropRange ).toBeNull();

			expect( preventDefaultSpy ).toHaveBeenCalledOnce();
			expect( mockedDomDataTransferFilesSpy ).not.toHaveBeenCalled();
		} );
	} );

	// https://github.com/ckeditor/ckeditor5/issues/10527
	describe( 'beforeinput event of the insertFromPaste type', () => {
		let domRoot, domEvent;

		beforeEach( () => {
			domRoot = view.domConverter.mapViewToDom( root );
			document.body.appendChild( domRoot );
			domRoot.contentEditable = 'true';
			domRoot.focus();

			domEvent = {
				type: 'beforeinput',
				target: domRoot,
				defaultPrevented: false,
				preventDefault: preventDefaultSpy
			};

			doc.on( 'paste', eventSpy );
		} );

		afterEach( () => {
			domRoot.remove();
		} );

		function fireBeforeInput( { inputType = 'insertFromPaste', dataTransfer = null } = {} ) {
			doc.fire( 'beforeinput', {
				inputType,
				dataTransfer,
				domEvent,
				targetRanges: [],
				preventDefault: preventDefaultSpy
			} );
		}

		function getPasteBin() {
			return domRoot.nextElementSibling;
		}

		function wait() {
			return new Promise( resolve => setTimeout( resolve ) );
		}

		it( 'should fire the paste event with the data transfer of the beforeinput event if it carries data', () => {
			const nativeDataTransfer = new DataTransfer();

			nativeDataTransfer.setData( 'text/plain', 'foo' );

			const dataTransfer = new ViewDataTransfer( nativeDataTransfer );

			fireBeforeInput( { dataTransfer } );

			expect( eventSpy ).toHaveBeenCalledOnce();
			expect( eventSpy.mock.calls[ 0 ][ 1 ].dataTransfer ).toBe( dataTransfer );
			expect( preventDefaultSpy ).toHaveBeenCalledOnce();
			expect( getPasteBin() ).toBeNull();
		} );

		it( 'should let the browser paste into a paste bin if the beforeinput event carries no data', () => {
			fireBeforeInput( { dataTransfer: new ViewDataTransfer( new DataTransfer() ) } );

			const pasteBin = getPasteBin();

			expect( pasteBin ).not.toBeNull();
			expect( pasteBin.dataset.ckePasteBin ).toBe( 'true' );
			expect( pasteBin.isContentEditable ).toBe( true );
			expect( document.activeElement ).toBe( pasteBin );
			expect( preventDefaultSpy ).not.toHaveBeenCalled();
			expect( eventSpy ).not.toHaveBeenCalled();
		} );

		it( 'should fire the paste event with the content the browser pasted into the paste bin', () => {
			fireBeforeInput();

			const pasteBin = getPasteBin();

			pasteBin.innerHTML = '<p>foo <b>bar</b></p>';
			pasteBin.dispatchEvent( new InputEvent( 'input', { inputType: 'insertFromPaste' } ) );

			expect( eventSpy ).toHaveBeenCalledOnce();

			const data = eventSpy.mock.calls[ 0 ][ 1 ];

			expect( data.domEvent ).toBe( domEvent );
			expect( data.dataTransfer ).toBeInstanceOf( ViewDataTransfer );
			expect( data.dataTransfer.getData( 'text/html' ) ).toBe( '<p>foo <b>bar</b></p>' );
			expect( data.dataTransfer.getData( 'text/plain' ) ).toBe( 'foo bar' );
		} );

		it( 'should remove the paste bin and restore the focus and selection before firing the paste event', () => {
			const domParagraph = domRoot.firstChild;
			const domSelection = document.getSelection();

			domSelection.collapse( domParagraph, 0 );

			doc.on( 'paste', () => {
				expect( getPasteBin() ).toBeNull();
				expect( document.activeElement ).toBe( domRoot );
				expect( domSelection.anchorNode ).toBe( domParagraph );
				expect( domSelection.anchorOffset ).toBe( 0 );
			} );

			fireBeforeInput();

			const pasteBin = getPasteBin();

			pasteBin.textContent = 'foo';
			pasteBin.dispatchEvent( new InputEvent( 'input' ) );

			expect( eventSpy ).toHaveBeenCalledOnce();
		} );

		it( 'should flush the focus observer before firing the paste event', () => {
			const flushSpy = vi.spyOn( view.getObserver( FocusObserver ), 'flush' );

			doc.on( 'paste', () => {
				expect( flushSpy ).toHaveBeenCalledOnce();
			} );

			fireBeforeInput();

			const pasteBin = getPasteBin();

			pasteBin.textContent = 'foo';
			pasteBin.dispatchEvent( new InputEvent( 'input' ) );

			expect( eventSpy ).toHaveBeenCalledOnce();
		} );

		it( 'should clean up without firing the paste event if the browser did not paste anything', async () => {
			fireBeforeInput();

			expect( getPasteBin() ).not.toBeNull();

			await wait();

			expect( getPasteBin() ).toBeNull();
			expect( document.activeElement ).toBe( domRoot );
			expect( eventSpy ).not.toHaveBeenCalled();
		} );

		it( 'should fire the paste event only once', async () => {
			fireBeforeInput();

			const pasteBin = getPasteBin();

			pasteBin.textContent = 'foo';
			pasteBin.dispatchEvent( new InputEvent( 'input' ) );

			await wait();

			expect( eventSpy ).toHaveBeenCalledOnce();
		} );

		it( 'should not handle other input types', () => {
			fireBeforeInput( { inputType: 'insertText' } );

			expect( getPasteBin() ).toBeNull();
			expect( eventSpy ).not.toHaveBeenCalled();
		} );

		it( 'should not handle the event if its default action was prevented', () => {
			domEvent.defaultPrevented = true;

			fireBeforeInput();

			expect( getPasteBin() ).toBeNull();
			expect( eventSpy ).not.toHaveBeenCalled();
		} );

		it( 'should not handle the event if the observer is disabled', () => {
			observer.disable();

			fireBeforeInput();

			expect( getPasteBin() ).toBeNull();
			expect( eventSpy ).not.toHaveBeenCalled();
		} );
	} );

	// Returns a super simple mock of HTMLElement (we use only ownerDocument from it).
	function mockDomTargetElement( documentMock ) {
		return {
			ownerDocument: documentMock
		};
	}

	function mockDomDataTransfer() {
		mockedDomDataTransferFilesSpy = vi.fn();

		return {
			get files() {
				mockedDomDataTransferFilesSpy();
				return [];
			},
			getData( type ) {
				return 'foo:' + type;
			}
		};
	}
} );
