/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Search section of the UI components guide. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'search',
	files: [ 'components/search/search.css' ],
	footer: 'Override a search token to restyle the info message of search results. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: '.ck-search__info',
			tokens: [
				{ name: '--ck-search-results-info-padding' },
				{ name: '--ck-search-results-info-primary-font-size' },
				{ name: '--ck-search-results-info-secondary-font-size' }
			]
		}
	]
};
