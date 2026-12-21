/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ja': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': '番号付きリスト',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': '箇条書きリスト',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'やることリスト',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': '箇条書きリストスタイルのツールバー',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': '番号付きリストスタイルのツールバー',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': '黒い丸リストスタイルを切り替える',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': '白い丸リストスタイルを切り替える',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': '黒い四角リストスタイルを切り替える',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': '10進数リストスタイルを切り替える',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': '10進数の数値の前に0がつくリストスタイルを切り替える',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': '小文字ローマ数字リストスタイルを切り替える',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': '大文字ローマ数字リストスタイルを切り替える',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': '小文字アルファベットリストスタイルを切り替える',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': '大文字アルファベットリストスタイルを切り替える',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'インド数字のリストに切り替え',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'インド数字',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': '黒い丸',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': '白い丸',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': '黒い四角',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': '10進数の数値',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': '10進数の数値の前に0がつく',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': '小文字ローマ数字',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': '大文字ローマ数字',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': '小文字アルファベット',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': '大文字アルファベット',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'リストのプロパティ',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': '開始数字',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': '無効な開始インデックス値です。',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': '開始インデックスは0より大きくなければいけません。',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': '逆順',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': '前のリストから続ける',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'このレベルに同じ種類の前のリストがありません',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': '前のリストは番号の順序が逆です',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': '開始数字を変更すると新しいリストが始まります',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'リスト内で使用できるキーストローク',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'リスト項目のインデントを増やす',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'リスト項目のインデントを減らす',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'To-Doリストを入力',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'To-Doリストを残す'
		}
	}
};

export default translations;
