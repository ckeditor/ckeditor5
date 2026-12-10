/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panel of the Dialog section of the UI components guide, which is also the home of the form header tokens.
 * The Modal section links to it. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'dialog',
	files: [ 'components/dialog/dialog.css', 'components/formheader/formheader.css' ],
	footer: 'Override a dialog token to restyle dialogs. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'all',
			label: 'DialogView, FormHeaderView',
			tokens: [
				{ name: '--ck-dialog-max-height' },
				{ name: '--ck-dialog-max-width' },
				{ name: '--ck-dialog-border-radius' },
				{ name: '--ck-dialog-border' },
				{ name: '--ck-dialog-shadow' },
				{ name: '--ck-dialog-background-color' },
				{ name: '--ck-dialog-overlay-background-color' },
				{ name: '--ck-dialog-header-background' },
				{ name: '--ck-dialog-header-padding' },
				{ name: '--ck-dialog-content-padding' },
				{ name: '--ck-dialog-actions-padding' },
				{ name: '--ck-dialog-actions-gap' },
				{ name: '--ck-form-header-height' },
				{ name: '--ck-form-header-padding' },
				{ name: '--ck-form-header-padding-block' },
				{ name: '--ck-form-header-with-back-button-padding-inline-start' },
				{ name: '--ck-form-header-label-font-size' },
				{ name: '--ck-form-header-background' },
				{ name: '--ck-form-header-text-color' }
			],
			note: 'The form header tokens also style the headers of forms in balloons. The theme reads the legacy ' +
				'`--ck-color-dialog-background`, `--ck-dialog-drop-shadow`, and `--ck-color-dialog-form-header-border` names ' +
				'first, so their existing overrides keep working.'
		}
	]
};
