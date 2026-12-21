/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'he': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'רשימה ממוספרת',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'רשימה מנוקדת',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'רשימת מטלות',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'סרגל כלים של סגנונות רשימה עם תבליטים',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'סרגל כלים של סגנונות רשימה ממוספרת',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'החלף מצב סגנון רשימת דיסקות',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'החלף מצב סגנון רשימת מעגלים',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'החלף מצב סגנון רשימת ריבועים',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'החלף מצב סגנון רשימה עשרונית',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'החלף מצב סגנון רשימה עשרונית עם אפס מוביל',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'החלף מצב סגנון רשימה עם ספרות רומיות קטנות',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'החלף מצב סגנון רשימה עם ספרות רומיות גדולות',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'החלף מצב סגנון רשימה עם אותיות לטיניות קטנות',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'החלף מצב סגנון רשימה עם אותיות לטיניות גדולות',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'הפעל/כבה את סגנון רשימה ערבית-הודית',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'ערבית-הודית',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'עיגול מלא',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'עיגול',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'ריבוע',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'עשרונית',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'עשרונית עם אפס מוביל',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'אותיות רומיות קטנות',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'אותיות רומיות גדולות',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'אותיות לטיניות קטנות',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'אותיות לטיניות גדולות',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'אפשרויות רשימה',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'התחל ב-',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'ערך אינדקס התחלה לא חוקי.',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'אינדקס ההתחלה חייב להיות גדול מ-0.',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'סדר הפוך',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'המשך הרשימה הקודמת',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'אין רשימה קודמת מאותו סוג ברמה זו',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'הרשימה הקודמת ממוספרת בסדר מנוגד',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'שינוי אינדקס ההתחלה מתחיל רשימה חדשה',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'מקשים בהם ניתן להשתמש ברשימה',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'הגדלת הזחה של פריט רשימה',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'הקטנת הזחה של פריט רשימה',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'נכנס לרשימת מטלות',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'יוצא מרשימת מטלות'
		}
	}
};

export default translations;
