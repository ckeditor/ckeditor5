/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'vi': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Danh sách đánh số',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Danh sách đánh ký hiệu',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Danh sách cần làm',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Thanh công cụ kiểu danh sách có dấu đầu dòng',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Thanh công cụ kiểu danh sách được đánh số',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Bật/tắt kiểu danh sách dạng đĩa',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Bật/tắt kiểu danh sách dạng vòng tròn',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Bật/tắt kiểu danh sách dạng vuông',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Bật/tắt kiểu danh sách dạng thập phân',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Bật/tắt kiểu danh sách dạng thập phân bắt đầu bằng số 0',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Bật/tắt kiểu danh sách chữ số La Mã viết thường',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Bật/tắt kiểu danh sách chữ số La Mã viết hoa',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Bật/tắt kiểu danh sách chữ cái Latinh viết thường',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Bật/tắt kiểu danh sách chữ cái Latinh viết hoa',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Bật/tắt kiểu danh sách Ả Rập - Ấn Độ',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Ả Rập - Ấn Độ',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Đĩa',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Tròn',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Vuông',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Thập phân',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Thập phân bắt đầu bằng số 0',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Chữ số La Mã viết thường',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Chữ số La Mã viết hoa',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Chữ cái Latinh viết thường',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Chữ cái Latinh viết hoa',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Thuộc tính danh sách',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Bắt đầu tại',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Giá trị chỉ mục bắt đầu không hợp lệ.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Chỉ mục bắt đầu phải lớn hơn 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Thứ tự đảo ngược',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Tiếp tục danh sách trước',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Không có danh sách trước cùng loại ở cấp này',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Danh sách trước được đánh số theo thứ tự ngược lại',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Thay đổi chỉ mục bắt đầu sẽ bắt đầu danh sách mới',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Tổ hợp phím mà bạn có thể dùng trong danh sách',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Tăng thụt lề mục danh sách',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Giảm thụt lề mục danh sách',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Đang nhập danh sách việc cần làm',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Đang rời khỏi danh sách việc cần làm'
		}
	}
};

export default translations;
