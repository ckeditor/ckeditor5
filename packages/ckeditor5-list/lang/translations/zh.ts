/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'zh': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': '有序清單',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': '符號清單',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': '代辦清單',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': '無序清單工具列',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': '有序清單工具列',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': '切換為實心圓點標示',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': '切換為空心圓點標示',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': '切換為方形標示',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': '切換為數字標示',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': '切換為0開頭的數字標示',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': '切換為小寫羅馬數字標示',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': '切換為大寫羅馬數字標示',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': '切換為小寫拉丁文字標示',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': '切換為大寫拉丁文字標示',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': '切換阿拉伯-印度數字清單樣式',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': '阿拉伯-印度數字',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': '實心圓點',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': '空心圓點',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': '方形',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': '數字',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': '0開頭的數字',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': '小寫羅馬數字',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': '大寫羅馬數字',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': '小寫拉丁字母',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': '大寫拉丁字母',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': '清單屬性',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': '起始於',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': '無效的起始索引值。',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': '起始索引須大於 0。',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': '反轉順序',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': '接續上一個清單',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': '此層級沒有相同類型的上一個清單',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': '上一個清單的編號順序相反',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': '變更起始索引會開始新的清單',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': '可在列表中使用的按鍵',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': '增加列表項目縮排',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': '減少列表項目縮排',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': '進入待辦事項清單',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': '離開待辦事項清單'
		}
	}
};

export default translations;
