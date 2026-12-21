/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ko': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': '번호 목록',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': '불릿 목록',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': '확인 목록',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': '글머리 기호 목록 스타일 도구 모음',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': '번호 목록 스타일 도구 모음',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': '흰 원형 목록 스타일 전환',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': '검은 원형 목록 스타일 전환',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': '검은 사각형 목록 스타일 전환',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': '십진수 목록 스타일 전환',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': '앞에 0이 붙는 십진수 목록 스타일 전환',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': '소문자 로마자 목록 스타일 전환',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': '대문자 로마자 목록 스타일 전환',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': '소문자 알파벳 목록 스타일 전환',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': '대문자 알파벳 목록 스타일 전환',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': '아랍-인도식 목록 스타일 켜기/끄기',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': '아랍-인도식',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': '검은 원형',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': '흰 원형',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': '검은 사각형',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': '십진수',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': '앞에 0이 붙는 십진수',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': '소문자 로마자',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': '대문자 로마자',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': '소문자 알파벳',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': '대문자 알파벳',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': '목록 속성',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': '시작 번호',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': '잘못된 시작 인덱스 값입니다.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': '시작 번호는 0보다 커야 합니다.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': '역순',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': '이전 목록에 이어서',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': '이 수준에 같은 유형의 이전 목록이 없습니다',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': '이전 목록은 번호 순서가 반대입니다',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': '시작 번호를 변경하면 새 목록이 시작됩니다',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': '목록에서 사용할 수 있는 키 입력',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': '목록 항목 들여쓰기 늘리기',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': '목록 항목 들여쓰기 줄이기',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': '할 일 목록 입력하는 중',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': '할 일 목록 남기는 중'
		}
	}
};

export default translations;
