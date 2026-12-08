/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'vi': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'Tìm và thay thế',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'Tìm trong văn bản...',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'Tìm',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'Kết quả trước',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'Kết quả tiếp theo',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'Thay thế',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'Thay thế tất cả',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'Khớp chữ hoa/chữ thường',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'Chỉ toàn bộ từ',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': 'Thay thế bằng...',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': 'Không được để trống trường văn bản cần tìm.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'Không tìm thấy kết quả khớp.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'Không có kết quả khớp nào được thay thế.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ 'Đã thay thế %0 kết quả khớp.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'Tùy chọn nâng cao',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'Tìm trong tài liệu'
		}
	}
};

export default translations;
