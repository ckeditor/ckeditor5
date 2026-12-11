/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'it': {
		dictionary: {
			// A label of the button that allows inserting a new code block into the editor content.
			'Insert code block': 'Inserisci blocco di codice',
			// A language of the code block in the editor content when no specific programming language is associated with it.
			'Plain text': 'Testo semplice',
			// Assistive technologies label for leaving the code block with a specified programming language. Example: 'Leaving JavaScript code snippet'
			'Leaving %0 code snippet': 'Esci da snippet di codice %0',
			// Assistive technologies label for entering the code block with a specified programming language. Example: 'Entering JavaScript code snippet'
			'Entering %0 code snippet': 'Inserisci snippet di codice %0',
			// Assistive technologies label for entering the code block with unspecified programming language.
			'Entering code snippet': 'Inserisci snippet di codice',
			// Assistive technologies label for leaving the code block with unspecified programming language.
			'Leaving code snippet': 'Esci da snippet di codice',
			// The accessible label of the menu bar button that inserts a code block into editor content.
			'Code block': 'Blocco di codice',
			// The label and tooltip of the button in the corner of a code block that copies the code block content to the clipboard.
			'Copy code': 'Copia codice',
			// The tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment after the code block content was copied to the clipboard.
			'Copied': 'Copiato',
			// The label and tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment when copying the code block content to the clipboard failed.
			'Could not copy code': 'Impossibile copiare il codice'
		}
	}
};

export default translations;
