/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'sr-latn': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Lista sa brojevima',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Nabrajane liste',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Lista obaveza',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Traka sa alatkama za nabrajane liste',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Traka sa altakama za liste sa brojevima',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Uključite / isključite stil liste diskova',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Uključite / isključite stil liste krugova',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Uključite / isključite stil liste kvadrata',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Uključi / isključi stil dekadne liste',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Prebaci decimalni znak sa vodećim stilom liste nula',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Uključite / isključite stil donje rimske liste',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Uključite / isključite stil gornje rimske liste',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Uključite / isključite stil donje liste latinice',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Uključite / isključite stil gornje liste latinice',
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
			'Decimal': 'Decimala',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimalni broj sa nulom na početku',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Donji - rimski',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Gornji - rimski',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Donji - latinski',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Gornji - latinski',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Navedite svojstva',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Početi u',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Nevažeća vrednost početnog indeksa.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Početni indeks mora biti veći od 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Obrnuti redosled',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': '',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': '',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': '',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': '',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Pritisci na tastere koji se mogu koristiti na listi',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Povećaj uvlačenje stavke liste',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Smanji uvlačenje stavke liste',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Unošenje liste obaveza',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Ostavljanje liste obaveza'
		}
	}
};

export default translations;
