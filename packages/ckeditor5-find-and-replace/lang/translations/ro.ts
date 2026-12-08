/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ro': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'Găsire și înlocuire',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'Găsire în text...',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'Găsire',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'Rezultatul anterior',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'Rezultatul următor',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'Înlocuire',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'Înlocuire toate',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'Potrivire litere mari și mici',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'Doar cuvinte întregi',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': 'Înlocuire cu...',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': '„Text de găsit” nu poate fi lăsat gol.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'Nu s-au găsit potriviri.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'Nu a fost înlocuită nicio potrivire.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ 'A fost înlocuită %0 potrivire.', 'Au fost înlocuite %0 potriviri.', 'Au fost înlocuite %0 de potriviri.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'Opțiuni avansate',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'Căutare în document'
		}
	}
};

export default translations;
