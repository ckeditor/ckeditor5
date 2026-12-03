/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { IconView } from 'ckeditor5';
import * as icons from 'ckeditor5';
import './ui-icons.css';

const grid = document.querySelector( '.ui-icons' );

// A tooltip is centered over its cell. For a cell at an edge of the grid, it moves inward to stay inside the grid.
grid.addEventListener( 'mouseover', event => {
	const tooltip = event.target.closest( '.ui-icon-grid__cell' )?.querySelector( '.ui-icon-grid__tooltip' );

	if ( !tooltip ) {
		return;
	}

	tooltip.style.removeProperty( '--ui-icon-grid-tooltip-shift' );

	const tooltipRect = tooltip.getBoundingClientRect();
	const gridRect = grid.getBoundingClientRect();
	const shift = Math.max( gridRect.left - tooltipRect.left, 0 ) || Math.min( gridRect.right - tooltipRect.right, 0 );

	if ( shift ) {
		tooltip.style.setProperty( '--ui-icon-grid-tooltip-shift', `${ shift }px` );
	}
} );

Object
	.entries( icons )

	/**
	 * The `@ckeditor/ckeditor5-icons` import actually resolves to `ckeditor5`,
	 * so it includes everything we export from the `ckeditor5` package. For this
	 * reason, we need to filter out only the icons.
	 */
	.filter( ( [ key, value ] ) => key.startsWith( 'Icon' ) && typeof value === 'string' && value.startsWith( '<svg' ) )
	.sort( ( [ a ], [ b ] ) => a.localeCompare( b ) )
	.forEach( ( [ name, value ] ) => {
		const icon = new IconView();

		icon.content = value;
		icon.render();

		// `IconView` hides its SVG from screen readers, so the cell carries the name of the icon. The cell is not
		// focusable, because clicking an icon does nothing. The tooltip is a visual help for the pointer only.
		const cell = document.createElement( 'div' );
		const tooltip = document.createElement( 'span' );

		cell.className = 'ui-icon-grid__cell';
		cell.setAttribute( 'role', 'img' );
		cell.setAttribute( 'aria-label', name );

		tooltip.className = 'ui-icon-grid__tooltip';
		tooltip.setAttribute( 'aria-hidden', 'true' );
		tooltip.textContent = name;

		cell.append( icon.element, tooltip );
		grid.append( cell );
	} );
