/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'zh-cn': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': '项目编号列表',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': '项目符号列表',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': '待办列表',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': '项目符号列表样式工具条',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': '项目编号列表样式工具条',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': '切换实心原点列表样式',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': '切换空心原点列表样式',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': '切换实心方块列表样式',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': '切换阿拉伯数字列表样式',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': '切换前导零阿拉伯数字列表样式',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': '切换小写罗马数字列表样式',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': '切换大写罗马数字列表样式',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': '切换小写拉丁字母列表样式',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': '切换大写拉丁字母列表样式',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': '切换阿拉伯-印度数字列表样式',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': '阿拉伯-印度数字',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': '实心圆点',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': '空心圆点',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': '实心方块',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': '阿拉伯数字',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': '前导零阿拉伯数字',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': '小写罗马数字',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': '大写罗马数字',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': '小写拉丁字母',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': '大写拉丁字母',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': '列表属性',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': '起始编号',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': '无效的起始索引值。',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': '起始编号必须大于0。',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': '顺序反转',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': '继续上一列表',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': '此级别没有相同类型的上一列表',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': '上一列表的编号顺序相反',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': '更改起始编号将开始新列表',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': '可在列表中使用的按键',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': '增加列表项的缩进',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': '减少列表项的缩进',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': '正在输入待办事项清单',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': '正在退出待办事项清单'
		}
	}
};

export default translations;
