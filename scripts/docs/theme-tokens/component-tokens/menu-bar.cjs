/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Menu bar section of the UI components guide. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'menu-bar',
	files: [
		'components/menubar/menubar.css',
		'components/menubar/menubarmenubutton.css',
		'components/menubar/menubarmenulistitem.css',
		'components/menubar/menubarmenulistitembutton.css',
		'components/menubar/menubarmenupanel.css'
	],
	footer: 'Override a menu bar token to restyle only the menu bar. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'MenuBarView',
			tokens: [
				{ name: '--ck-menu-bar-padding' },
				{ name: '--ck-menu-bar-gap' },
				{ name: '--ck-menu-bar-background' },
				{ name: '--ck-menu-bar-button-border-radius' },
				{ name: '--ck-menu-bar-menu-item-min-width' },
				{ name: '--ck-menu-bar-list-item-button-border-radius' },
				{ name: '--ck-menu-bar-panel-max-width' },
				{ name: '--ck-menu-bar-panel-uniform-border-radius' },
				{ name: '--ck-menu-bar-panel-border-radius' },
				{ name: '--ck-menu-bar-item-focus-border-color', state: [ 'focus', 'active' ] }
			]
		}
	]
};
