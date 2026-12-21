/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'ro': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Listă numerotată',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Listă cu puncte',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Listă cu activități',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Toolbar Listă cu puncte',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Toolbar Listă numerotată',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Comutați stilul la lista cu discuri',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Comutați stilul la lista cu cercuri',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Comutați stilul la lista cu pătrate',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Comutați stilul la lista cu numere',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Comutați stilul la lista cu numere cu zero la început',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Comutați stilul la lista cu litere mici romane',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Comutați stilul la lista cu litere mari romane',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Comutați stilul la lista cu litere mici latine',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Comutați stilul la lista cu litere mari latine',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Comută stilul listei numerotate cu cifre arabe',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Cifre arabe',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disc',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Cerc',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Pătrat',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Număr',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Număr cu zero la început ',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Litere mici romane',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Litere mari romane',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Litere mici latine',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Litere mari latine',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Proprietăți listă',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Începe de la',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Valoare incorectă a indicelui de pornire.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Indexul de pornire trebuie să fie mai mare de 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Ordine inversată',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Continuă lista anterioară',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Nu există o listă anterioară de același tip la acest nivel',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Lista anterioară este numerotată în ordine opusă',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Modificarea indexului de pornire începe o listă nouă',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Comenzi din tastatură care pot fi utilizate într-o listă',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Incrementează indentarea elementelor din listă',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Decrementează indentarea elementelor din listă',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Introducerea unei liste de activități',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Ieșirea dintr-o listă de activități'
		}
	}
};

export default translations;
