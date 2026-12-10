/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Spinner section of the UI components guide. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'spinner',
	files: [ 'components/spinner/spinner.css' ],
	panels: [
		{
			id: 'all',
			label: 'SpinnerView',
			tokens: [
				{ name: '--ck-toolbar-spinner-size' }
			]
		}
	]
};
