/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Input section of the UI components guide, which is also the home of the labeled field tokens.
 * See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'input',
	files: [ 'components/input/input.css', 'components/labeledfield/labeledfieldview.css' ],
	footer: 'Override an input token to restyle text fields. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'InputView, LabeledFieldView',
			tokens: [
				{ name: '--ck-input-width' },
				{ name: '--ck-input-text-width' },
				{ name: '--ck-input-padding' },
				{ name: '--ck-input-font-size' },
				{ name: '--ck-input-border-radius' },
				{ name: '--ck-input-border' },
				{ name: '--ck-input-border-color' },
				{ name: '--ck-input-background-color' },
				{ name: '--ck-input-text-color' },
				{ name: '--ck-input-focus-border-color', state: 'focus' },
				{ name: '--ck-input-error-border-color', state: 'error' },
				{ name: '--ck-input-disabled-background-color', state: 'disabled' },
				{ name: '--ck-input-disabled-border-color', state: 'disabled' },
				{ name: '--ck-input-disabled-text-color' },
				{ name: '--ck-input-min-height-small' },
				{ name: '--ck-input-padding-small' },
				{ name: '--ck-labeled-field-label-background-color' },
				{ name: '--ck-labeled-field-label-start-gap' },
				{ name: '--ck-labeled-field-label-font-size' }
			],
			note: 'The theme reads the legacy `--ck-color-input-*` and `--ck-color-labeled-field-label-background` names ' +
				'first, so their existing overrides keep working.'
		}
	]
};
