/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'fr': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Liste numérotée',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Liste à puces',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Liste de tâches',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Barre d\'outils des styles de liste à puce',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Barre d\'outils des styles de liste numérotée',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Activer / désactiver le style de liste "disque"',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Activer / désactiver le style de liste "cercle"',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Activer / désactiver le style de liste "carré"',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Activer / désactiver le style de liste "chiffres"',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Activer / désactiver le style de liste "chiffres de mêmes longueurs"',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Activer / désactiver le style de liste "chiffres romains en minuscules"',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Activer / désactiver le style de liste "chiffres romains en majuscules"',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Activer / désactiver le style de liste "lettres minuscules"',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Activer / désactiver le style de liste "lettres majuscules"',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Activer/désactiver le style de liste arabo-indien',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arabo-indien',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Disque',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Cercle',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Carré',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Chiffres',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Chiffres avec des zéros supplémentaire',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Chiffres romains en minuscules',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Chiffres romains en majuscules',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Lettres minuscules',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Lettres majuscules',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Liste des propriétés',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Commencer à',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Valeur d\'index de départ invalide.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'L\'indice de départ doit être supérieur à 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Ordre inversé',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Continuer la liste précédente',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Il n\'y a pas de liste précédente du même type à ce niveau',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'La liste précédente est numérotée dans l\'ordre opposé',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Modifier l\'indice de départ commence une nouvelle liste',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Frappes de touches pouvant être utilisées dans une liste',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Augmenter le retrait des éléments de liste',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Diminuer le retrait des éléments de liste',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Saisie d\'une liste de tâches',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Laisser une liste de tâches'
		}
	}
};

export default translations;
