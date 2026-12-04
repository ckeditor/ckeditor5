/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module clipboard/dragdropconfig
 */

import type { ViewDataTransfer } from '@ckeditor/ckeditor5-engine';

/** The drop positioning mode used by the drag and drop feature. */
export type DragDropPositioningMode = 'block' | 'inline';

/**
 * The configuration of the drag and drop feature.
 *
 * The callback is used only for drags originating outside the editor. Content of external drags
 * cannot be inspected reliably during `dragover`, so this callback can be used to provide the
 * expected positioning mode based on the data transfer.
 */
export interface DragDropConfig {

	/**
	 * Determines the positioning mode for external drops.
	 *
	 * This callback is used only for drags originating outside the editor. This includes
	 * drags originating from another editor instance on the same page. It is called for every
	 * `dragover` event and again when the drop is processed, and receives the
	 * {@link module:engine/view/datatransfer~ViewDataTransfer} object. Browsers may restrict access
	 * to transferred data during `dragover`, so use information available at that stage, such as
	 * `dataTransfer.types`.
	 *
	 * Returning `'block'` or `'inline'` explicitly selects the corresponding positioning mode.
	 * Returning `undefined` delegates positioning to the default behavior, including the model
	 * schema check performed when determining the final drop position.
	 *
	 * **Note:** Returning `'inline'` disables the schema-based block positioning. If the dropped
	 * content contains a block object, it may be inserted inline and split the target paragraph.
	 * Use `'inline'` only when the callback can reliably determine that inline positioning is
	 * intended. When the content type is uncertain, return `undefined` to preserve the default
	 * schema-based behavior.
	 *
	 * Internal drags within the same editor instance are unaffected by this option. External file
	 * drops handled through `clipboardInput`, such as image uploads, are also affected by this option.
	 */
	getExternalDropPositioningMode?: ( dataTransfer: ViewDataTransfer ) => DragDropPositioningMode | undefined;
}
