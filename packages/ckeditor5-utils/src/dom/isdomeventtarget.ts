/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/isdomeventtarget
 */

/**
 * Checks whether the given object is a DOM event target, such as a node, a window or a `VisualViewport`.
 *
 * Use it instead of `instanceof EventTarget`, which is `false` for an object from an iframe or another window,
 * for example the `visualViewport` of an iframe window. It checks the methods of the object, so it is also `true` for
 * any other object with the `addEventListener()`, `removeEventListener()` and `dispatchEvent()` methods.
 *
 * @param obj The object to check.
 */
export function isDomEventTarget( obj: unknown ): obj is EventTarget {
	return !!obj &&
		typeof ( obj as EventTarget ).addEventListener == 'function' &&
		typeof ( obj as EventTarget ).removeEventListener == 'function' &&
		typeof ( obj as EventTarget ).dispatchEvent == 'function';
}
