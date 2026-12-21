/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'de': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Nummerierte Liste',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Aufzählungsliste',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Aufgabenliste',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Darstellung der ungeordneten Liste',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Darstellung der geordneten Liste',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Gefüllten Kreis einstellen',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Leeren Kreis einstellen',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Quadrat einstellen',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Dezimalzahlen einstellen',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Dezimalzahlen mit vorangestellten Nullen einstellen',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Kleingeschriebene römische Zahlen einstellen',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Großgeschriebene römische Zahlen einstellen',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Kleingeschriebene lateinische Buchstaben einstellen',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Großgeschriebene lateinische Buchstaben einstellen',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Ostarabisch-indische Listenform umschalten',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Ostarabisch-indisch',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Gefüllter Kreis',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Leerer Kreis',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Quadrat',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Dezimalzahlen',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Dezimalzahlen mit vorangestellten Nullen',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Kleingeschriebene römische Zahlen',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Großgeschriebene römische Zahlen',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Kleingeschriebene lateinische Buchstaben',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Großgeschriebene lateinische Buchstaben',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Listeneigenschaften',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Beginnen mit',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Ungültiger Anfangsindexwert.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Der Startwert muss größer als 0 sein.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Umgekehrte Reihenfolge',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Vorherige Liste fortsetzen',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Auf dieser Ebene gibt es keine vorherige Liste desselben Typs',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Die vorherige Liste ist in entgegengesetzter Reihenfolge nummeriert',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Eine Änderung des Startwerts beginnt eine neue Liste',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Tastatureingaben, die in einer Liste verwendet werden können.',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Listeneinzug vergrößern',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Listeneinzug verkleinern',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Eingabe einer Aufgabenliste',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Verlassen einer Aufgabenliste'
		}
	}
};

export default translations;
