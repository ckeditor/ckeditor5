/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ColorSelectorView, Locale } from 'ckeditor5';
import './ui-canvas.css';

const locale = new Locale();

const colors = [
	{ color: 'hsl(0, 0%, 0%)', label: 'Black', options: { hasBorder: false } },
	{ color: 'hsl(0, 0%, 60%)', label: 'Gray', options: { hasBorder: false } },
	{ color: 'hsl(0, 0%, 100%)', label: 'White', options: { hasBorder: true } },
	{ color: 'hsl(0, 75%, 60%)', label: 'Red', options: { hasBorder: false } },
	{ color: 'hsl(120, 75%, 60%)', label: 'Green', options: { hasBorder: false } },
	{ color: 'hsl(240, 75%, 60%)', label: 'Blue', options: { hasBorder: false } }
];

const colorSelector = new ColorSelectorView( locale, {
	colors,
	columns: 6,
	removeButtonLabel: 'Remove color',
	colorPickerLabel: 'Color picker',
	colorPickerViewConfig: { format: 'hsl' }
} );

colorSelector.render();
colorSelector.appendUI();

// The color selected before the color picker opened, restored when the user cancels the color picker.
let colorBeforePicker;

// Marks the picked color as selected. The "Save" button of the color picker goes back to the color grid.
colorSelector.on( 'execute', ( evt, data ) => {
	if ( data.source === 'colorPickerSaveButton' ) {
		colorSelector.showColorGridsFragment();

		return;
	}

	colorSelector.selectedColor = data.value;
	colorSelector.updateSelectedColors();
} );

colorSelector.on( 'colorPicker:show', () => {
	colorBeforePicker = colorSelector.selectedColor;
} );

// The "Cancel" button of the color picker restores the previous color and goes back to the color grid.
colorSelector.on( 'colorPicker:cancel', () => {
	colorSelector.selectedColor = colorBeforePicker;
	colorSelector.updateSelectedColors();
	colorSelector.showColorGridsFragment();
} );

document.querySelector( '.ui-color-selector' ).append( colorSelector.element );
