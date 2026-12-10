/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Toolbar section of the UI components guide, one for the whole section, because its subsections
 * are configurations of a toolbar, not sets of tokens. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'toolbar',
	files: [ 'components/toolbar/toolbar.css' ],
	footer: 'Override a toolbar token to restyle toolbars. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'ToolbarView',
			tokens: [
				{ name: '--ck-toolbar-padding' },
				{ name: '--ck-toolbar-item-gap-inline' },
				{ name: '--ck-toolbar-border-radius' },
				{ name: '--ck-toolbar-border' },
				{ name: '--ck-toolbar-border-color' },
				{ name: '--ck-toolbar-background-color' },
				{ name: '--ck-toolbar-separator-width' },
				{ name: '--ck-toolbar-vertical-button-border-radius' },
				{ name: '--ck-toolbar-button-border' },
				{ name: '--ck-toolbar-button-border-radius' }
			],
			note: 'The theme reads the legacy `--ck-color-toolbar-background` and `--ck-color-toolbar-border` names first, ' +
				'so their existing overrides keep working.'
		}
	]
};
