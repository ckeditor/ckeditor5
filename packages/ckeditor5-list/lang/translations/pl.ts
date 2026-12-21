/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'pl': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Lista numerowana',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Lista wypunktowana',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Lista rzeczy do zrobienia',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Pasek z narzędziami: style listy z punktorami',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Pasek z narzędziami: style listy numerowanej',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Włącz/wyłącz listę w stylu „dysk”',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Włącz/wyłącz listę w stylu „kółko”',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Włącz/wyłącz listę w stylu „kwadrat”',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Włącz/wyłącz listę w stylu „dziesiętne”',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Włącz/wyłącz listę w stylu „dziesiętne z zerem wiodącym”',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Włącz/wyłącz listę w stylu „małe cyfry rzymskie”',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Włącz/wyłącz listę w stylu „wielkie cyfry rzymskie”',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Włącz/wyłącz listę w stylu „alfabet łaciński – małe litery”',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Włącz/wyłącz listę w stylu „alfabet łaciński – wielkie litery”',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Przełącz styl listy arabsko-indyjskiej',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arabsko-indyjska',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Dysk',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Kółko',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Kwadrat',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Dziesiętne',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Dziesiętne z zerem wiodącym',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Małe cyfry rzymskie',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Wielkie cyfry rzymskie',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Alfabet łaciński – małe litery',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Alfabet łaciński – wielkie litery',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Właściwości listy',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Zacznij od',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Nieprawidłowa wartość indeksu początkowego.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Wartość początkowa musi być większa niż 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Odwrócona kolejność',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Kontynuuj poprzednią listę',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Na tym poziomie nie ma poprzedniej listy tego samego typu',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Poprzednia lista jest numerowana w przeciwnej kolejności',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Zmiana wartości początkowej rozpoczyna nową listę',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Klawisze, których można używać w odniesieniu do listy',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Zwiększa wcięcie elementu listy',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Zmniejsza wcięcie elementu listy',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Wchodzenie na listę zadań do wykonania',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Opuszczenie listy zadań do wykonania'
		}
	}
};

export default translations;
