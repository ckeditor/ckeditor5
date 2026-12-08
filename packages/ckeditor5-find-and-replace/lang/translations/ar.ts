/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ar': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'البحث والاستبدال',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'البحث في النص...',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'البحث',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'النتيجة السابقة',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'النتيجة التالية',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'استبدال',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'استبدال الكل',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'مطابقة حالة الأحرف',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'الكلمات بأكملها فقط',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': 'استبدال بـ...',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': 'لا يمكن لبيان النص المطلوب البحث عنه أن يكون فارغاً.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'لم يتم العثور على أي تطابقات.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'لم يتم استبدال أي تطابقات.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ 'تم استبدال %0 تطابق.', 'تم استبدال %0 تطابق.', 'تم استبدال %0 تطابقين.', 'تم استبدال %0 تطابقات.', 'تم استبدال %0 تطابقًا.', 'تم استبدال %0 تطابقٍ.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'الخيارات المتقدمة',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'ابحثْ في الوثيقة'
		}
	}
};

export default translations;
