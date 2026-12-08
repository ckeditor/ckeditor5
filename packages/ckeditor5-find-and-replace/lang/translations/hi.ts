/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'hi': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'ढूँढें और बदलें',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'टेक्स्ट में ढूंढें…',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'ढूँढें',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'पिछला रेज़ल्ट',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'अगला रेज़ल्ट',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'बदलें',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'सब बदल दें',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'केस मैच करें',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'केवल पूरे शब्द',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': '...के साथ बदलें',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': 'खोजने के लिए टेक्स्ट खाली नहीं होना चाहिए.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'कोई मिलान नहीं मिला.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'कोई मिलान नहीं बदला गया.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ '%0 मिलान बदला गया.', '%0 मिलान बदले गए.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'एडवांस्ड विकल्प',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'डॉक्युमेंट में खोजें'
		}
	}
};

export default translations;
