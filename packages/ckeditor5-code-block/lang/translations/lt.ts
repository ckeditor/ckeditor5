/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'lt': {
		dictionary: {
			// A label of the button that allows inserting a new code block into the editor content.
			'Insert code block': 'Įterpti codų bloką',
			// A language of the code block in the editor content when no specific programming language is associated with it.
			'Plain text': 'Paprastasis tekstas',
			// Assistive technologies label for leaving the code block with a specified programming language. Example: 'Leaving JavaScript code snippet'
			'Leaving %0 code snippet': 'Paliekama %0 kodo iškarpa',
			// Assistive technologies label for entering the code block with a specified programming language. Example: 'Entering JavaScript code snippet'
			'Entering %0 code snippet': 'Įvedama %0 kodo iškarpa',
			// Assistive technologies label for entering the code block with unspecified programming language.
			'Entering code snippet': 'Įvedama kodo iškarpa',
			// Assistive technologies label for leaving the code block with unspecified programming language.
			'Leaving code snippet': 'Paliekama kodo iškarpa',
			// The accessible label of the menu bar button that inserts a code block into editor content.
			'Code block': 'Kodų blokas',
			// The label and tooltip of the button in the corner of a code block that copies the code block content to the clipboard.
			'Copy code': 'Kopijuoti kodą',
			// The tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment after the code block content was copied to the clipboard.
			'Copied': 'Nukopijuota',
			// The label and tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment when copying the code block content to the clipboard failed.
			'Could not copy code': 'Nepavyko nukopijuoti kodo'
		}
	}
};

export default translations;
