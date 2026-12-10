/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Balloon section of the UI components guide. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'balloon',
	files: [ 'components/panel/balloonpanel.css' ],
	footer: 'Override a balloon token to restyle only balloon panels. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'BalloonPanelView',
			tokens: [
				{ name: '--ck-balloon-panel-border-radius' },
				{ name: '--ck-balloon-panel-border' },
				{ name: '--ck-balloon-panel-border-color' },
				{ name: '--ck-balloon-panel-background-color' },
				{ name: '--ck-balloon-panel-arrow-display' },
				{ name: '--ck-balloon-arrow-half-width' },
				{ name: '--ck-balloon-arrow-height' },
				{ name: '--ck-balloon-arrow-offset' }
			],
			note: 'A balloon panel has no shadow token of its own: its shadow is `--ck-shadow-surface-floating`, which also ' +
				'styles other floating surfaces, such as dialogs and dropdown panels. The theme reads the legacy ' +
				'`--ck-color-panel-background`, `--ck-color-panel-border`, and `--ck-drop-shadow` names first, so their ' +
				'existing overrides keep working.'
		}
	]
};
