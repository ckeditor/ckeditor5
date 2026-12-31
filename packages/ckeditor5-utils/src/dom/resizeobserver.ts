/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/resizeobserver
 */

import { getWindow } from './getwindow.js';

/**
 * A helper class which instances allow performing custom actions when native DOM elements are resized.
 *
 * ```ts
 * const editableElement = editor.editing.view.getDomRoot();
 *
 * const observer = new ResizeObserver( editableElement, entry => {
 * 	console.log( 'The editable element has been resized in DOM.' );
 * 	console.log( entry.target ); // -> editableElement
 * 	console.log( entry.contentRect.width ); // -> e.g. '423px'
 * } );
 * ```
 *
 * It uses the [native DOM resize observer](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver)
 * under the hood, created in the window of the observed element. A native observer does not get notifications reliably
 * for an element in another window, so an element in an iframe or in another window is observed from its own window.
 * An element observed before it is added to the document of its target window stays observed from the window of
 * the document it was created in.
 */
export class ResizeObserver {
	/**
	 * The element observed by this observer.
	 */
	private readonly _element: Element;

	/**
	 * The callback executed each time {@link #_element} is resized.
	 */
	private readonly _callback: ( entry: ResizeObserverEntry ) => void;

	/**
	 * The native observers shared across all {@link module:utils/dom/resizeobserver~ResizeObserver} instances, one for each
	 * document with an observed element.
	 *
	 * They are keyed by the document rather than by the window: an iframe keeps its window when it loads a new document,
	 * but an observer created for the old document gets no notifications for the elements of the new one.
	 */
	private static _observerInstances: Map<Document, NativeResizeObserver> | null = null;

	/**
	 * The native DOM elements observed by all {@link module:utils/dom/resizeobserver~ResizeObserver} instances, each with
	 * its callbacks and the document whose native observer observes it.
	 *
	 * The document is remembered rather than read again when the element is no longer observed, because by then
	 * the element may have been moved to another document, or the window of its document may have been closed.
	 */
	private static _observedElements: Map<Element, ObservedElementDetails> | null = null;

	/**
	 * Creates an instance of the `ResizeObserver` class.
	 *
	 * @param element A DOM element that is to be observed for resizing. Note that
	 * the element must be visible (i.e. not detached from DOM) for the observer to work. It must also be in
	 * the document of its target window, as it is observed from the window of its document.
	 * @param callback A function called when the observed element was resized. It passes
	 * the [`ResizeObserverEntry`](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserverEntry)
	 * object with information about the resize event.
	 */
	constructor( element: Element, callback: ( entry: ResizeObserverEntry ) => void ) {
		this._element = element;
		this._callback = callback;

		ResizeObserver._addElementCallback( element, callback );
	}

	/**
	 * The element observed by this observer.
	 */
	public get element(): Element {
		return this._element;
	}

	/**
	 * Destroys the observer which disables the `callback` passed to the {@link #constructor}.
	 */
	public destroy(): void {
		ResizeObserver._deleteElementCallback( this._element, this._callback );
	}

	/**
	 * Registers a new resize callback for the DOM element and observes the element with the native observer of its original
	 * document.
	 */
	private static _addElementCallback( element: Element, callback: ( entry: ResizeObserverEntry ) => void ): void {
		if ( !ResizeObserver._observedElements ) {
			ResizeObserver._observedElements = new Map();
		}

		let details = ResizeObserver._observedElements.get( element );

		if ( !details ) {
			details = { originalDocument: element.ownerDocument, callbacks: new Set() };
			ResizeObserver._observedElements.set( element, details );
		}

		details.callbacks.add( callback );

		// **Note**: For the maximum performance, this class ensures only a single instance of the native
		// observer is used for each document, no matter how many instances of this class were created.
		ResizeObserver._getObserver( details.originalDocument ).observe( element );
	}

	/**
	 * Removes a resize callback from the DOM element. If no callbacks are left for the element, it removes the element
	 * from the native observer, and releases the native observer if it observes no other element.
	 */
	private static _deleteElementCallback( element: Element, callback: ( entry: ResizeObserverEntry ) => void ): void {
		// Check if the element is observed first in case someone called destroy() twice.
		const details = ResizeObserver._observedElements?.get( element );

		if ( !details ) {
			return;
		}

		details.callbacks.delete( callback );

		if ( details.callbacks.size ) {
			return;
		}

		const { originalDocument } = details;

		ResizeObserver._observedElements!.delete( element );
		ResizeObserver._observerInstances?.get( originalDocument )?.unobserve( element );

		// Release the observer of a document with no observed elements left, so that the document, and its window,
		// are not kept alive by it.
		if ( !ResizeObserver._isDocumentObserved( originalDocument ) ) {
			ResizeObserver._observerInstances?.delete( originalDocument );
		}
	}

	/**
	 * Checks whether any observed element is observed by the native observer of the given document.
	 */
	private static _isDocumentObserved( domDocument: Document ): boolean {
		for ( const details of ResizeObserver._observedElements!.values() ) {
			if ( details.originalDocument == domDocument ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Returns the native observer of the given document, shared across all `ResizeObserver` instances. Creates it first
	 * if needed.
	 */
	private static _getObserver( domDocument: Document ): NativeResizeObserver {
		if ( !ResizeObserver._observerInstances ) {
			ResizeObserver._observerInstances = new Map();
		}

		let observer = ResizeObserver._observerInstances.get( domDocument );

		if ( !observer ) {
			observer = ResizeObserver._createObserver( domDocument );
			ResizeObserver._observerInstances.set( domDocument, observer );
		}

		return observer;
	}

	/**
	 * Creates a native observer in the window of the given document. It executes the callbacks of each resized element.
	 */
	private static _createObserver( domDocument: Document ): NativeResizeObserver {
		const domWindow = getWindow( domDocument );

		return new domWindow.ResizeObserver( entries => {
			for ( const entry of entries ) {
				const details = ResizeObserver._observedElements?.get( entry.target );

				if ( details ) {
					for ( const callback of details.callbacks ) {
						callback( entry );
					}
				}
			}
		} );
	}
}

type NativeResizeObserver = InstanceType<typeof globalThis.ResizeObserver>;

/**
 * The details of an observed DOM element: its resize callbacks and its owner document at the time it was first observed,
 * whose native observer observes it.
 */
interface ObservedElementDetails {

	/**
	 * The owner document of the element at the time it was first observed. The native observer of this document observes
	 * the element, even if the element was moved to another document since.
	 */
	originalDocument: Document;

	/**
	 * The callbacks executed each time the element is resized.
	 */
	callbacks: Set<( entry: ResizeObserverEntry ) => void>;
}
