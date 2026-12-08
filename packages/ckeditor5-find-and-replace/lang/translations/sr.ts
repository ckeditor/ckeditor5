/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'sr': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'Нађи и замени',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'Пронађи у тексту… ',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'Пронаћи',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'Претходни резултат ',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'Следећи резултат ',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'Замени',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'Замени све',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'Подударање случај ',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'Само целе речи ',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': 'Замени са…',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': 'Текст за проналажење не сме бити празан.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'Нема пронађених подударања.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'Ниједно подударање није замењено.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ 'Замењено је %0 подударање.', 'Замењена су %0 подударања.', 'Замењено је %0 подударања.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'Napredne opcije',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'Nađi u dokumentu'
		}
	}
};

export default translations;
