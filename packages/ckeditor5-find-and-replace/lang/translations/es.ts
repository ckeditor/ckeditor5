/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import type { Translations } from '@ckeditor/ckeditor5-utils';

const translations: Translations = {
	'es': {
		dictionary: {
			// The tooltip of a find and replace button in the toolbar. Also, the title of the find and replace form.
			'Find and replace': 'Buscar y reemplazar',
			// The label for the searched text in the find and replace dropdown.
			'Find in text…': 'Buscar en el texto...',
			// The label for the find action button in the find and replace dropdown.
			'Find': 'Buscar',
			// The label for the previous result button in the find and replace dropdown.
			'Previous result': 'Resultado anterior',
			// The label for the previous result button in the find and replace dropdown.
			'Next result': 'Siguiente resultado',
			// The label for the (single) replace action button in the find and replace dropdown.
			'Replace': 'Reemplazar',
			// The label for the replace all action button in the find and replace dropdown.
			'Replace all': 'Reemplazar todo',
			// The label for the match case checkbox in the find and replace dropdown.
			'Match case': 'Respetar mayúsculas y minúsculas',
			// The label for the whole words only checkbox in the find and replace dropdown.
			'Whole words only': 'Solo palabras completas',
			// The label for the text replacement in the find and replace dropdown.
			'Replace with…': 'Reemplazar con...',
			// An error text displayed when user attempted to find an empty text.
			'Text to find must not be empty.': 'El texto a buscar no debe estar vacío.',
			// Status message when a find and replace search returns no matches.
			'No matches found.': 'No se han encontrado coincidencias.',
			// Status message when Replace or Replace all finds matches but cannot replace any of them, for example, because they are in a read-only part of the document.
			'No matches replaced.': 'No se ha reemplazado ninguna coincidencia.',
			// Status message reporting how many matches Replace all replaced. %0 is the number of replaced matches. The singular and plural forms are translated separately. Example: 'Replaced 1 match.', 'Replaced 5 matches.'
			'Replaced %0 match.': [ 'Se ha reemplazado %0 coincidencia.', 'Se han reemplazado %0 coincidencias.' ],
			// The label and the tooltip of the options dropdown button in the find and replace form.
			'Advanced options': 'Opciones avanzadas',
			// Keystroke description for assistive technologies: keystroke for opening the find and replace UI.
			'Find in the document': 'Busca en el documento'
		}
	}
};

export default translations;
