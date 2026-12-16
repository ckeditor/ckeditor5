/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/dom/global
 */

// This interface exists to make our API pages more readable.
/**
 * A helper (module) giving an access to the global DOM objects such as `window` and `document`.
 */
export interface GlobalType {
	readonly window: Window & typeof globalThis;
	readonly document: Document;
}

/**
 * A helper (module) giving an access to the global DOM objects such as `window` and
 * `document`. Accessing these objects using this helper allows easy and bulletproof
 * testing, i.e. stubbing native properties:
 *
 * ```ts
 * import { global } from 'ckeditor5';
 *
 * // This stub will work for any code using global module.
 * vi.spyOn( global, 'window', 'get' ).mockReturnValue( {
 * 	innerWidth: 10000
 * } );
 *
 * console.log( global.window.innerWidth );
 * ```
 */
// named globalVar instead of global: https://github.com/ckeditor/ckeditor5/issues/12971
const globalVar: GlobalType = /* #__PURE__ */ ( () => {
	// In some environments window and document API might not be available.
	try {
		return { window, document };
	} catch {
		/* v8 ignore start -- @preserve */

		// It's not possible to mock a window object to simulate lack of a window object without writing extremely convoluted code.
		// Let's cast it to not change module's API.
		// We only handle this so loading editor in environments without window and document doesn't fail.
		// For better DX we shouldn't introduce mixed types and require developers to check the type manually.
		// This module should not be used on purpose in any environment outside browser.
		return { window: {} as any, document: {} as any };

		/* v8 ignore stop -- @preserve */
	}
} )();

export { globalVar as global };
