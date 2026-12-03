/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import {
	ClassicEditor,
	Essentials,
	IconCheck,
	IconCancel,
	ButtonView,
	TooltipManager
} from 'ckeditor5';
import './ui-canvas.css';

const actionButton = new ButtonView();
actionButton.set( {
	label: 'Action button',
	withText: true,
	class: 'ck-button-action'
} );
actionButton.render();

const cancelButton = new ButtonView();
cancelButton.set( {
	label: 'Cancel',
	withText: false,
	icon: IconCancel,
	class: 'ck-button-cancel',
	tooltip: true
} );
cancelButton.render();

const outlineButton = new ButtonView();
outlineButton.set( {
	label: 'Outline button',
	withText: true,
	class: 'ck-button_outline'
} );
outlineButton.render();

const surfaceButton = new ButtonView();
surfaceButton.set( {
	label: 'Surface button',
	withText: true,
	isOn: true,
	class: 'ck-button_surface'
} );
surfaceButton.render();

const standardButton = new ButtonView();
standardButton.set( {
	label: 'OK',
	withText: true,
	class: 'ck-button_standard'
} );
standardButton.render();

const smallButton = new ButtonView();
smallButton.set( {
	label: 'Small button',
	withText: true,
	class: 'ck-button_small'
} );
smallButton.render();

const boldButton = new ButtonView();
boldButton.set( {
	label: 'Bold button',
	withText: true,
	class: 'ck-button-bold'
} );
boldButton.render();

const saveButton = new ButtonView();
saveButton.set( {
	label: 'Save',
	withText: false,
	icon: IconCheck,
	class: 'ck-button-save',
	tooltip: true
} );
saveButton.render();

const keystrokeButton = new ButtonView();
keystrokeButton.set( {
	label: 'Italic',
	withText: true,
	withKeystroke: true,
	keystroke: 'Ctrl+I'
} );
keystrokeButton.render();

const tooltipButton = new ButtonView();
tooltipButton.set( {
	label: 'Tooltip button',
	withText: true,
	tooltip: 'The content of the tooltip',
	tooltipPosition: 's'
} );
tooltipButton.render();

const buttons = [
	actionButton, saveButton, cancelButton, outlineButton, surfaceButton, standardButton, smallButton,
	boldButton, keystrokeButton, tooltipButton
];

document.querySelector( '.ui-button' ).append( ...buttons.map( button => button.element ) );

ClassicEditor
	.create( {
		attachTo: document.querySelector( '#ui-button-editor' ),
		plugins: [ Essentials ]
	} )
	.then( editor => {
		window.tooltipManager = new TooltipManager( editor );
	} )
	.catch( error => {
		console.error( error.stack );
	} );
