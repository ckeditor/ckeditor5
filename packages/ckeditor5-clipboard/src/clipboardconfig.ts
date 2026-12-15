/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module clipboard/clipboardconfig
 */

import type { ViewDataTransfer } from '@ckeditor/ckeditor5-engine';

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

/**
 * The configuration of the drag and drop feature.
 *
 * The properties defined in this config are set in the `config.clipboard.dragDrop` namespace.
 *
 * ```ts
 * ClassicEditor
 * 	.create( {
 * 		clipboard: {
 * 			dragDrop: {
 * 				isExternalBlockDrag: dataTransfer => dataTransfer.types.includes( 'Files' )
 * 			}
 * 		}
 * 	} )
 * 	.then( ... )
 * 	.catch( ... );
 * ```
 *
 * See {@link module:core/editor/editorconfig~EditorConfig all editor configuration options}.
 */
export interface DragDropConfig {

	/**
	 * Decides whether content dragged from outside the editor should be treated as block content.
	 *
	 * When the callback returns `true`, the drop marker is displayed between blocks while dragging, and the content
	 * is inserted between blocks on drop. The exception is an empty block that allows text, such as an empty
	 * paragraph: the drop marker is displayed inside it, the content is inserted into it, and block objects replace it.
	 * In the restricted editing mode, content dropped into an inline editable area is not inserted, as the drop target
	 * is outside that area.
	 *
	 * When the callback returns `false` or is not set, the drop marker is an inline caret, and the content is inserted
	 * at the caret position. Even then, content that consists of block objects only (for example, horizontal lines
	 * or tables) is placed between blocks on drop, so it does not split the target block. This applies to content
	 * inserted by the clipboard pipeline, unless the target block handles dropped content in its own way, for example,
	 * a code block turns it into text. If your integration inserts the dropped content in its own
	 * {@link module:engine/view/document~ViewDocument#event:clipboardInput `clipboardInput`} listener, for example,
	 * to embed dropped files, return `true` for such drags. The drop target range then points between blocks,
	 * or into an empty block that allows text, as described above.
	 *
	 * The callback receives the {@link module:engine/view/datatransfer~ViewDataTransfer data transfer} of the drag.
	 * It may be called many times during a drag (on `dragover`) and once more on drop.
	 * Do not rely on the number of calls, and return the same answer for the same drag.
	 * Browsers allow reading the dragged data only on drop: during `dragover`, `dataTransfer.getData()` returns
	 * an empty string and the files in `dataTransfer.files` cannot be read. Rely on `dataTransfer.types` instead, which is available
	 * during the whole drag.
	 *
	 * The callback is used for all drags that did not start in this editor: drags from other applications, other web pages,
	 * and other editor instances on the same page. This includes dropped files, such as uploaded images.
	 */
	isExternalBlockDrag?: ( dataTransfer: ViewDataTransfer ) => boolean;
}
