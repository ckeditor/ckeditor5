/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'pt-br': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Lista numerada',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Lista com marcadores',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Lista de Tarefas',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Barra de ferramentas de estilos de lista com marcador',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Barra de ferramentas de estilos de lista numerada',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Alternar o estilo da lista de disco',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Alternar o estilo da lista de círculo',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Alternar o estilo de lista quadrada',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Alternar o estilo de lista decimal',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Alternar o estilo de lista decimal com zero à esquerda',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Alternar o estilo de lista romana minúscula',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Alternar o estilo de lista romana maiúscula',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Alternar o estilo de lista latina minúscula',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Alternar o estilo de lista latino maiúscula',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Alternar o estilo de lista arábico-índica',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Árabe-índico',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disco',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Círculo',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Quadrado',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Decimal',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimal com zero à esquerda',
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
			'Start at': 'Iniciar em',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Valor de índice inicial inválido.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'O índice inicial deve ser maior que 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Ordem inversa',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Continuar lista anterior',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Não há lista anterior do mesmo tipo neste nível',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'A lista anterior está numerada na ordem oposta',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Alterar o índice inicial inicia uma nova lista',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Teclas que podem ser usadas em uma lista',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Aumentar o recuo do item da lista',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Diminuir o recuo do item da lista',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Inserção de uma lista de tarefas',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Deixar uma lista de tarefas'
		}
	}
};

export default translations;
