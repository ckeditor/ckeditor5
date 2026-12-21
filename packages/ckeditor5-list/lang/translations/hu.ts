/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'hu': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Számozott lista',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Pontozott lista',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Tennivaló lista',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Felsorolásos lista stílusú eszköztár',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Számozott lista stílusú eszköztár',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Korong stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Kör stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Négyzet stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Tizedesjegy stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Zéróval kezdődő tizedesjegy stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Kis római számok stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Nagy római számok stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Kis latin betűs stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Nagy latin betűs stílusú lista bekapcsolása',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Arab-indiai listastílus be-/kikapcsolása',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arab-indiai',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Korong',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Kör',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Négyzet',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Szám',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Nullával kezdődő szám',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Kisbetűs római szám',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Nagybetűs római szám',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Kisbetűs latin szám',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Nagybetűs latin szám',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Lista tulajdonságai',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Kezdőpont',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Hibás induló indexérték.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'A kezdő index nagyobb kell legyen mint 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Fordított sorrend',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Előző lista folytatása',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Ezen a szinten nincs azonos típusú előző lista',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Az előző lista ellentétes sorrendben van számozva',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'A kezdő index módosítása új listát kezd',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'A listában használható billentyűk',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'A listaelem behúzás növelése',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'A listaelem behúzás csökkentése',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Belépés a tennivalók listájába',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Tennivalók listájának elhagyás'
		}
	}
};

export default translations;
