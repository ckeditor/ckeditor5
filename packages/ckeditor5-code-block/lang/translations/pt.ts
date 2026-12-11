/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'pt': {
		dictionary: {
			// A label of the button that allows inserting a new code block into the editor content.
			'Insert code block': 'Inserir bloco de citação',
			// A language of the code block in the editor content when no specific programming language is associated with it.
			'Plain text': 'Texto simples',
			// Assistive technologies label for leaving the code block with a specified programming language. Example: 'Leaving JavaScript code snippet'
			'Leaving %0 code snippet': 'A sair do fragmento de código %0',
			// Assistive technologies label for entering the code block with a specified programming language. Example: 'Entering JavaScript code snippet'
			'Entering %0 code snippet': 'A introduzir o fragmento de código %0',
			// Assistive technologies label for entering the code block with unspecified programming language.
			'Entering code snippet': 'A introduzir fragmento de código',
			// Assistive technologies label for leaving the code block with unspecified programming language.
			'Leaving code snippet': 'A sair do fragmento de código',
			// The accessible label of the menu bar button that inserts a code block into editor content.
			'Code block': 'Bloco de código',
			// The label and tooltip of the button in the corner of a code block that copies the code block content to the clipboard.
			'Copy code': 'Copiar código',
			// The tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment after the code block content was copied to the clipboard.
			'Copied': 'Copiado',
			// The label and tooltip of the code block copy button, and an assistive technologies announcement, shown for a moment when copying the code block content to the clipboard failed.
			'Could not copy code': 'Não foi possível copiar o código'
		}
	}
};

export default translations;
