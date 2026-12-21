/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'pt': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Lista ordenada',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Lista não ordenada',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Lista de tarefas',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Barra de ferramentas de estilos de lista de itens',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Barra de ferramentas de estilos de lista numerada',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Alternar para estilo de lista de discos',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Alternar para estilo de lista de círculos',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Alternar para estilo de lista de quadrados',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Alternar para estilo de lista decimal',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Alternar para estilo de lista decimal com zero inicial',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Alternar para estilo de lista de números romanos minúsculos',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Alternar para estilo de lista de números romanos maiúsculos',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Alternar para estilo de lista de latim minúsculo',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Alternar para estilo de lista de latim maiúsculo',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Alternar o estilo da lista arábico-índica',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arábico-índica',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disco',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Círculo',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Quadrado',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Decimal',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimal com zero inicial',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Romano minúsculo',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Romano maiúsculo',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Latim minúsculo',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Latim maiúsculo',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Propriedades da lista',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Começa em',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Valor de índice inicial inválido.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'O índice inicial tem de ser superior a 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Ordem inversa',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Continuar lista anterior',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Não existe uma lista anterior do mesmo tipo neste nível',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'A lista anterior está numerada pela ordem oposta',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Alterar o índice inicial começa uma nova lista',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Batimentos de teclas que podem ser utilizados numa lista',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Aumentar o avanço de um item de lista',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Diminuir o avanço de um item de lista',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Introdução de uma lista de afazeres',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'A sair de uma lista de afazeres'
		}
	}
};

export default translations;
