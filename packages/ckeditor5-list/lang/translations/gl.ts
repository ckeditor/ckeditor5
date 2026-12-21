/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'gl': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Lista numerada',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Lista con viñetas',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Lista de cousas por facer',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Barra de ferramentas de estilos de lista con viñetas',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Barra de ferramentas de estilos de lista numerada',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Alternar o estilo da lista «discos»',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Alternar o estilo da lista «círculos»',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Alternar o estilo da lista «cadrados»',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Alternar o estilo da lista «decimais»',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Activar/desactivar o estilo «decimais con cero á esquerda»',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Activar/desactivar o estilo da lista «núm. romanos en minúscula»',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Activar/desactivar o estilo da lista «núm. romanos en maiúscula»',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Activar/desactivar o estilo da lista «letras minúsculas»',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Activar/desactivar o estilo da lista «letras maiúsculas»',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': '',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': '',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Discos',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Círculos',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Cadrados',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Decimais',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimais con cero á esquerda',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Núm, romanos en minúscula',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Núm, romanos en maiúscula',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Letras minúsculas',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Letras maiúsculas',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Lista de propiedades',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Comezar en',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'O valor do índice de inicio non é válido.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'O índice de inicio debe ser maior que 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Orde inversa',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': '',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': '',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': '',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': '',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Teclas de atallo que se poden usar nunha lista',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Aumentar a sangría do elemento da lista',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Diminuir a sangría do elemento da lista',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Introducir unha lista de tarefas pendentes',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Abandonando unha lista de tarefas pendentes'
		}
	}
};

export default translations;
