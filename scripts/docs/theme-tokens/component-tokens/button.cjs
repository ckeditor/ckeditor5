/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panels of the Button section of the UI components guide: the CSS files of the component, which tokens each
 * variant or state lists, the panel labels, the states that a token styles, the notes, and the footer. The descriptions
 * come from the doc comments in `button.css`, and the values, the sources, and the "Not set" tokens are computed from
 * the theme when the panels are rendered, so they are not repeated here.
 *
 * Every token declared on `:root` in the listed files must be listed in exactly one panel. The renderer checks it, so a new
 * token cannot be left out of the guide.
 */

module.exports = {
	id: 'button',
	files: [ 'components/button/button.css' ],
	footer: 'Override a button token to restyle only buttons. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'ButtonView',
			tokens: [
				{ name: '--ck-button-padding' },
				{ name: '--ck-button-with-text-padding' },
				{ name: '--ck-button-icon-gap' },
				{ name: '--ck-button-font-size' },
				{ name: '--ck-button-border-radius' },
				{ name: '--ck-button-border' },
				{ name: '--ck-button-border-width' },
				{ name: '--ck-button-border-style' },
				{ name: '--ck-button-border-color' },
				{ name: '--ck-button-focus-border-color', state: 'focus' },
				{ name: '--ck-button-active-border-color', state: 'active' },
				{ name: '--ck-button-focus-shadow', state: [ 'focus', 'active' ] },
				{ name: '--ck-button-focus-outline', state: 'focus' },
				{ name: '--ck-button-focus-outline-offset', state: 'focus' },
				{ name: '--ck-button-default-background-color' },
				{ name: '--ck-button-default-hover-background-color', state: 'hover' },
				{ name: '--ck-button-default-active-background-color', state: 'active' },
				{ name: '--ck-button-default-text-color' },
				{ name: '--ck-button-default-hover-text-color', state: 'hover' },
				{ name: '--ck-button-default-active-text-color', state: 'active' }
			],
			note: 'Buttons in toolbars also read the {@link framework/theme-customization#toolbar-buttons toolbar button ' +
				'tokens} for their border and corner radius. The theme reads the legacy `--ck-color-button-default-*` names ' +
				'first, so their existing overrides keep working.'
		},
		{
			id: 'action',
			label: '.ck-button-action',
			tokens: [
				{ name: '--ck-button-action-background-color' },
				{ name: '--ck-button-action-hover-background-color', state: [ 'hover', 'on' ] },
				{ name: '--ck-button-action-active-background-color', state: 'active' },
				{ name: '--ck-button-action-disabled-background-color', state: 'disabled' },
				{ name: '--ck-button-action-text-color' },
				{ name: '--ck-button-action-opacity-disabled', state: 'disabled' }
			],
			note: 'The theme reads the legacy `--ck-color-button-action-*` names first, so their existing overrides keep working.'
		},
		{
			id: 'save-cancel',
			label: '.ck-button-save, .ck-button-cancel',
			tokens: [
				{ name: '--ck-button-save-color' },
				{ name: '--ck-button-cancel-color' }
			],
			note: 'The theme reads the legacy `--ck-color-button-save` and `--ck-color-button-cancel` names first, so their ' +
				'existing overrides keep working.'
		},
		{
			id: 'outline',
			label: '.ck-button_outline',
			tokens: [
				{ name: '--ck-button-outline-color' },
				{ name: '--ck-button-outline-border-color' },
				{ name: '--ck-button-outline-background' },
				{ name: '--ck-button-outline-hover-background', state: 'hover' },
				{ name: '--ck-button-outline-active-background', state: [ 'active', 'on' ] },
				{ name: '--ck-button-outline-active-hover-background', state: [ 'active+hover', 'on+hover' ] }
			],
			note: 'The border width and style follow `--ck-button-border`.'
		},
		{
			id: 'surface',
			label: '.ck-button_surface',
			tokens: [
				{ name: '--ck-button-surface-background', state: [ 'hover', 'focus', 'active', 'on' ] },
				{ name: '--ck-button-surface-border-color', state: 'on' }
			]
		},
		{
			id: 'standard',
			label: '.ck-button_standard',
			tokens: [
				{ name: '--ck-button-standard-min-width' }
			]
		},
		{
			id: 'small',
			label: '.ck-button_small',
			tokens: [
				{ name: '--ck-button-small-font-size' },
				{ name: '--ck-button-small-padding' },
				{ name: '--ck-button-small-icon-padding' },
				{ name: '--ck-button-small-min-width' },
				{ name: '--ck-button-small-border-radius' }
			],
			note: 'The theme reads the legacy `--ck-font-size-small` name first, so its existing overrides keep working.'
		},
		{
			id: 'disabled',
			label: 'isEnabled: false',
			tokens: [
				{ name: '--ck-button-default-disabled-background-color' },
				{ name: '--ck-button-opacity-disabled' },
				{ name: '--ck-button-disabled-focus-shadow', state: [ 'focus', 'active' ] }
			],
			note: 'The action and the toggled-on buttons have their own disabled tokens, listed in their sections, and an ' +
				'outline button keeps its own background, `--ck-button-outline-background`. The theme reads the legacy ' +
				'`--ck-disabled-opacity` and `--ck-color-button-default-disabled-background` names first, so their existing ' +
				'overrides keep working.'
		},
		{
			id: 'on',
			label: 'isOn: true',
			tokens: [
				{ name: '--ck-button-on-background-color' },
				{ name: '--ck-button-on-hover-background-color', state: 'hover' },
				{ name: '--ck-button-on-active-background-color', state: 'active' },
				{ name: '--ck-button-on-disabled-background-color', state: 'disabled' },
				{ name: '--ck-button-on-text-color' },
				{ name: '--ck-button-on-border' }
			],
			note: 'The theme reads the legacy `--ck-color-button-on-*` names first, so their existing overrides keep working.'
		}
	]
};
