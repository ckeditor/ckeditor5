/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'es': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Lista numerada',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Lista con viñetas',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Lista de tareas',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Estilos de lista con viñetas',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Estilos de lista numerada',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Cambiar estilo de viñeta a disco',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Cambiar estilo de viñeta a círculo',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Cambiar estilo de viñeta a cuadrado',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Cambiar estilo de lista a decimal',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Cambiar estilo de lista decimal empezando con cero',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Cambiar estilo de lista a números romanos en minúsculas',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Cambiar estilo de lista a números roanos en mayúsculas',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Cambiar estilo de lista a números latinos en minúsculas',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Cambiar estilo de lista a números latinos en mayúsculas',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Alternar el estilo de lista arábigo-índico',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arábigo-índico',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disco',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Círculo',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Cuadrado',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Decimal',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Decimal con cero',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Romanos minúsculas',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Romanos mayúscula',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Latinos minúsculas',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Latinos minúsculas',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Propiedades de la lista',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Empezar en',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Valor de índice de inicio no válido.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'El número de inicio debe ser mayor que 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Orden inverso',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Continuar la lista anterior',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'No hay ninguna lista anterior del mismo tipo en este nivel',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'La lista anterior está numerada en el orden opuesto',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Cambiar el número de inicio comienza una nueva lista',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Teclas que se pueden utilizar en una lista',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Aumenta la sangría de los elementos de la lista',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Reduce la sangría de los elementos de la lista',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Ingresando lista de tareas pendientes',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Abandonando lista de tareas pendientes'
		}
	}
};

export default translations;
