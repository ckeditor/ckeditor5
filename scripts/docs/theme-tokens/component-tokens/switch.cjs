/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Switch section of the UI components guide. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'switch',
	files: [ 'components/button/switchbutton.css' ],
	footer: 'Override a switch button token to restyle only switch buttons. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'SwitchButtonView',
			tokens: [
				{ name: '--ck-switch-button-toggle-width' },
				{ name: '--ck-switch-button-toggle-inner-size' },
				{ name: '--ck-switch-button-translation', state: 'on' },
				{ name: '--ck-switch-button-inner-hover-shadow', state: 'hover' },
				{ name: '--ck-switch-button-toggle-border-radius' },
				{ name: '--ck-switch-button-toggle-inner-border-radius' },
				{ name: '--ck-switch-button-off-background-color', state: 'off' },
				{ name: '--ck-switch-button-off-hover-background-color', state: 'off+hover' },
				{ name: '--ck-switch-button-on-background-color', state: 'on' },
				{ name: '--ck-switch-button-on-hover-background-color', state: 'on+hover' },
				{ name: '--ck-switch-button-inner-background-color' }
			],
			note: 'A switch button is a button, so it also reads the {@link framework/architecture/ui-components#button button ' +
				'tokens}. The theme reads the legacy `--ck-color-switch-button-*` names first, so their existing overrides keep ' +
				'working.'
		}
	]
};
