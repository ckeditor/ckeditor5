/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panels of the Button section of the UI components guide: which tokens each variant or state lists, the state
 * that a token styles, and the descriptions. The values, the sources, and the "Not set" tokens are computed from
 * `button.css` when the panels are rendered, so they are not repeated here.
 *
 * Every token declared on `:root` in `button.css` must be listed in exactly one panel. The renderer checks it, so a new
 * token cannot be left out of the guide.
 *
 * The descriptions move to doc comments in `button.css` in a later step, once the doc comment check covers component files.
 */

module.exports = {
	id: 'button',
	file: 'components/button/button.css',
	footer: 'Override a button token to restyle only buttons. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'ButtonView',
			tokens: [
				{ name: '--ck-button-padding', description: 'The padding of a button without a text label.' },
				{ name: '--ck-button-with-text-padding', description: 'The padding of a button with a text label.' },
				{ name: '--ck-button-icon-gap', description: 'The gap between the icon and the label.' },
				{ name: '--ck-button-font-size', description: 'The font size of the label. The icon scales with it.' },
				{ name: '--ck-button-border-radius', description: 'The corner radius.' },
				{
					name: '--ck-button-border',
					description: 'The border, composed from the width, style, and color tokens below. In a narrower scope than `:root`, ' +
						'override the whole shorthand, because the parts are not composed again there.'
				},
				{ name: '--ck-button-border-width', description: 'The border width.' },
				{ name: '--ck-button-border-style', description: 'The border style.' },
				{ name: '--ck-button-border-color', description: 'The border color.' },
				{ name: '--ck-button-focus-border-color', description: 'The border color of a focused button.', state: 'focus' },
				{ name: '--ck-button-active-border-color', description: 'The border color of a pressed button.', state: 'active' },
				{ name: '--ck-button-focus-shadow', description: 'The shadow of a focused or pressed button.', state: 'focus' },
				{
					name: '--ck-button-focus-outline',
					description: 'The outline of a button focused with the keyboard. It does not show after a mouse click.',
					state: 'focus'
				},
				{
					name: '--ck-button-focus-outline-offset',
					description: 'The offset of the outline of a button focused with the keyboard.',
					state: 'focus'
				},
				{ name: '--ck-button-default-background-color', description: 'The background.' },
				{ name: '--ck-button-default-hover-background-color', description: 'The background of a hovered button.', state: 'hover' },
				{
					name: '--ck-button-default-active-background-color',
					description: 'The background of a pressed button.',
					state: 'active'
				},
				{ name: '--ck-button-default-text-color', description: 'The color of the label and the icon.' },
				{
					name: '--ck-button-default-hover-text-color',
					description: 'The color of the label and the icon of a hovered button.',
					state: 'hover'
				},
				{
					name: '--ck-button-default-active-text-color',
					description: 'The color of the label and the icon of a pressed button.',
					state: 'active'
				}
			],
			note: 'Buttons in toolbars also read the {@link framework/theme-customization#toolbar-buttons toolbar button ' +
				'tokens} for their border and corner radius. The theme reads the legacy `--ck-color-button-default-*` names ' +
				'first, so their existing overrides keep working.'
		},
		{
			id: 'action',
			label: '.ck-button-action',
			tokens: [
				{ name: '--ck-button-action-background-color', description: 'The background.' },
				{ name: '--ck-button-action-hover-background-color', description: 'The background of a hovered button.', state: 'hover' },
				{ name: '--ck-button-action-active-background-color', description: 'The background of a pressed button.', state: 'active' },
				{
					name: '--ck-button-action-disabled-background-color',
					description: 'The background of a disabled button.',
					state: 'disabled'
				},
				{ name: '--ck-button-action-text-color', description: 'The color of the label and the icon.' },
				{
					name: '--ck-button-action-opacity-disabled',
					description: 'The opacity of the label and the icon of a disabled button. The faded background already shows ' +
						'the state.',
					state: 'disabled'
				}
			],
			note: 'The theme reads the legacy `--ck-color-button-action-*` names first, so their existing overrides keep working.'
		},
		{
			id: 'save-cancel',
			label: '.ck-button-save, .ck-button-cancel',
			tokens: [
				{ name: '--ck-button-save-color', description: 'The color of the label and the icon of a save button.' },
				{ name: '--ck-button-cancel-color', description: 'The color of the label and the icon of a cancel button.' }
			],
			note: 'The theme reads the legacy `--ck-color-button-save` and `--ck-color-button-cancel` names first, so their ' +
				'existing overrides keep working.'
		},
		{
			id: 'outline',
			label: '.ck-button_outline',
			tokens: [
				{ name: '--ck-button-outline-color', description: 'The color of the label, the icon, and the border.' },
				{ name: '--ck-button-outline-border-color', description: 'The border color, when it should differ from the label.' },
				{ name: '--ck-button-outline-background', description: 'The background.' },
				{ name: '--ck-button-outline-hover-background', description: 'The background of a hovered button.', state: 'hover' },
				{
					name: '--ck-button-outline-active-background',
					description: 'The background of a pressed or toggled-on button.',
					state: 'active'
				},
				{
					name: '--ck-button-outline-active-hover-background',
					description: 'The background of a hovered button that is pressed or toggled on.',
					state: 'on'
				}
			],
			note: 'The border width and style follow `--ck-button-border`.'
		},
		{
			id: 'surface',
			label: '.ck-button_surface',
			tokens: [
				{
					name: '--ck-button-surface-background',
					description: 'The background of a hovered, focused, pressed, or toggled-on button.'
				},
				{ name: '--ck-button-surface-border-color', description: 'The border color of a toggled-on button.', state: 'on' }
			]
		},
		{
			id: 'standard',
			label: '.ck-button_standard',
			tokens: [
				{ name: '--ck-button-standard-min-width', description: 'The minimum width.' }
			]
		},
		{
			id: 'small',
			label: '.ck-button_small',
			tokens: [
				{ name: '--ck-button-small-font-size', description: 'The font size of the label. The icon scales with it.' },
				{ name: '--ck-button-small-padding', description: 'The padding of a button with a text label.' },
				{
					name: '--ck-button-small-icon-padding',
					description: 'The padding of a button without a text label. With a 16px icon and the border, the button is ' +
						'a 24px square.'
				},
				{ name: '--ck-button-small-min-width', description: 'The minimum width of a button with a text label.' },
				{ name: '--ck-button-small-border-radius', description: 'The corner radius.' }
			],
			note: 'The theme reads the legacy `--ck-font-size-small` name first, so its existing overrides keep working.'
		},
		{
			id: 'disabled',
			label: 'isEnabled: false',
			tokens: [
				{ name: '--ck-button-default-disabled-background-color', description: 'The background of a disabled button.' },
				{ name: '--ck-button-opacity-disabled', description: 'The opacity of the label and the icon of a disabled button.' },
				{ name: '--ck-button-disabled-focus-shadow', description: 'The shadow of a focused disabled button.', state: 'focus' }
			],
			note: 'The action and the toggled-on buttons have their own disabled tokens, listed in their sections. The theme ' +
				'reads the legacy `--ck-disabled-opacity` and `--ck-color-button-default-disabled-background` names first, so ' +
				'their existing overrides keep working.'
		},
		{
			id: 'on',
			label: 'isOn: true',
			tokens: [
				{ name: '--ck-button-on-background-color', description: 'The background.' },
				{ name: '--ck-button-on-hover-background-color', description: 'The background of a hovered button.', state: 'hover' },
				{ name: '--ck-button-on-active-background-color', description: 'The background of a pressed button.', state: 'active' },
				{
					name: '--ck-button-on-disabled-background-color',
					description: 'The background of a disabled button.',
					state: 'disabled'
				},
				{ name: '--ck-button-on-text-color', description: 'The color of the label and the icon.' },
				{
					name: '--ck-button-on-border',
					description: 'The border, as a shorthand like `--ck-button-border`. A focused button keeps its width and style, ' +
						'in the focus border color.'
				}
			],
			note: 'The theme reads the legacy `--ck-color-button-on-*` names first, so their existing overrides keep working.'
		}
	]
};
