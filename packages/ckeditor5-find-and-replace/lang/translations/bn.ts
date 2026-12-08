/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'bn': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'অনুসন্ধান ও প্রতিস্থাপন করুন',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'টেক্সটে খুঁজুন…',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'খুঁজুন ',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'পূর্ববর্তী ফলাফল',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'পরবর্তী ফলাফল',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'প্রতিস্থাপন করুন',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'সব প্রতিস্থাপন',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'ম্যাচ কেস',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'শুধুমাত্র পুরো শব্দ',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': 'এর সাথে প্রতিস্থাপন...',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': 'খুঁজে পেতে টেক্সট খালি হওয়া উচিত নয়।',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'কোনো মিল পাওয়া যায়নি।',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'কোনো মিল প্রতিস্থাপন করা হয়নি।',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ '%0টি মিল প্রতিস্থাপন করা হয়েছে।', '%0টি মিল প্রতিস্থাপন করা হয়েছে।' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'উন্নত বিকল্পগুলি',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'ডকুমেন্টে খুঁজুন'
		}
	}
};

export default translations;
