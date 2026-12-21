/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'it': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Elenco numerato',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Elenco puntato',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Elenco cose da fare',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Barra degli strumenti con gli stili degli elenchi puntati',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Barra degli strumenti con gli stili degli elenchi numerati',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Attiva/disattiva lo stile degli elenchi con dischi',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Attiva/disattiva lo stile degli elenchi con cerchi',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Attiva/disattiva lo stile degli elenchi con quadrati',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Attiva/disattiva lo stile degli elenchi con numeri',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Attiva/disattiva lo stile degli elenchi con numeri con zero anteposto',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Attiva/disattiva lo stile degli elenchi con numeri romani minuscoli',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Attiva/disattiva lo stile degli elenchi con numeri romani maiuscoli',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Attiva/disattiva lo stile degli elenchi con lettere minuscole',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Attiva/disattiva lo stile degli elenchi con lettere maiuscole',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Attiva/disattiva lo stile di elenco arabo-indiano',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arabo-indiano',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disco',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Cerchio',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Quadrato',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Numero',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Numero con zero anteposto',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Numero romano minuscolo',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Numero romano maiuscolo',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Lettera minuscola',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Lettera maiuscola',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Proprietà elenco',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Inizia da',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Valore dell\'indice iniziale non valido.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'L\'indice iniziale deve essere maggiore di 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Ordine inverso',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Continua elenco precedente',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Non esiste un elenco precedente dello stesso tipo a questo livello',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'L\'elenco precedente è numerato in ordine opposto',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'La modifica dell\'indice iniziale avvia un nuovo elenco',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Tasti che possono essere utilizzati in un elenco',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Aumenta il rientro delle voci dell\'elenco',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Diminuisce il rientro delle voci dell\'elenco',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Inserisci elenco di cose da fare',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Esci da elenco di cose da fare'
		}
	}
};

export default translations;
