/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Tabs section of the UI components guide. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'tabs',
	files: [ 'components/tabs/tabbutton.css' ],
	footer: 'Override a tab token to restyle only tabs. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'TabButtonView',
			tokens: [
				{ name: '--ck-tab-button-size' },
				{ name: '--ck-tab-button-margin-bar' },
				{ name: '--ck-tab-button-margin-gap' },
				{ name: '--ck-tab-button-margin-block' },
				{ name: '--ck-tab-button-margin-inline' },
				{ name: '--ck-tab-button-icon-size' },
				{ name: '--ck-tab-button-border-radius' },
				{ name: '--ck-tab-button-border-width' },
				{ name: '--ck-tab-button-with-text-padding-inline' },
				{ name: '--ck-tab-button-background' },
				{ name: '--ck-tab-button-active-background', state: 'selected' },
				{ name: '--ck-tab-button-hover-background', state: 'hover' },
				{ name: '--ck-tab-button-icon-color' },
				{ name: '--ck-tab-button-active-icon-color', state: 'selected' },
				{ name: '--ck-tab-button-focus-border-color', state: 'focus' },
				{ name: '--ck-tab-button-active-text-color', state: 'selected' },
				{ name: '--ck-tab-button-focus-background', state: 'focus' },
				{ name: '--ck-tab-button-focus-hover-background', state: 'focus+hover' },
				{ name: '--ck-tab-button-indicator-width' },
				{ name: '--ck-tab-button-indicator-radius' },
				{ name: '--ck-tab-button-indicator-hover-height', state: 'hover' },
				{ name: '--ck-tab-button-indicator-active-height', state: 'selected' },
				{ name: '--ck-tab-button-indicator-hover-color', state: 'hover' },
				{ name: '--ck-tab-button-indicator-active-color', state: 'selected' },
				{ name: '--ck-tab-button-size-small' },
				{ name: '--ck-tab-button-margin-bar-small' },
				{ name: '--ck-tab-button-margin-gap-small' },
				{ name: '--ck-tab-button-indicator-width-small' },
				{ name: '--ck-tab-button-indicator-hover-height-small', state: 'hover' },
				{ name: '--ck-tab-button-indicator-active-height-small', state: 'selected' }
			]
		}
	]
};
