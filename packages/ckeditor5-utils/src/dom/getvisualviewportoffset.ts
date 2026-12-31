/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/getvisualviewportoffset
 */

import { global } from './global.js';
import { env } from '../env.js';

/**
 * Returns the visual viewport offsets to adjust elements with `position: fixed` style.
 *
 * @param domWindow The window whose visual viewport is used. Pass the window of the element being adjusted when it may
 * be rendered in an iframe or in another window.
 */
export function getVisualViewportOffset( domWindow: Window = global.window ): { left: number; top: number } {
	const visualViewport = domWindow.visualViewport;

	if ( !visualViewport || !( env.isiOS || env.isSafari ) ) {
		return { left: 0, top: 0 };
	}

	const left = Math.max( Math.round( visualViewport.offsetLeft ), 0 );
	const top = Math.max( Math.round( visualViewport.offsetTop ), 0 );

	return { left, top };
}
