/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'th': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'รายการลำดับเลข',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'รายการสัญลักษณ์แสดงหัวข้อย่อย',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'รายการสิ่งที่จะทำ',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'แถบเครื่องมือรูปแบบรายการสัญลักษณ์แสดงหัวข้อย่อย',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'แถบเครื่องมือรูปแบบรายการแบบตัวเลข',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'สลับรูปแบบรายการดิสก์',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'สลับรูปแบบรายการวงกลม',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'สลับรูปแบบรายการสี่เหลี่ยม',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'สลับรูปแบบรายการทศนิยม',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'สลับทศนิยมด้วยรูปแบบรายการศูนย์นำหน้า',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'สลับรูปแบบรายการอักษรโรมันตัวพิมพ์เล็ก',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'สลับรูปแบบรายการอักษรโรมันตัวพิมพ์ใหญ่',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'สลับรูปแบบรายการอักษรลาตินตัวพิมพ์เล็ก',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'สลับรูปแบบรายการอักษรลาตินตัวพิมพ์ใหญ่',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'สลับรูปแบบรายการอาระบิก-อินดิก',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'อาระบิก-อินดิก',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'ดิสก์',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'วงกลม',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'สี่เหลี่ยม',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'ทศนิยม',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'ทศนิยมที่มีศูนย์นำหน้า',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'อักษรโรมันตัวพิมพ์เล็ก',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'อักษรโรมันตัวพิมพ์ใหญ่',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'อักษรลาตินตัวพิมพ์เล็ก',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'อักษรลาตินตัวพิมพ์ใหญ่',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'คุณสมบัติของรายการ',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'เริ่มต้นที่',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'ค่าดัชนีเริ่มต้นไม่ถูกต้อง',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'ดัชนีเริ่มต้นต้องมากกว่า 0',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'ลำดับที่ย้อนกลับ',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'ต่อจากรายการก่อนหน้า',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'ไม่มีรายการก่อนหน้าประเภทเดียวกันในระดับนี้',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'รายการก่อนหน้ามีลำดับเลขในทิศทางตรงกันข้าม',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'การเปลี่ยนดัชนีเริ่มต้นจะเริ่มรายการใหม่',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'แป้นพิมพ์ลัดที่สามารถใช้ได้ในรายการ',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'เพิ่มการเยื้องวัตถุในรายการ',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'ลดการเยื้องวัตถุในรายการ',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'เข้าสู่รายการสิ่งที่ต้องทำ',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'ออกจากรายการสิ่งที่ต้องทำ'
		}
	}
};

export default translations;
