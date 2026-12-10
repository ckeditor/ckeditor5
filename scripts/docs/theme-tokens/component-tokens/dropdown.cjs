/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panels of the Dropdown section of the UI components guide: the dropdown itself at the top of the section,
 * then one panel per subsection, List, Toolbar, Menu, and Split button. The section is also the home of the list and the
 * list item tokens, which the Search section links to. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'dropdown',
	files: [
		'components/dropdown/dropdown.css',
		'components/list/list.css',
		'components/button/listitembutton.css',
		'components/dropdown/listdropdown.css',
		'components/dropdown/toolbardropdown.css',
		'components/dropdown/menu/dropdownmenubutton.css',
		'components/dropdown/menu/dropdownmenulistitem.css',
		'components/dropdown/menu/dropdownmenulistitembutton.css',
		'components/dropdown/menu/dropdownmenupanel.css',
		'components/dropdown/splitbutton.css'
	],
	footer: 'Override a dropdown token to restyle dropdowns. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'DropdownView',
			tokens: [
				{ name: '--ck-dropdown-arrow-size' },
				{ name: '--ck-dropdown-arrow-gap' },
				{ name: '--ck-dropdown-panel-padding' },
				{ name: '--ck-dropdown-panel-border' },
				{ name: '--ck-dropdown-panel-border-color' },
				{ name: '--ck-dropdown-panel-background-color' },
				{ name: '--ck-dropdown-panel-border-radius' },
				{ name: '--ck-dropdown-panel-uniform-border-radius' },
				{ name: '--ck-dropdown-panel-uniform-button-border-radius', state: 'open' },
				{ name: '--ck-dropdown-list-background-color' }
			],
			note: 'A dropdown panel has no shadow token of its own: its shadow is `--ck-shadow-surface-floating`. The theme ' +
				'reads the legacy `--ck-color-dropdown-panel-*` and `--ck-drop-shadow` names first, so their existing overrides ' +
				'keep working.'
		},
		{
			id: 'list',
			label: 'ListView, ListItemButtonView',
			tokens: [
				{ name: '--ck-list-item-min-width' },
				{ name: '--ck-list-padding' },
				{ name: '--ck-list-item-outer-padding' },
				{ name: '--ck-list-border-radius' },
				{ name: '--ck-list-background-color' },
				{ name: '--ck-list-group-label-font-size' },
				{ name: '--ck-list-divider-color' },
				{ name: '--ck-list-separator-height' },
				{ name: '--ck-list-separator-inline-margin' },
				{ name: '--ck-list-item-button-padding' },
				{ name: '--ck-list-item-button-border-radius' },
				{ name: '--ck-list-item-button-border' },
				{ name: '--ck-list-item-button-text-color' },
				{ name: '--ck-list-button-hover-background-color', state: 'hover' },
				{ name: '--ck-list-item-button-hover-text-color', state: 'hover' },
				{ name: '--ck-list-item-button-open-background', state: 'open' },
				{ name: '--ck-list-item-button-open-hover-background', state: 'open+hover' },
				{ name: '--ck-list-item-button-open-text-color', state: 'open' },
				{ name: '--ck-list-item-button-on-text-color', state: 'on' },
				{ name: '--ck-list-item-button-on-hover-background', state: 'on+hover' },
				{ name: '--ck-list-button-on-background-color', state: 'on' },
				{ name: '--ck-list-button-on-text-color', state: 'on' },
				{ name: '--ck-list-button-on-focus-border-color', state: 'on+focus' },
				{ name: '--ck-list-dropdown-uniform-border-radius' },
				{ name: '--ck-list-dropdown-button-border-radius' }
			]
		},
		{
			id: 'toolbar',
			label: '.ck-toolbar-dropdown',
			tokens: [
				{ name: '--ck-toolbar-dropdown-vertical-padding' }
			]
		},
		{
			id: 'menu',
			label: 'DropdownMenuRootListView',
			tokens: [
				{ name: '--ck-dropdown-menu-menu-item-min-width' },
				{ name: '--ck-dropdown-menu-button-border-radius' },
				{ name: '--ck-dropdown-menu-list-item-spinner-size' },
				{ name: '--ck-dropdown-menu-panel-max-height' },
				{ name: '--ck-dropdown-menu-panel-border-radius' },
				{ name: '--ck-dropdown-menu-panel-uniform-border-radius' }
			]
		},
		{
			id: 'split-button',
			label: 'SplitButtonView',
			tokens: [
				{ name: '--ck-split-button-hover-background', state: [ 'hover', 'open' ] },
				{ name: '--ck-split-button-hover-border-color', state: [ 'hover', 'open' ] },
				{ name: '--ck-split-button-focus-border-color', state: [ 'focus+hover', 'focus+open' ] },
				{ name: '--ck-split-button-separator-width', state: [ 'hover', 'open' ] },
				{ name: '--ck-split-button-arrow-border-block-width' },
				{ name: '--ck-split-button-arrow-border-inline-start-width' }
			]
		}
	]
};
