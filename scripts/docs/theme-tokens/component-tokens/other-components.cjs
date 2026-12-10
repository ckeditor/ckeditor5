/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The token panels of the Other components appendix of the UI components guide: one panel for each component without a
 * section of its own, with its tokens in the order of its files. A new token in one of these files is a one-line change
 * here. Only the editor UI panel has a note. See `button.cjs` for the format of the data.
 */

module.exports = {
	id: 'other-components',
	files: [
		'components/toolbar/blocktoolbar.css',
		'components/collapsible/collapsible.css',
		'components/editorui/editorui.css',
		'components/editorui/accessibilityhelp.css',
		'components/form/form.css',
		'components/responsive-form/responsiveform.css',
		'components/formrow/formrow.css',
		'components/panel/stickypanel.css'
	],
	footer: 'Override a component token to restyle only that component. Click a source token to see how it resolves.',
	panels: [
		{
			id: 'block-toolbar',
			label: 'BlockButtonView',
			tokens: [
				{ name: '--ck-block-toolbar-button-size' }
			]
		},
		{
			id: 'collapsible',
			label: '.ck-collapsible',
			tokens: [
				{ name: '--ck-collapsible-padding' },
				{ name: '--ck-collapsible-children-padding' },
				{ name: '--ck-collapsible-button-border-radius' },
				{ name: '--ck-collapsible-button-font-weight' }
			]
		},
		{
			id: 'editor-ui',
			label: 'EditorUIView, AccessibilityHelpContentView',
			tokens: [
				{ name: '--ck-editor-editable-padding' },
				{ name: '--ck-editor-outer-radius' },
				{ name: '--ck-editor-sticky-panel-outer-radius' },
				{ name: '--ck-editor-frame-border-radius' },
				{ name: '--ck-editor-sticky-panel-border-radius' },
				{ name: '--ck-editor-frame-border' },
				{ name: '--ck-editor-frame-border-color' },
				{ name: '--ck-editor-editable-border-color' },
				{ name: '--ck-editor-editable-background' },
				{ name: '--ck-editor-editable-blurred-selection-background' },
				{ name: '--ck-editor-editable-focus-border-color', state: 'focus' },
				{ name: '--ck-editor-editable-focus-shadow', state: 'focus' },
				{ name: '--ck-accessibility-help-dialog-max-height' },
				{ name: '--ck-accessibility-help-dialog-max-width' },
				{ name: '--ck-accessibility-help-dialog-item-divider-width' },
				{ name: '--ck-accessibility-help-dialog-border-color' },
				{ name: '--ck-accessibility-help-dialog-code-background-color' },
				{ name: '--ck-accessibility-help-dialog-kbd-shadow-color' }
			],
			note: 'The classic editor and the fullscreen page do not fall back to `transparent`: they read ' +
				'`--ck-editor-editable-background` with the ' +
				'{@link framework/theme-token-reference#--ck-color-surface-canvas canvas color} as the fallback.'
		},
		{
			id: 'form',
			label: '.ck-form',
			tokens: [
				{ name: '--ck-form-default-width' },
				{ name: '--ck-form-padding' },
				{ name: '--ck-form-content-padding-bottom' }
			]
		},
		{
			id: 'responsive-form',
			label: '.ck-responsive-form',
			tokens: [
				{ name: '--ck-responsive-form-padding' },
				{ name: '--ck-responsive-form-divider-border' }
			]
		},
		{
			id: 'form-row',
			label: 'FormRowView',
			tokens: [
				{ name: '--ck-form-row-padding' },
				{ name: '--ck-form-row-edge-padding-top' },
				{ name: '--ck-form-row-edge-padding-bottom' },
				{ name: '--ck-form-row-edge-gap-top' },
				{ name: '--ck-form-row-edge-gap-bottom' },
				{ name: '--ck-form-row-label-font-size' }
			]
		},
		{
			id: 'sticky-panel',
			label: 'StickyPanelView',
			tokens: [
				{ name: '--ck-sticky-panel-uniform-border-radius' },
				{ name: '--ck-sticky-panel-content-shadow' }
			]
		}
	]
};
