/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'uk': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Нумерований список',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Маркерний список',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Список справ',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Панель маркерних списків',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Панель нумерованих списків',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Перемкнути дисковий стиль списку ',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Перемкнути круговий стиль списку',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Перемкнути квадратний стиль списку',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Перемкнути десятковий стиль списку',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Перемкнути десятковий стиль списку з нулем на початку',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Перемкнути нижньо-римський стиль списку',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Перемкнути верхньо-римський стиль списку',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Перемкнути нижній латинський стиль списку',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Перемкнути верхній латинський стиль списку',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Перемкнути арабсько-індійський стиль списку',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Арабсько-індійський',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Круг',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Коло',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Квадрат',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Цифри',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Цифри із провідним нулем',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Нижньо-римський',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Верхньо-римський',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Нижній латинський',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Верхній латинський ',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Список властивостей',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Початок при',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Недійсне початкове значення індексу.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Початковий індекс має бути більше 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Зворотний порядок',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Продовжити попередній список',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'На цьому рівні немає попереднього списку того самого типу',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Попередній список пронумеровано у протилежному порядку',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Зміна початкового індексу починає новий список',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Натискання клавіш, які можна використовувати в списку',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Збільшити відступ елемента списку',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Зменшити відступ елемента списку',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Входимо у список справ',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Виходимо зі списку справ'
		}
	}
};

export default translations;
