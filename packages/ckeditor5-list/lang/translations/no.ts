/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'no': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Nummerert liste',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Punktliste',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Oppgaveliste',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Verktøylinje for punktlistestiler',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Verktøylinje for stiler for nummererte lister',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Veksle disklistestil',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Veksle sirkellistestil',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Veksle firkantlistestil',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Veksle nummerlistestil',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Veksle listestilen med nummer med foranstilt null',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Veksle listestilen med små romertall',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Veksle listestilen med store romertall',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Veksle listestilen med små latinske tegn',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Veksle listestilen med store latinske tegn',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Slå av/på den indo-arabiske listestilen',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Indo-arabisk',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disk',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Sirkel',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Firkant',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Nummer',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Nummer med foranstilt null',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Små romertall',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Store romertall',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Små latinske tegn',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Store latinske tegn',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Listeegenskaper',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Start ved',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Ugyldig verdi for startindeks.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Startindeks må være større enn 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Motsatt rekkefølge',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Fortsett forrige liste',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Det finnes ingen forrige liste av samme type på dette nivået',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Den forrige listen er nummerert i motsatt rekkefølge',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Endring av startindeksen starter en ny liste',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Tastetrykk som kan brukes i en liste',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Øk innrykk for listeelementer',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Reduser innrykk for listeelementer',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Går inn i en huskeliste',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Legger igjen en huskeliste'
		}
	}
};

export default translations;
