/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module paste-from-office/filters/replacewindowtextcolor
 */

import type { ViewUpcastWriter, ViewDocumentFragment } from '@ckeditor/ckeditor5-engine';

// Matches `windowtext` only when it is not part of a longer or hyphenated name,
// so names such as `var(--windowtext)` are not changed.
const WINDOW_TEXT_REGEXP = /(?<![\w-])windowtext(?![\w-])/gi;

/**
 * Replaces the `windowtext` color with `black` in the element styles.
 *
 * Microsoft Office uses this deprecated system color for the "automatic" color of borders and text. Browsers resolve it
 * depending on the color scheme and the operating system settings, so the same content could look different for each user.
 *
 * @param documentFragment The `data.content` element obtained from the clipboard.
 * @internal
 */
export function replaceWindowTextColor( documentFragment: ViewDocumentFragment, writer: ViewUpcastWriter ): void {
	for ( const item of writer.createRangeIn( documentFragment ).getItems() ) {
		if ( !item.is( 'element' ) ) {
			continue;
		}

		for ( const styleName of item.getStyleNames() ) {
			const value = item.getStyle( styleName )!;
			const newValue = value.replace( WINDOW_TEXT_REGEXP, 'black' );

			if ( newValue !== value ) {
				writer.setStyle( styleName, newValue, item );
			}
		}
	}
}
