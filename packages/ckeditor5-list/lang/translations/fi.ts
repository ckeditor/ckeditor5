/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'fi': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'Numeroitu lista',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'Lista',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'Tehtävälista',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'Luetelmalistan työkalupalkki',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'Numerolistan työkalupalkki',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'Levylistatyylin vaihdin',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'Ympyrälistatyylin vaihdin',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'Neliölistatyylin vaihdin',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'Desimaalilistatyylin vaihdin',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'Nolla alussa -desimaalilistatyylin vaihdin',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'Pienet roomalaiset numerot -listatyylin vaihdin',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'Isot roomalaiset numerot -listatyylin vaihdin',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'Pienet latinalaiset aakkoset -listatyylin vaihdin',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'Isot latinalaiset aakkoset -listatyylin vaihdin',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'Vaihda itäarabialainen luettelotyyli',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'Itäarabialaiset numerot',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'Levy',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'Ympyrä',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'Neliö',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'Desimaali',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'Nolla alussa -desimaali',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'Pienet roomalaiset numerot',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'Isot roomalaiset numerot',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'Pienet latinalaiset aakkoset',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'Isot latinalaiset aakkoset',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'Listaominaisuudet',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'Alkaa',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'Virheellinen aloitusindeksin arvo.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'Aloitusindeksin pitää olla suurempi kuin 0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'Päinvastainen järjestys',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'Jatka edellistä listaa',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'Tällä tasolla ei ole edellistä samantyyppistä listaa',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'Edellinen lista on numeroitu päinvastaisessa järjestyksessä',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'Aloitusindeksin muuttaminen aloittaa uuden listan',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'Listassa käytettävät painallukset',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'Kasvata listanimikkeen sisennystä',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'Vähennä listanimikkeen sisennystä',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'Syötetään tehtävälista.',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'Jätetään tehtävälista'
		}
	}
};

export default translations;
