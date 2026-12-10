/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

// A component with two CSS files, whose tokens read the tokens of the other fixture component.
module.exports = {
	id: 'widget',
	files: [ 'components/widget/widget.css', 'components/widget/widget-part.css' ],
	footer: 'Override a widget token to restyle only widgets.',
	panels: [
		{
			id: 'all',
			label: 'WidgetView',
			tokens: [
				{ name: '--ck-widget-background' },
				{ name: '--ck-widget-padding' },
				{ name: '--ck-widget-border-radius' },
				{ name: '--ck-widget-gap' },
				{ name: '--ck-widget-focus-border-color', state: 'focus' },
				{ name: '--ck-widget-active-border-color', state: 'active' },
				{ name: '--ck-widget-text-color' },
				{ name: '--ck-widget-hover-text-color', state: 'hover' },
				{ name: '--ck-widget-outline' },
				{ name: '--ck-widget-border' },
				{ name: '--ck-widget-opacity-disabled', state: 'disabled' },
				{ name: '--ck-widget-icon-size' }
			],
			note: 'See the {@link framework/theme-customization theme customization} guide.'
		},
		{
			id: 'on',
			label: 'isOn: true',
			tokens: [
				{ name: '--ck-widget-on-border' }
			]
		},
		{
			id: 'part',
			label: '.ck-widget__part',
			tokens: [
				{ name: '--ck-widget-part-background' },
				{ name: '--ck-widget-part-gap' }
			]
		},
		{
			id: 'container',
			label: '.ck-widget-container',
			tokens: [
				{ name: '--ck-widget-context-border' },
				{ name: '--ck-widget-context-radius' },
				{ name: '--ck-widget-old-padding' }
			]
		}
	]
};
