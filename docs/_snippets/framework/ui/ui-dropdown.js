/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import {
	ButtonView,
	SplitButtonView,
	addListToDropdown,
	addToolbarToDropdown,
	createDropdown,
	UIModel,
	IconBold,
	IconItalic,
	Collection,
	Locale
} from 'ckeditor5';
import './ui-canvas.css';

const locale = new Locale();

const collection = new Collection();
collection.add( {
	type: 'button',
	model: new UIModel( {
		label: 'Button',
		withText: true
	} )
} );
collection.add( {
	type: 'switchbutton',
	model: new UIModel( {
		label: 'Switch button',
		withText: true
	} )
} );

const listDropdown = createDropdown( locale );
listDropdown.buttonView.set( {
	label: 'List dropdown',
	withText: true
} );
addListToDropdown( listDropdown, collection );
listDropdown.render();

const bold = new ButtonView();
const italic = new ButtonView();

bold.set( { label: 'Bold', withText: false, icon: IconBold } );
italic.set( { label: 'Italic', withText: false, icon: IconItalic } );

const buttons = [ bold, italic ];

const toolbarDropdown = createDropdown( locale );
toolbarDropdown.buttonView.set( {
	label: 'Toolbar dropdown',
	withText: true
} );
addToolbarToDropdown( toolbarDropdown, buttons );
toolbarDropdown.render();

const splitButtonDropdown = createDropdown( locale, SplitButtonView );
addToolbarToDropdown( splitButtonDropdown, [ ...buttons ] );
splitButtonDropdown.buttonView.set( {
	label: 'Split button dropdown',
	withText: true
} );
splitButtonDropdown.render();

const dropdowns = [ listDropdown, toolbarDropdown, splitButtonDropdown ];

document.querySelector( '.ui-dropdown' ).append( ...dropdowns.map( dropdown => dropdown.element ) );
