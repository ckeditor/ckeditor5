/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'nl': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Genummerde lijst',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Ongenummerde lijst',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'To-do lijst',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Toolbar voor stijlen van opsommingslijsten',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Toolbar voor stijlen van genummerde lijsten',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Schakel de stijl van lijsten met bulletpoint in',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Schakel de stijl van lijsten met cirkel in',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Schakel de stijl van lijsten met vierkant in',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Schakel de stijl van lijsten met cijfers in',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Schakel de stijl van lijsten met cijfers voorafgegaan door een nul in',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Schakel de stijl van lijsten met kleine Romeinse cijfers in',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Schakel de stijl van lijsten met grote Romeinse cijfers in',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Schakel de stijl van lijsten met kleine Latijnse letters in',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Schakel de stijl van lijsten met Latijnse hoofdletters in',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'De Arabisch-Indische lijstweergave in- of uitschakelen.',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arabisch-Indisch',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Schijf',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Cirkel',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Vierkant',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Decimaal',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimaal voorafgegaan door een nul',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Kleine Romeinse cijfers',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Grote Romeinse cijfers',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Kleine Latijnse letters',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Latijnse hoofdletters',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Lijsteigenschappen',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Begin op',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Ongeldige beginindex.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Begin van index moet groter zijn dan 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Omgekeerde volgorde',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Vorige lijst voortzetten',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Er is geen vorige lijst van hetzelfde type op dit niveau',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'De vorige lijst is in tegenovergestelde volgorde genummerd',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Het wijzigen van de beginwaarde start een nieuwe lijst',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Toetsaanslagen die gebruikt kunnen worden in een lijst',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Item in de lijst verder inspringen',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Item in de lijst minder ver inspringen',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Een to-do-lijst invoeren',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Een to-do-lijst achterlaten'
		}
	}
};

export default translations;
