/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Autocomplete section of the UI components guide. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'autocomplete',
	files: [ 'components/autocomplete/autocomplete.css' ],
	footer: 'Override an autocomplete token to restyle only autocomplete results. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'AutocompleteView',
			tokens: [
				{ name: '--ck-autocomplete-results-max-height' },
				{ name: '--ck-autocomplete-results-uniform-border-radius' },
				{ name: '--ck-autocomplete-results-border-radius' },
				{ name: '--ck-autocomplete-results-border' },
				{ name: '--ck-autocomplete-results-background-color' }
			]
		}
	]
};
