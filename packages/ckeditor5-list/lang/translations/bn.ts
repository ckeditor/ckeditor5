/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'bn': {
		dictionary: {
			// Toolbar button tooltip for the Numbered List feature.
			'Numbered List': 'সংখ্যাযুক্ত তালিকা',
			// Toolbar button tooltip for the Bulleted List feature.
			'Bulleted List': 'বুলেটযুক্ত তালিকা',
			// Toolbar button tooltip for the To-do List feature.
			'To-do List': 'তালিকা তৈরি',
			// The ARIA label of the toolbar displaying buttons allowing users to change the bulleted list style.
			'Bulleted list styles toolbar': 'বুলেটেড তালিকা স্টাইল টুলবার',
			// The ARIA label of the toolbar displaying buttons allowing users to change the numbered list style.
			'Numbered list styles toolbar': 'সংখ্যাযুক্ত তালিকা স্টাইল টুলবার',
			// The ARIA label of the button that toggles the "disc" list style.
			'Toggle the disc list style': 'ডিস্ক তালিকা স্টাইল টগল করুন',
			// The ARIA label of the button that toggles the "circle" list style.
			'Toggle the circle list style': 'বৃত্ত তালিকা স্টাইল টগল করুন',
			// The ARIA label of the button that toggles the "square" list style.
			'Toggle the square list style': 'বর্গাকার তালিকা স্টাইল টগল করুন',
			// The ARIA label of the button that toggles the "decimal" list style.
			'Toggle the decimal list style': 'দশমিক তালিকা স্টাইল টগল করুন',
			// The ARIA label of the button that toggles the "decimal with leading zero" list style.
			'Toggle the decimal with leading zero list style': 'অগ্রণী 0 তালিকা স্টাইল সহ দশমিক টগল করুন',
			// The ARIA label of the button that toggles the "lower–roman" list style.
			'Toggle the lower–roman list style': 'নিম্ন-রোমান তালিকা স্টাইল টগল করুন',
			// The ARIA label of the button that toggles the "upper–roman" list style.
			'Toggle the upper–roman list style': 'উপরের-রোমান তালিকা স্টাইল টগল করুন',
			// The ARIA label of the button that toggles the "lower–latin" list style.
			'Toggle the lower–latin list style': 'নিম্ন-ল্যাটিন তালিকা স্টাইল টগল করুন',
			// The ARIA label of the button that toggles the "upper–latin" list style.
			'Toggle the upper–latin list style': 'উপরের-ল্যাটিন তালিকা স্টাইল টগল করুন',
			// The ARIA label of the button that toggles the "arabic-indic" list style.
			'Toggle the arabic-indic list style': 'আরবি-ইন্ডিক তালিকা স্টাইল টগল করুন',
			// The tooltip text of the button that toggles the "arabic-indic" list style.
			'Arabic-indic': 'আরবি-ইন্ডিক',
			// The tooltip text of the button that toggles the "disc" list style.
			'Disc': 'ডিস্ক',
			// The tooltip text of the button that toggles the "circle" list style.
			'Circle': 'বৃত্ত',
			// The tooltip text of the button that toggles the "square" list style.
			'Square': 'বর্গক্ষেত্র',
			// The tooltip text of the button that toggles the "decimal" list style.
			'Decimal': 'দশমিক',
			// The tooltip text of the button that toggles the "decimal with leading zero" list style.
			'Decimal with leading zero': 'অগ্রণী 0 সহ দশমিক ',
			// The tooltip text of the button that toggles the "lower–roman" list style.
			'Lower–roman': 'নিম্ন-রোমান',
			// The tooltip text of the button that toggles the "upper–roman" list style.
			'Upper-roman': 'উচ্চ-রোমান',
			// The tooltip text of the button that toggles the "lower–latin" list style.
			'Lower-latin': 'নিম্ন-ল্যাটিন',
			// The tooltip text of the button that toggles the "upper–latin" list style.
			'Upper-latin': 'উচ্চ-ল্যাটিন',
			// The label of the button that toggles the visibility of additional numbered list property UI fields.
			'List properties': 'বৈশিষ্ট্য তালিকাভুক্ত করুন',
			// The label of the input allowing to change the start index of a numbered list.
			'Start at': 'শুরু হবে',
			// The error message displayed when the numbered list start index input value is not a valid number.
			'Invalid start index value.': 'ইনভ্যালিড স্টার্ট ইনডেক্সের মান',
			// The error message displayed when the numbered list start index input value is invalid.
			'Start index must be greater than 0.': 'স্টার্ট ইনডেক্স অবশ্যই 0-এর বেশি হতে হবে।',
			// The label of the switch button that reverses the order of the numbered list.
			'Reversed order': 'উল্টো ক্রম',
			// The label of the switch button that makes the numbered list continue the numbering of the previous numbered list (for example, a list separated from it by a table) instead of starting a new numbering sequence.
			'Continue previous list': 'আগের তালিকা চালিয়ে যান',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering, because there is no previous list of the same type (for example, numbered or multi-level) at the same indentation level before it.
			'There is no previous list of the same type at this level': 'এই স্তরে একই ধরনের কোনো আগের তালিকা নেই',
			// The tooltip of the disabled "Continue previous list" switch button. It explains that the numbered list cannot continue the numbering of the previous list, because one of the lists is in the reversed (descending) order and the other one is not.
			'The previous list is numbered in the opposite order': 'আগের তালিকাটি বিপরীত ক্রমে সংখ্যাযুক্ত',
			// The information shown below the "Start at" field of a numbered list that continues the numbering of the previous list. It explains that typing a new start index stops continuing the previous list and starts a new numbering sequence.
			'Changing the start index starts a new list': 'স্টার্ট ইনডেক্স পরিবর্তন করলে একটি নতুন তালিকা শুরু হয়',
			// Accessibility help dialog header text displayed before the list of keystrokes that can be used in a list.
			'Keystrokes that can be used in a list': 'যে কীস্ট্রোকগুলি কোনো তালিকায় ব্যবহার করা যেতে পারে',
			// Keystroke description for assistive technologies: keystroke for increasing list item indentation.
			'Increase list item indent': 'তালিকার আইটেমের ইন্ডেন্ট বাড়ান',
			// Keystroke description for assistive technologies: keystroke for decreasing list item indentation.
			'Decrease list item indent': 'তালিকার আইটেমের ইন্ডেন্ট কমান',
			// Assistive technologies label for entering the to-do list.
			'Entering a to-do list': 'একটি টু-ডু তালিকা প্রবেশ করা হচ্ছে',
			// Assistive technologies label for leaving the to-do list.
			'Leaving a to-do list': 'একটি টু-ডু তালিকা ছেড়ে যাচ্ছে'
		}
	}
};

export default translations;
