/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'et': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Nummerdatud loetelu',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Punktidega loetelu',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Tööde nimekiri',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Täpploendi stiili tööriistariba',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Numbriloendi stiilide tööriistariba',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Lülita ketta loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Lülita ringi loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Lülita ruudu loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Lülita kümnendsüsteemi loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Lülita nulliga kümnendsüsteemi loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Lülita väikse rooma numbri loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Lülita suure rooma numbri loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Lülita ladina väiketähe loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Lülita ladina suurtähe loendistiili sisse-välja',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Araabia-india loendistiili sisse/välja lülitamine',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Araabia-india',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Ketas',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Ring',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Ruut',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Kümnend',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Nulliga kümnendsüsteem',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Väikse rooma numbri',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Suure rooma numbri',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Ladina väiketähe',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Ladina suurtähe',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Loendi atribuudid',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Alusta alates',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Vigane alguse väärtus.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Algindeks peab olema suurem kui 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Vastupidine järjekord',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Jätka eelmist loendit',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Sellel tasemel pole eelmist sama tüüpi loendit',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Eelmine loend on nummerdatud vastupidises järjekorras',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Algindeksi muutmine alustab uut loendit',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Loendis kasutatavad klahvikombinatsioonid',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Suurenda loendi taanet',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Vähenda loendi taanet',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Tulevaste tegevuste nimekirja avamine',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Tulevaste tegevuste nimekirja sulgemine'
		}
	}
};

export default translations;
