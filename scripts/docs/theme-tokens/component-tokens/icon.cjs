/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Icons section of the UI components guide. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'icon',
	files: [ 'components/icon/icon.css' ],
	panels: [
		{
			id: 'all',
			label: 'IconView',
			tokens: [
				{ name: '--ck-icon-size-ratio' },
				{ name: '--ck-icon-size' },
				{ name: '--ck-icon-font-size' }
			]
		}
	]
};
