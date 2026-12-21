/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ca': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Llista numerada',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Llista amb vinyetes',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Llista de tasques pendents',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Barra d\'eines d\'estils de llista amb vinyetes',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Barra d\'eines d\'estils de llista numerada',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Canviar l\'estil de llista de discs',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Canviar l\'estil de llista de cercles',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Canviar l\'estil de llista quadrada',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Canviar l\'estil de llista decimal',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Commutar l\'estil de la llista de decimals amb un zero al davant',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Canviar l\'estil de la llista a numerals romans en minúscules',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Canviar l\'estil de la llista a numerals romans en majúscules',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Canviar l\'estil de la llista a lletres llatines en minúscules',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Canviar l\'estil de la llista a lletres llatines en majúscules',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Activa l\'estil de llista àrab-índic',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Àrab-índic',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disc',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Cercle',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Quadrat',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Decimal',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimal amb un zero al davant',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Numerals romans en minúscules',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Numerals romans en majúscules',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Lletres llatines en minúscules',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Lletres llatines en majúscules',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Llista de propietats',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Començar a',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Valor del número inicial no vàlid.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'L\'índex inicial ha de ser superior a 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Ordre invertit',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Continuar la llista anterior',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'No hi ha cap llista anterior del mateix tipus en aquest nivell',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'La llista anterior està numerada en l\'ordre contrari',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Canviar l\'índex inicial comença una llista nova',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Tecles que es poden emprar en una llista',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Augmenta el sagnat de l\'element de la llista',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Redueix el sagnat de l\'element de la llista',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Introduint una llista de tasques pendents',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Sortint d\'una llista de tasques pendents'
		}
	}
};

export default translations;
