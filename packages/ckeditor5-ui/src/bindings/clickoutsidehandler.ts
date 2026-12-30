/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module ui/bindings/clickoutsidehandler
 */

import {
	DomTargetsListener,
	isShadowRoot,
	type DomEmitter,
	type EventInfo,
	type ShadowRootRegistry,
	type ShadowRootRegistryChangeEventRootsEvent
} from '@ckeditor/ckeditor5-utils';

/**
 * Handles clicking **outside** of a specified set of elements, then fires an action.
 *
 * **Note**: Actually, the action is executed upon `mousedown`, not `click`. It prevents
 * certain issues when the user keeps holding the mouse button and the UI cannot react
 * properly.
 *
 * By default, the handler listens to the global `document` only, so it does not notice clicks in another document, such as
 * an iframe or a window opened with `window.open()`. To cover the documents that host the editor UI, pass
 * {@link module:ui/editorui/editorui~EditorUI#shadowRootRegistry `editor.ui.shadowRootRegistry`} as `options.shadowRootRegistry`.
 * The handler then listens to the global `document` and to the document of each
 * {@link module:utils/dom/shadowrootregistry~ShadowRootRegistry#getEventRoots event root} of the registry, and follows the
 * registry on its own:
 *
 * ```ts
 * clickOutsideHandler( {
 * 	emitter: formView,
 * 	activator: () => isFormVisible,
 * 	contextElements: () => [ balloon.view.element ],
 * 	callback: () => hideForm(),
 * 	shadowRootRegistry: editor.ui.shadowRootRegistry
 * } );
 * ```
 *
 * Code without access to a registry can pass `options.getEventRoots` instead, for example
 * `() => getEventRoots( view.element )`. Call the function returned by `clickOutsideHandler()` whenever these roots may
 * have changed.
 *
 * @param options Configuration options.
 * @param options.emitter The emitter to which this behavior should be added.
 * @param options.activator Function returning a `Boolean`, to determine whether the handler is active.
 * @param options.contextElements Array of HTML elements or a callback returning an array of HTML elements
 * that determine the scope of the handler. Clicking any of them or their descendants will **not** fire the callback.
 * @param options.callback An action executed by the handler.
 * @param options.shadowRootRegistry The registry whose event roots' documents the handler should listen to, in addition to
 * the global `document`. The handler updates its listeners whenever the registry fires
 * {@link module:utils/dom/shadowrootregistry~ShadowRootRegistry#event:changeEventRoots `changeEventRoots`}.
 * @param options.getEventRoots A callback returning the {@link module:utils/dom/geteventroots~getEventRoots event roots}
 * whose documents the handler should listen to, in addition to the global `document`. It can be combined with
 * `options.shadowRootRegistry`, and then the handler listens to the documents of both.
 * @returns A function that reads the roots again and updates the listeners. It is needed only with `options.getEventRoots`.
 */
export function clickOutsideHandler(
	{ emitter, activator, callback, contextElements, shadowRootRegistry, getEventRoots }: {
		emitter: DomEmitter;
		activator: () => boolean;
		contextElements: Array<Element> | ( () => Array<Element> );
		callback: () => void;
		shadowRootRegistry?: ShadowRootRegistry;
		getEventRoots?: () => Iterable<Document | ShadowRoot>;
	}
): () => void {
	// Roots already covered by a listener of their own, so each one is listened to only once.
	const listenedRoots = new WeakSet<ShadowRoot>();

	// Whether any shadow root listener detected a click inside a context element.
	let insideContext = false;

	// Resolves context elements to an array of elements.
	function getContextElements(): Array<Element> {
		const elements = typeof contextElements == 'function' ? contextElements() : contextElements;

		return elements.filter( element => element );
	}

	// Setups the listeners on shadow root of every context element.
	// Only listener on a shadow root provides a real target for the event (not the shadow root host).
	function listenToContextElementRoots( contextElements: Array<Element> ): void {
		for ( const contextElement of contextElements ) {
			const root = contextElement.getRootNode();

			if ( root === document || !isShadowRoot( root ) || listenedRoots.has( root ) ) {
				continue;
			}

			listenedRoots.add( root );

			emitter.listenTo( root, 'mousedown', ( evt, domEvt ) => {
				if ( activator() && isInsideContext( domEvt, getContextElements() ) ) {
					insideContext = true;
				}
			} );
		}
	}

	// Setup listeners on the context elements' shadow roots.
	function onCaptureMouseDown(): void {
		if ( activator() ) {
			listenToContextElementRoots( getContextElements() );
		}

		// Clear the flag from shadow root listeners. It will be set again if any of them detects a click inside a context element.
		insideContext = false;
	}

	// The main listener.
	function onMouseDown( evt: EventInfo, domEvt: MouseEvent ): void {
		if ( activator() && !isInsideContext( domEvt, getContextElements() ) && !insideContext ) {
			callback();
		}

		// Clear the flag from shadow root listeners to leave it clean for future events.
		insideContext = false;
	}

	// Only documents are listened to. The `mousedown` event is composed, so it leaves every shadow root it starts in and
	// reaches the document. The main listener must run once per event, after the shadow root listeners above.
	const getDocuments = (): Set<Document> => {
		const documents = new Set<Document>( [ document ] );

		const roots = [ ...shadowRootRegistry?.getEventRoots() ?? [], ...getEventRoots?.() ?? [] ];

		for ( const root of roots ) {
			documents.add( root.nodeType == Node.DOCUMENT_NODE ? root as Document : root.ownerDocument! );
		}

		return documents;
	};

	const captureListener = new DomTargetsListener( getDocuments, {
		emitter,
		event: 'mousedown',
		listenerOptions: { useCapture: true },
		callback: onCaptureMouseDown
	} );

	const bubbleListener = new DomTargetsListener( getDocuments, {
		emitter,
		event: 'mousedown',
		callback: onMouseDown
	} );

	const refresh = () => {
		captureListener.refresh();
		bubbleListener.refresh();
	};

	if ( shadowRootRegistry ) {
		emitter.listenTo<ShadowRootRegistryChangeEventRootsEvent>( shadowRootRegistry, 'changeEventRoots', refresh );
	}

	return refresh;
}

/**
 * Returns true when the given DOM event target is indide any of context elements.
 */
function isInsideContext( domEvt: Event, contextElements: Array<Element> ): boolean {
	for ( const contextElement of contextElements ) {
		if ( contextElement.contains( domEvt.target as Node ) ) {
			return true;
		}
	}

	return false;
}
