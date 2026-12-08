/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'en': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'Find and replace',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'Find in text…',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'Find',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'Previous result',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'Next result',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'Replace',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'Replace all',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'Match case',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'Whole words only',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': 'Replace with…',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': 'Text to find must not be empty.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'No matches found.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'No matches replaced.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ 'Replaced %0 match.', 'Replaced %0 matches.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'Advanced options',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'Find in the document'
		}
	}
};

export default translations;
