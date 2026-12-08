/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'lt': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'Rasti ir pakeisti',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'Surasti tekste...',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'Surasti',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'Buvęs rezultatas',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'Kitas rezultatas',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'Pakeisti',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'Pakeisti visus',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'Sutapties atvejis',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'Tik vientisus žodžius',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': 'Sukeisti su...',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': 'Ieškomas tekstas negali būti tuščias.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'Atitikmenų nerasta.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'Nepakeistas nė vienas atitikmuo.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ 'Pakeistas %0 atitikmuo.', 'Pakeisti %0 atitikmenys.', 'Pakeista %0 atitikmenų.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'Išplėstinės pasirinktys',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'Ieškoti dokumente'
		}
	}
};

export default translations;
