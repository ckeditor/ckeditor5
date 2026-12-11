/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'uk': {
		dictionary: {
			// A label of the button that allows inserting a new code block into the editor content.
			'Insert code block': 'Вставте блок коду',
			// A language of the code block in the editor content when no specific programming language is associated with it.
			'Plain text': 'Простий текст',
			// Assistive technologies label for leaving the code block with a specified programming language. Example: 'Leaving JavaScript code snippet'
			'Leaving %0 code snippet': 'Вихід з фрагменту коду %0',
			// Assistive technologies label for entering the code block with a specified programming language. Example: 'Entering JavaScript code snippet'
			'Entering %0 code snippet': 'Вхід у фрагмент коду %0',
			// Assistive technologies label for entering the code block with unspecified programming language.
			'Entering code snippet': 'Вхід у фрагмент коду',
			// Assistive technologies label for leaving the code block with unspecified programming language.
			'Leaving code snippet': 'Вихід з фрагменту коду',
			// The accessible label of the menu bar button that inserts a code block into editor content.
			'Code block': 'Блок коду',
			// The label and tooltip of the button in the corner of a code block that copies the code block content to the clipboard.
			'Copy code': 'Копіювати код',
			// The tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment after the code block content was copied to the clipboard.
			'Copied': 'Скопійовано',
			// The label and tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment when copying the code block content to the clipboard failed.
			'Could not copy code': 'Не вдалося скопіювати код'
		}
	}
};

export default translations;
