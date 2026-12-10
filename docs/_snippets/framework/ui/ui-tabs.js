/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { TabButtonView, Locale, IconBold, IconItalic, IconUnderline } from 'ckeditor5';
import './ui-canvas.css';

const locale = new Locale();

// Creates a group of tabs in which only the clicked tab is selected.
function createTabs( definitions, side ) {
	const tabs = definitions.map( definition => {
		const tab = new TabButtonView( locale, { side } );

		tab.set( definition );
		tab.render();

		return tab;
	} );

	for ( const tab of tabs ) {
		tab.on( 'execute', () => {
			for ( const otherTab of tabs ) {
				otherTab.isOn = otherTab === tab;
			}
		} );
	}

	tabs[ 0 ].isOn = true;

	return tabs;
}

const textTabs = createTabs( [
	{ label: 'General', withText: true },
	{ label: 'Advanced', withText: true },
	{ label: 'About', withText: true }
], 'top' );

const iconTabs = createTabs( [
	{ label: 'Bold', icon: IconBold },
	{ label: 'Italic', icon: IconItalic },
	{ label: 'Underline', icon: IconUnderline }
], 'left' );

const textTabsRow = document.createElement( 'div' );
textTabsRow.style.display = 'flex';
textTabsRow.append( ...textTabs.map( tab => tab.element ) );

const iconTabsColumn = document.createElement( 'div' );
iconTabsColumn.style.display = 'flex';
iconTabsColumn.style.flexDirection = 'column';
iconTabsColumn.append( ...iconTabs.map( tab => tab.element ) );

document.querySelector( '.ui-tabs' ).append( textTabsRow, iconTabsColumn );
