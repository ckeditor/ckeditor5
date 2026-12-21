/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'sv': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Numrerad lista',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Punktlista',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Att-göra-lista',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Verktygsfält för punktlistor',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Verktygsfält för numrerade listor',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Växla till disklisttypen',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Växla till cirkellisttypen',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Växla till fyrkantslisttypen',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Växla till decimallisttypen',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Växla till listtypen decimal-med-inledande-nolla',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Växla till listtypen romerska gemener',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Växla till listtypen romerska versaler',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Växla till listtypen latinska gemener',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Växla till listtypen latinska versaler ',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Växla liststil till arabisk-indiska',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arabisk-indiska',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disk',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Cirkel',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Fyrkant',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Decimal',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimal med inledande nolla',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Romerska gemener',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Romerska versaler',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Latinska gemener',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Latinska versaler',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Listegenskaper',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Börja på',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Ogiltigt startvärde på indexet.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Startindex måste vara större än 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Byt riktning',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Fortsätt föregående lista',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Det finns ingen föregående lista av samma typ på den här nivån',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Den föregående listan är numrerad i motsatt ordning',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Att ändra startindex påbörjar en ny lista',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Tangenter som fungerar i en lista',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Öka indrag på listobjekt',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Minska indrag på listobjekt',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Fyller i en att-göra-lista',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Lämnar en att-göra-lista'
		}
	}
};

export default translations;
