/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module code-block
 */

export { CodeBlock } from './codeblock.js';
export {
	CodeBlockEditing,
	type CodeBlockCopyEvent,
	type CodeBlockCopyEventData
} from './codeblockediting.js';
export { CodeBlockUI } from './codeblockui.js';
export { CodeBlockCommand } from './codeblockcommand.js';
export { IndentCodeBlockCommand } from './indentcodeblockcommand.js';
export { OutdentCodeBlockCommand } from './outdentcodeblockcommand.js';
export { CopyCodeBlockCommand } from './copycodeblockcommand.js';
export type { CodeBlockConfig, CodeBlockLanguageDefinition } from './codeblockconfig.js';

export {
	modelToViewCodeBlockInsertion as _modelToViewCodeBlockInsertion,
	modelToDataViewSoftBreakInsertion as _modelToDataViewCodeBlockSoftBreakInsertion,
	dataViewToModelCodeBlockInsertion as _dataViewToModelCodeBlockInsertion,
	dataViewToModelTextNewlinesInsertion as _dataViewToModelCodeBlockTextNewlinesInsertion,
	dataViewToModelOrphanNodeConsumer as _dataViewToModelCodeBlockOrphanNodeConsumer,
	dataViewToModelCopyableAttribute as _dataViewToModelCodeBlockCopyableAttribute,
	modelToDataViewCopyableAttribute as _modelToDataViewCodeBlockCopyableAttribute
} from './converters.js';

export {
	getNormalizedAndLocalizedLanguageDefinitions as _getNormalizedAndLocalizedCodeBlockLanguageDefinitions,
	getPropertyAssociation as _getCodeBlockPropertyAssociation,
	getLeadingWhiteSpaces as _getCodeBlockLeadingWhiteSpaces,
	rawSnippetTextToViewDocumentFragment as _rawCodeBlockSnippetTextToViewDocumentFragment,
	getIndentOutdentPositions as _getCodeBlockIndentOutdentPositions,
	isModelSelectionInCodeBlock as _isModelSelectionInCodeBlock,
	canBeCodeBlock as _canBeCodeBlock,
	getCodeBlockAriaAnnouncement as _getCodeBlockAriaAnnouncement,
	getTextNodeAtLineStart as _getCodeBlockTextNodeAtLineStart,
	highlightSelectedCodeBlocks as _highlightSelectedCodeBlocks
} from './utils.js';

import '../theme/index-editor.css';
import '../theme/index-content.css';
import './augmentation.js';
