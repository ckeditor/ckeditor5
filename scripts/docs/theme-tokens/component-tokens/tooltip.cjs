/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Tooltip subsection of the Button section of the UI components guide. See `button.cjs` for the
 * format of the data.
 */

module.exports = {
	id: 'tooltip',
	files: [ 'components/tooltip/tooltip.css' ],
	footer: 'Override a tooltip token to restyle only tooltips. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: '.ck-tooltip',
			tokens: [
				{ name: '--ck-tooltip-max-width' },
				{ name: '--ck-tooltip-padding' },
				{ name: '--ck-tooltip-multiline-padding' },
				{ name: '--ck-tooltip-border' },
				{ name: '--ck-tooltip-border-radius' },
				{ name: '--ck-tooltip-background-color' },
				{ name: '--ck-tooltip-text-color' },
				{ name: '--ck-tooltip-text-font-size' },
				{ name: '--ck-tooltip-arrow-half-width' },
				{ name: '--ck-tooltip-arrow-height' },
				{ name: '--ck-tooltip-arrow-offset' }
			],
			note: 'The theme reads the legacy `--ck-color-tooltip-background` and `--ck-color-tooltip-text` names first, so ' +
				'their existing overrides keep working.'
		}
	]
};
