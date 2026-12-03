/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ButtonView, addToolbarToDropdown, createDropdown, Locale } from 'ckeditor5';
import './ui-canvas.css';

const locale = new Locale();

const button = new ButtonView();
button.set( { label: 'Button', withText: true } );
const buttons = [ button ];

const enabledDropdown = createDropdown( locale );
enabledDropdown.buttonView.set( {
	label: 'Enabled state',
	isEnabled: true,
	withText: true
} );
addToolbarToDropdown( enabledDropdown, buttons );
enabledDropdown.render();

const disabledDropdown = createDropdown( locale );
disabledDropdown.buttonView.set( {
	label: 'Disabled state',
	isEnabled: false,
	withText: true
} );
disabledDropdown.render();

const dropdowns = [ enabledDropdown, disabledDropdown ];

document.querySelector( '.ui-dropdown-states' ).append( ...dropdowns.map( dropdown => dropdown.element ) );
