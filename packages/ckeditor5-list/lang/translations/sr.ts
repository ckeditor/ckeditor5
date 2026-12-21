/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'sr': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Листа са бројевима',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Набрајане листе',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Листа обавеза',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Трака са алаткама за набрајане листе',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Трака са алаткама за листе са бројевима',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Укључите / искључите стил листе дискова',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Укључи / искључи стил листе кругова',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Укључи / искључи стил листе квадрата',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Укључи / искључи стил декадне листе',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Пребаци децимални знак са водећим стилом листе нула',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Укључите/ искључите стил доње римске листе',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Укључите / искључите стил горње римске листе',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Укључите / искључите стил доње листе латинице',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Укључите / искључите стил горње листе латинице',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Uključi/isključi arapsko-indijski stil numerisanja',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arapsko-indijski',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Диск',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Круг',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Квадрат',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Децимала',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Децимала са нулом на почетку',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Доњи - римски',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Горњи - римски',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Доњи - латински',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Горњи - латински',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Наведите својства ',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Почети у',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Nevažeća vrednost početnog indeksa.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Почетни индекс мора бити већи од 0. ',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Обрнути редослед ',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Наставити претходну листу',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'На овом нивоу нема претходне листе истог типа',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Претходна листа је нумерисана супротним редоследом',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Промена почетног индекса започиње нову листу',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Tasteri koji se mogu koristiti na listi',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Povećaj uvlačenje liste stavki',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Smanji uvlačenje liste stavki',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Unošenje liste obaveza',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Ostavljanje liste obaveza'
		}
	}
};

export default translations;
