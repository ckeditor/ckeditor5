/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ja': {
		dictionary: {
			// A label of the button that allows inserting a new code block into the editor content.
			'Insert code block': 'コードブロックの挿入',
			// A language of the code block in the editor content when no specific programming language is associated with it.
			'Plain text': 'プレインテキスト',
			// Assistive technologies label for leaving the code block with a specified programming language. Example: 'Leaving JavaScript code snippet'
			'Leaving %0 code snippet': '%0のコードスニペットを残す',
			// Assistive technologies label for entering the code block with a specified programming language. Example: 'Entering JavaScript code snippet'
			'Entering %0 code snippet': '%0のコードスニペットを入力',
			// Assistive technologies label for entering the code block with unspecified programming language.
			'Entering code snippet': 'コードスニペットを入力',
			// Assistive technologies label for leaving the code block with unspecified programming language.
			'Leaving code snippet': 'コードスニペットを残す',
			// The accessible label of the menu bar button that inserts a code block into editor content.
			'Code block': 'コードブロック',
			// The label and tooltip of the button in the corner of a code block that copies the code block content to the clipboard.
			'Copy code': 'コードをコピー',
			// The tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment after the code block content was copied to the clipboard.
			'Copied': 'コピーしました',
			// The label and tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment when copying the code block content to the clipboard failed.
			'Could not copy code': 'コードをコピーできませんでした'
		}
	}
};

export default translations;
