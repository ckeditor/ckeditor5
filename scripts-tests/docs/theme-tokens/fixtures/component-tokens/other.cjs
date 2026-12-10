/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

// The other component, whose tokens the widget reads, so its rows are page tokens of the widget panels.
module.exports = {
	id: 'other',
	files: [ 'components/other/other.css' ],
	panels: [
		{
			id: 'all',
			label: 'OtherView',
			tokens: [
				{ name: '--ck-other-size' },
				{ name: '--ck-other-border' }
			]
		}
	]
};
