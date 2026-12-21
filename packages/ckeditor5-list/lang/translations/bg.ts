/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'bg': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Номериране',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Водещи символи',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Списък със задачи',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Лента със стилове за подточки',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Лента със стилове за номерация',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Превключи между стиловете на дисковия списък ',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Превключи между стиловете на кръговия списък',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Превключи между стиловете на квадратния списък',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Превключи между стиловете на десетичния списък',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Превключи между стиловете на десетичния списък с начало нула',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Превключи между стиловете на долен-римски списък',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Превключи между стиловете на горен-римски списък',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Превключи между стиловете на долен-латиснки списък',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Превключи между стиловете на горен-латински списък',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Превключване на стил на списъка с арабски цифри',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Арабски цифри',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Диск',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Кръг',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Квадрат',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Десетичен',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Десетичен с водеща нула',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Долен-римски',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Горен-римски',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Долен-латински',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Горен-латински',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Свойства на списъка',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Започни с',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Невалидна стойност на начален индекс.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Стартовия индекс трябва да е по-голям от 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Обърнат ред',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Продължи предишния списък',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Няма предишен списък от същия тип на това ниво',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Предишният списък е номериран в противоположен ред',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Промяната на стартовия индекс започва нов списък',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Клавишни комбинации, които могат да се използват в списък',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Увеличаване на шрифта на елемент от списъка',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Намаляване на шрифта на елемент от списъка',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Въвеждане на списък със задачи',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Напускане на списъка със задачи'
		}
	}
};

export default translations;
