/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'sk': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Číslovaný zoznam',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Zoznam s odrážkami',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'To-do zoznam',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Panel zoznamu s odrážkami',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Panel so štýlmi číslovaného zoznamu',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Prepnúť na zoznam s označením plného kruhu',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Prepnúť na zoznam s kruhovým označením',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Prepnúť na zoznam so štvorcovým označením',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Prepnúť na číselný zoznam',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Prepnúť na číselný zoznam s nulou na začiatku',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Prepnúť na zoznam s malými rímskymi číslami',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Prepnúť na zoznam s veľkými rímskymi číslami',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Prepnúť na zoznam s malými písmenami',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Prepnúť na zoznam s veľkými písmenami',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Prepnúť na arabsko-indický štýl',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'arabsko-indcké',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Plný kruh',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Kruh',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Štvorec',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Čísla',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Čísla s nulou na začiatku',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Malé rímske čísla',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Veľké rímske čísla',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Malé písmená',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Veľké písmená',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Vlastnosti zoznamu',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Prvá položka',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Neplatná hodnota začiatočného indexu.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Prvá položka musí mať index väčší ako 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Obrátene poradie',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Pokračovať v predchádzajúcom zozname',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Na tejto úrovni nie je žiadny predchádzajúci zoznam rovnakého typu',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Predchádzajúci zoznam je číslovaný v opačnom poradí',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Zmenou počiatočného čísla sa začne nový zoznam',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Klávesy, ktoré sa dajú použiť v zozname',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Zväčšiť odsadenie položiek v zozname',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Zmenšiť odsadenie položiek v zozname',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Príchod do zoznamu úloh',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Odchod zo zoznamu úloh'
		}
	}
};

export default translations;
