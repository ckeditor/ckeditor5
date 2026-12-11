/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'bg': {
		dictionary: {
			// A label of the button that allows inserting a new code block into the editor content.
			'Insert code block': 'Въведи кодов блок',
			// A language of the code block in the editor content when no specific programming language is associated with it.
			'Plain text': 'Обикновен текст',
			// Assistive technologies label for leaving the code block with a specified programming language. Example: 'Leaving JavaScript code snippet'
			'Leaving %0 code snippet': 'Оставяне %0 отрязък от код',
			// Assistive technologies label for entering the code block with a specified programming language. Example: 'Entering JavaScript code snippet'
			'Entering %0 code snippet': 'Въвеждане %0 отрязък от код',
			// Assistive technologies label for entering the code block with unspecified programming language.
			'Entering code snippet': 'Въвеждане на отрязък от код',
			// Assistive technologies label for leaving the code block with unspecified programming language.
			'Leaving code snippet': 'Оставяне на отрязък от код',
			// The accessible label of the menu bar button that inserts a code block into editor content.
			'Code block': 'Кодов блок',
			// The label and tooltip of the button in the corner of a code block that copies the code block content to the clipboard.
			'Copy code': 'Копирай кода',
			// The tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment after the code block content was copied to the clipboard.
			'Copied': 'Копирано',
			// The label and tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment when copying the code block content to the clipboard failed.
			'Could not copy code': 'Кодът не можа да бъде копиран'
		}
	}
};

export default translations;
