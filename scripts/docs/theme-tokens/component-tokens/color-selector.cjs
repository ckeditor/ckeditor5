/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panels of the Color selector section of the UI components guide, which is also the home of the color grid
 * tokens. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'color-selector',
	files: [
		'components/colorselector/colorselector.css',
		'components/colorgrid/colorgrid.css'
	],
	footer: 'Override a color selector token to restyle only color selectors. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'ColorSelectorView',
			tokens: [
				{ name: '--ck-color-selector-padding' },
				{ name: '--ck-color-selector-grids-fragment-padding' },
				{ name: '--ck-color-selector-color-picker-padding' },
				{ name: '--ck-color-selector-action-bar-padding' },
				{ name: '--ck-color-selector-color-picker-border-top' }
			]
		},
		{
			id: 'grid',
			label: 'ColorGridView',
			tokens: [
				{ name: '--ck-color-grid-tile-size' },
				{ name: '--ck-color-grid-gap' },
				{ name: '--ck-color-grid-margin' },
				{ name: '--ck-color-grid-padding' },
				{ name: '--ck-color-grid-tile-border-radius' },
				{ name: '--ck-color-grid-check-icon-color' },
				{ name: '--ck-color-grid-tile-hover-transform', state: [ 'hover', 'focus' ] },
				{ name: '--ck-color-grid-tile-hover-layer', state: [ 'hover', 'focus' ] }
			]
		}
	]
};
