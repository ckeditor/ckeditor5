/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'hr': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Brojčana lista',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Obična lista',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Lista zadataka',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Alatna traka za stilove obične liste',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Alatna traka za stilove brojčane liste',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Primjeni disk stil',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Primjeni krug stil',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Primjeni kvadrat stil',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Primjeni decimalni stil',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Primjeni decimalni stil s vodećom nulom',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Primjeni rimske brojeve mala slova stil',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Primjeni rimske brojeve velika slova stil',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Primjeni mala slova stil',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Primjeni velika slova stil',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': '',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': '',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disk',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Krug',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Kvadrat',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Decimalni',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimalni s vodećom nulom',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Mali rimski brojevi',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Veliki rimski brojevi',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Mala slova',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Velika slova',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Svojstva liste',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Počni sa',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': '',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Početni indeks mora biti veći od 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Obrnuti redoslijed',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': '',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': '',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': '',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': '',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': '',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': '',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': '',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': '',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': ''
		}
	}
};

export default translations;
