/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ko': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': '찾기 및 바꾸기',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': '텍스트에서 찾기...',
			// The label for the find action button in the find and replace dropdown.
			'Find': '찾기',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': '이전 결과',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': '다음 결과',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': '바꾸기',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': '모두 바꾸기',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': '대/소문자 구분',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': '전체 단어만',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': '바꿀 내용...',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': '찾을 텍스트를 입력해야 합니다.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': '일치하는 항목이 없습니다.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': '바꾼 일치 항목이 없습니다.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ '일치 항목 %0개를 바꿨습니다.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': '고급 옵션',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': '문서에서 찾기'
		}
	}
};

export default translations;
