/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ru': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Нумерованный список',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Маркированный список',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Список задач',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Стили маркированного списка',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Стили нумерованного списка',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Переключить на стиль списка с маркерами в виде закрашенного кружка',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Переключить на стиль списка с маркерами в виде незакрашенного кружка',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Переключить на стиль списка с квадратными маркерами',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Переключить на стиль списка с цифровыми маркерами',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Переключить на стиль списка с маркерами в виде цифр с нулем в начале',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Переключить на стиль списка с маркерами в виде строчных римских цифр',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Переключить на стиль списка с маркерами в виде заглавных римских цифр',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Переключить на стиль списка с маркерами в виде строчных латинских букв',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Переключить на стиль списка с маркерами в виде заглавных латинских букв',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Переключить арабско-индийский стиль списка',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Арабско-индийский',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Диск',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Окружность',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Квадрат',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Десятичный',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Десятичный с ведущим нулем',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Малые римские',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Большие римские',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Малые латинские',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Большие латинские',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Свойства списка',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Начать с',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Недопустимое значение начального индекса.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Начальный индекс должен быть больше 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Обратный порядок',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Продолжить предыдущий список',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'На этом уровне нет предыдущего списка того же типа',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Предыдущий список пронумерован в противоположном порядке',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Изменение начального индекса начинает новый список',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Нажатия клавиш, которые можно использовать в списке',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Увеличить отступ элемента списка',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Уменьшить отступ элемента списка',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Вход в список задач',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Выход из списка задач'
		}
	}
};

export default translations;
