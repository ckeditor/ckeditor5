/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'lt': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Numeruotas rąrašas',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Sąrašas',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Užduočių sąrašas',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Ženklinto sąrašo stilių įrankių juosta',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Numeruoto sąrašo stilių įrankių juosta',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Perjungti diskinį sąrašo stilių',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Perjungti ovalų sąrašo stilių',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Perjungti kvadratinį sąrašo stilių',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Perjungti dešimtainį sąrašo stilių',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Perjungti dešimtainį sąrašo su nuliu priekyje stilių',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Perjungti žemesnįjį romėniško stiliaus sąrašą',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Perjungti aukštesnįjį romėniško stiliaus sąrašą',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Perjungti žemesnįjį lotyniško stiliaus sąrašą',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Perjungti aukštesnįjį lotyniško stiliaus sąrašą',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Perjungti arabų–indiškų skaitmenų sąrašo stilių',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Arabų–indų',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Diskas',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Apskritimas',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Kvadratas',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Dešimtainis',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Dešimtainis su nuliu priekyje',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'žemesnysis-romėniškas',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Viršutinis romėniškas',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'žemesnysis-lotyniškas',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Viršutinis romėniškas',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Vardyti ypatybes',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Pradėti nuo',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Netinkama pradžios indekso vertė.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Pradžios indeksas turi būti didesnis nei 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Atvirkštinė tvarka',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Tęsti ankstesnį sąrašą',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Šiame lygyje nėra ankstesnio tokio paties tipo sąrašo',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Ankstesnis sąrašas sunumeruotas priešinga tvarka',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Pakeitus pradžios indeksą, pradedamas naujas sąrašas',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Sąraše galimi naudoti klavišų paspaudimai',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Padidinti sąrašo elemento įtrauką',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Sumažinti sąrašo elemento įtrauką',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Įvesti darbų sąrašą',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Palikti darbų sąrašą'
		}
	}
};

export default translations;
