/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module clipboard/clipboardconfig
 */

import type { DragDropConfig } from './dragdropconfig.js';

/**
 * The configuration of the clipboard feature.
 *
 * The properties defined in this config are set in the `config.clipboard` namespace.
 *
 * See {@link module:core/editor/editorconfig~EditorConfig all editor configuration options}.
 */
export interface ClipboardConfig {

	/**
	 * The configuration of the drag and drop feature.
	 */
	dragDrop?: DragDropConfig;
}
