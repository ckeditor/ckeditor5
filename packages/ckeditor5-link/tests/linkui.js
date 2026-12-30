/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createEditorUIIframe, dispatchMouseDown } from '@ckeditor/ckeditor5-ui/tests/_utils/iframe.js';
import { IconBookmarkMedium, IconBookmarkSmall, IconLink } from '@ckeditor/ckeditor5-icons';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';

import { indexOf, keyCodes, env } from '@ckeditor/ckeditor5-utils';
import { _getModelData, _setModelData, _getViewData, ClickObserver } from '@ckeditor/ckeditor5-engine';
import { Essentials } from '@ckeditor/ckeditor5-essentials';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { BlockQuote } from '@ckeditor/ckeditor5-block-quote';
import { BoldEditing } from '@ckeditor/ckeditor5-basic-styles';
import { ContextualBalloon, ButtonView, View, MenuBarMenuListItemButtonView, ToolbarView, BalloonToolbar } from '@ckeditor/ckeditor5-ui';
import { toWidget } from '@ckeditor/ckeditor5-widget';

import { LinkEditing } from '../src/linkediting.js';
import { LinkUI } from '../src/linkui.js';
import { LinkFormView } from '../src/ui/linkformview.js';
import { LinkPreviewButtonView } from '../src/ui/linkpreviewbuttonview.js';
import { LinkPropertiesView } from '../src/ui/linkpropertiesview.js';
import { LinkManualDecorator } from '../src/utils/manualdecorator.js';

describe( 'LinkUI', () => {
	let editor, model, linkUIFeature, linkButton, balloon, formView, toolbarView, editorElement, propertiesView;

	beforeEach( async () => {
		editorElement = document.createElement( 'div' );
		document.body.appendChild( editorElement );

		editor = await ClassicTestEditor.create( editorElement, {
			plugins: [ Essentials, LinkEditing, LinkUI, Paragraph, BlockQuote, BoldEditing ]
		} );

		model = editor.model;
		linkUIFeature = editor.plugins.get( LinkUI );
		linkButton = editor.ui.componentFactory.create( 'link' );
		balloon = editor.plugins.get( ContextualBalloon );

		// There is no point to execute BalloonPanelView attachTo and pin methods so lets override it.
		vi.spyOn( balloon.view, 'attachTo' ).mockReturnValue( {} );
		vi.spyOn( balloon.view, 'pin' ).mockReturnValue( {} );
	} );

	afterEach( () => {
		editorElement.remove();

		return editor.destroy();
	} );

	it( 'should be named', () => {
		expect( LinkUI.pluginName ).toBe( 'LinkUI' );
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( LinkUI.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( LinkUI.isPremiumPlugin ).toBe( false );
	} );

	it( 'should load ContextualBalloon', () => {
		expect( editor.plugins.get( ContextualBalloon ) ).toBeInstanceOf( ContextualBalloon );
	} );

	it( 'should add keystroke accessibility info', () => {
		expect( editor.accessibility.keystrokeInfos.get( 'contentEditing' ).groups.get( 'common' ).keystrokes ).toEqual(
			expect.arrayContaining( [
				{
					label: 'Create link',
					keystroke: 'Ctrl+K'
				}
			] )
		);

		expect( editor.accessibility.keystrokeInfos.get( 'contentEditing' ).groups.get( 'common' ).keystrokes ).toEqual(
			expect.arrayContaining( [
				{
					label: 'Move out of a link',
					keystroke: [
						[ 'arrowleft', 'arrowleft' ],
						[ 'arrowright', 'arrowright' ]
					]
				}
			] )
		);
	} );

	describe( 'init', () => {
		it( 'should register click observer', () => {
			expect( editor.editing.view.getObserver( ClickObserver ) ).toBeInstanceOf( ClickObserver );
		} );

		it( 'should not create #toolbarView', () => {
			expect( linkUIFeature.toolbarView ).toBeNull();
		} );

		it( 'should not create #formView', () => {
			expect( linkUIFeature.formView ).toBeNull();
		} );

		describe( 'the "link" toolbar button', () => {
			beforeEach( () => {
				linkButton = editor.ui.componentFactory.create( 'link' );
			} );

			testButton( 'link', 'Link', ButtonView );

			it( 'should have #tooltip', () => {
				expect( linkButton.tooltip ).toBe( true );
			} );

			it( 'should have #isToggleable', () => {
				expect( linkButton.isToggleable ).toBe( true );
			} );
		} );

		describe( 'the "menuBar:link" menu bar button', () => {
			beforeEach( () => {
				linkButton = editor.ui.componentFactory.create( 'menuBar:link' );
			} );

			testButton( 'link', 'Link', MenuBarMenuListItemButtonView );
		} );

		function testButton( featureName, label, Component ) {
			it( 'should register feature component', () => {
				expect( linkButton ).toBeInstanceOf( Component );
			} );

			it( 'should create UI component with correct attribute values', () => {
				expect( linkButton.isOn ).toBe( false );
				expect( linkButton.label ).toBe( label );
				expect( linkButton.icon ).toBe( IconLink );
				expect( linkButton.keystroke ).toBe( 'Ctrl+K' );
			} );

			it( 'should display the link UI when executed', () => {
				const spy = vi.spyOn( linkUIFeature, '_showUI' ).mockReturnValue( {} );

				linkButton.fire( 'execute' );

				expect( spy ).toHaveBeenCalledExactlyOnceWith( true );
			} );

			it( `should bind #isEnabled to ${ featureName } command`, () => {
				const command = editor.commands.get( featureName );

				expect( linkButton.isOn ).toBe( false );

				const initState = command.isEnabled;
				expect( linkButton.isEnabled ).toBe( initState );

				command.isEnabled = !initState;
				expect( linkButton.isEnabled ).toBe( !initState );
			} );

			it( 'should toggle the link UI with hidden back button', () => {
				linkButton.fire( 'execute' );

				expect( linkUIFeature.formView.backButtonView.isVisible ).toBe( false );
			} );

			it( 'should open on-top of the toolbar if the link is selected', () => {
				_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text></paragraph>' );

				linkButton.fire( 'execute' );

				expect( balloon.visibleView ).toBe( linkUIFeature.formView );
			} );

			it( 'should scroll to the selection when the button is executed', () => {
				const scrollSpy = vi.spyOn( editor.editing.view, 'scrollToTheSelection' );

				linkButton.fire( 'execute' );

				expect( scrollSpy ).toHaveBeenCalledOnce();
			} );
		}

		describe( 'the "linkPreview" toolbar button', () => {
			let button;

			beforeEach( () => {
				button = editor.ui.componentFactory.create( 'linkPreview' );
			} );

			it( 'should be a LinkPreviewButtonView instance', () => {
				expect( button ).toBeInstanceOf( LinkPreviewButtonView );
			} );

			it( 'should bind "href" to link command value', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.value = 'foo';
				expect( button.href ).toBe( 'foo' );

				linkCommand.value = 'bar';
				expect( button.href ).toBe( 'bar' );
			} );

			it( 'should not use unsafe href', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.value = 'javascript:alert(1)';

				expect( button.href ).toBe( '#' );
			} );

			it( 'should be enabled when command has a value', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.value = null;
				expect( button.isEnabled ).toBe( false );

				linkCommand.value = 'foo';
				expect( button.isEnabled ).toBe( true );
			} );

			it( 'should use tooltip text depending on the command value', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.value = 'foo';
				expect( button.tooltip ).toBe( 'Open link in new tab' );

				linkCommand.value = '#foo';
				expect( button.tooltip ).toBe( 'Open link in new tab' );
			} );

			it( 'should not use icon', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.value = 'foo';
				expect( button.icon ).toBe( undefined );

				linkCommand.value = '#foo';
				expect( button.icon ).toBe( undefined );
			} );

			it( 'should reset button labels when command is blank', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.value = 'foo';
				expect( button.icon ).toBe( undefined );

				linkCommand.value = undefined;
				expect( button.icon ).toBe( undefined );
				expect( button.label ).toBeUndefined();
				expect( button.tooltip ).toBe( 'Open link in new tab' );
			} );

			it( 'should set no URL label when command returns empty link', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.value = 'foo';
				expect( button.icon ).toBe( undefined );

				linkCommand.value = '';
				expect( button.icon ).toBeUndefined();
				expect( button.label ).toBe( 'This link has no URL' );
				expect( button.tooltip ).toBe( false );
			} );
		} );

		describe( 'the "unlink" toolbar button', () => {
			let button;

			beforeEach( () => {
				button = editor.ui.componentFactory.create( 'unlink' );
			} );

			it( 'should be a ButtonView instance', () => {
				expect( button ).toBeInstanceOf( ButtonView );
			} );

			it( 'should set button properties', () => {
				expect( button.label ).toBe( 'Unlink' );
				expect( button.tooltip ).toBe( true );
				expect( button.icon ).not.toBeUndefined();
			} );

			it( 'should bind enabled state to unlink command', () => {
				const unlinkCommand = editor.commands.get( 'unlink' );

				unlinkCommand.isEnabled = true;
				expect( button.isEnabled ).toBe( true );

				unlinkCommand.isEnabled = false;
				expect( button.isEnabled ).toBe( false );
			} );

			it( 'should trigger unlink command and hide UI on execute', () => {
				const unlinkCommand = editor.commands.get( 'unlink' );
				const stubCommand = vi.spyOn( unlinkCommand, 'execute' );
				const stubHideUI = vi.spyOn( linkUIFeature, '_hideUI' );

				button.fire( 'execute' );

				expect( stubCommand ).toHaveBeenCalledOnce();
				expect( stubHideUI ).toHaveBeenCalledOnce();
			} );
		} );

		describe( 'the "editLink" toolbar button', () => {
			let button;

			beforeEach( () => {
				button = editor.ui.componentFactory.create( 'editLink' );
			} );

			it( 'should be a ButtonView instance', () => {
				expect( button ).toBeInstanceOf( ButtonView );
			} );

			it( 'should set button properties', () => {
				expect( button.label ).toBe( 'Edit link' );
				expect( button.tooltip ).toBe( true );
				expect( button.icon ).not.toBeUndefined();
			} );

			it( 'should bind enabled state to link command', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.isEnabled = true;
				expect( button.isEnabled ).toBe( true );

				linkCommand.isEnabled = false;
				expect( button.isEnabled ).toBe( false );
			} );

			it( 'should add form view to the balloon on execute', () => {
				const stubAddForm = vi.spyOn( linkUIFeature, '_addFormView' );

				button.fire( 'execute' );

				expect( stubAddForm ).toHaveBeenCalledOnce();
			} );

			it( 'should open link form view with back button', () => {
				const linkCommand = editor.commands.get( 'link' );

				// Simulate link selection.
				linkCommand.isEnabled = true;
				linkCommand.value = 'http://ckeditor.com';

				button.fire( 'execute' );

				expect( linkUIFeature.formView.backButtonView.isVisible ).toBe( true );
			} );

			it( 'should open link form view with back button (empty link)', () => {
				const linkCommand = editor.commands.get( 'link' );

				// Simulate link selection.
				linkCommand.isEnabled = true;
				linkCommand.value = '';

				button.fire( 'execute' );

				expect( linkUIFeature.formView.backButtonView.isVisible ).toBe( true );
			} );
		} );

		describe( 'the "linkProperties" toolbar button', () => {
			let button;

			beforeEach( () => {
				button = editor.ui.componentFactory.create( 'linkProperties' );
				editor.commands.get( 'link' ).manualDecorators.add( new LinkManualDecorator( {
					id: 'linkIsBar',
					label: 'Bar',
					attributes: {
						target: '_blank'
					}
				} ) );
			} );

			it( 'should be a ButtonView instance', () => {
				expect( button ).toBeInstanceOf( ButtonView );
			} );

			it( 'should set button properties', () => {
				expect( button.label ).toBe( 'Link properties' );
				expect( button.tooltip ).toBe( true );
				expect( button.icon ).not.toBeUndefined();
			} );

			it( 'should be disabled if there is no link (command value is `undefined`) or the command is disabled', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.value = 'http://ckeditor.com';
				expect( button.isEnabled ).toBe( true );

				linkCommand.isEnabled = false;
				expect( button.isEnabled ).toBe( false );

				linkCommand.isEnabled = true;
				linkCommand.value = undefined;
				expect( button.isEnabled ).toBe( false );
			} );

			it( 'should be enabled for a link with an empty URL (e.g. when `config.link.allowCreatingEmptyLinks` is used)', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.isEnabled = true;
				linkCommand.value = '';

				expect( button.isEnabled ).toBe( true );
			} );

			it( 'should be disabled if there are no manual decorators', () => {
				const linkCommand = editor.commands.get( 'link' );

				linkCommand.isEnabled = false;

				expect( button.isEnabled ).toBe( false );

				linkCommand.manualDecorators.clear();
				linkCommand.isEnabled = true;

				expect( button.isEnabled ).toBe( false );
			} );

			it( 'should add properties view to the balloon on execute', () => {
				const stubAddProperties = vi.spyOn( linkUIFeature, '_addPropertiesView' ).mockImplementation( () => {} );

				button.fire( 'execute' );

				expect( stubAddProperties ).toHaveBeenCalledOnce();
			} );

			it( 'should not be available in the toolbar if there are no manual decorators', () => {
				let items = Array.from( linkUIFeature._createToolbarView().items ).map( item => item.label );

				expect( items ).toContain( 'Link properties' );

				editor.commands.get( 'link' ).manualDecorators.clear();
				items = Array.from( linkUIFeature._createToolbarView().items ).map( item => item.label );
				expect( items ).not.toContain( 'Link properties' );
			} );
		} );
	} );

	describe( '_showUI()', () => {
		let balloonAddSpy;

		beforeEach( () => {
			balloonAddSpy = vi.spyOn( balloon, 'add' );
			editor.editing.view.document.isFocused = true;
		} );

		it( 'should create #toolbarView', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._showUI();

			expect( linkUIFeature.toolbarView ).toBeInstanceOf( ToolbarView );
		} );

		it( 'should create #formView', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._showUI();

			expect( linkUIFeature.formView ).toBeInstanceOf( LinkFormView );
		} );

		it( 'should not throw if the UI is already visible', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._showUI();

			expect( () => {
				linkUIFeature._showUI();
			} ).not.toThrow();
		} );

		it( 'should add #formView to the balloon and attach the balloon to the selection when text fragment is selected', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._showUI();
			formView = linkUIFeature.formView;

			const expectedRange = getMarkersRange( editor );

			expect( balloon.visibleView ).toBe( formView );
			expect( balloonAddSpy ).toHaveBeenCalledWith( {
				view: formView,
				position: {
					target: expect.any( Range )
				}
			} );

			assertDomRange( expectedRange, balloonAddSpy.mock.calls[ 0 ][ 0 ].position.target );
		} );

		it( 'should add #formView to the balloon and attach the balloon to the marker element when selection is collapsed', () => {
			// (https://github.com/ckeditor/ckeditor5/issues/7926)
			_setModelData( editor.model, '<paragraph>f[]oo</paragraph>' );
			linkUIFeature._showUI();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;

			const expectedRange = getMarkersRange( editor );

			expect( balloon.visibleView ).toBe( formView );
			expect( balloonAddSpy ).toHaveBeenCalledWith( {
				view: formView,
				position: {
					target: expect.any( Range )
				}
			} );
			assertDomRange( expectedRange, balloonAddSpy.mock.calls[ 0 ][ 0 ].position.target );
		} );

		it( 'should add #toolbarView to the balloon and attach the balloon to the link element when collapsed selection is inside ' +
			'that link',
		() => {
			_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text></paragraph>' );
			const linkElement = editor.editing.view.getDomRoot().querySelector( 'a' );

			linkUIFeature._showUI();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;

			expect( balloon.visibleView ).toBe( toolbarView );

			const addSpyCallArgs = balloonAddSpy.mock.calls[ 0 ][ 0 ];

			expect( addSpyCallArgs.view ).toBe( toolbarView );
			expect( addSpyCallArgs.position.target ).toBeTypeOf( 'function' );
			expect( addSpyCallArgs.position.target() ).toBe( linkElement );
		} );

		// #https://github.com/ckeditor/ckeditor5-link/issues/181
		it( 'should add #formView to the balloon when collapsed selection is inside the link and #toolbarView is already visible', () => {
			_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text></paragraph>' );
			const linkElement = editor.editing.view.getDomRoot().querySelector( 'a' );

			linkUIFeature._showUI();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;

			expect( balloon.visibleView ).toBe( toolbarView );

			const addSpyFirstCallArgs = balloonAddSpy.mock.calls[ 0 ][ 0 ];

			expect( addSpyFirstCallArgs.view ).toBe( toolbarView );
			expect( addSpyFirstCallArgs.position.target ).toBeTypeOf( 'function' );
			expect( addSpyFirstCallArgs.position.target() ).toBe( linkElement );

			linkUIFeature._showUI();

			const addSpyCallSecondCallArgs = balloonAddSpy.mock.calls[ 1 ][ 0 ];

			expect( addSpyCallSecondCallArgs.view ).toBe( formView );
			expect( addSpyCallSecondCallArgs.position.target ).toBeTypeOf( 'function' );
			expect( addSpyCallSecondCallArgs.position.target() ).toBe( linkElement );
		} );

		it( 'should disable #formView and #toolbarView elements when link and unlink commands are disabled', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._showUI();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;

			const editButtonView = toolbarView.items.get( 2 );
			const unlinkButtonView = toolbarView.items.get( 3 );

			formView.urlInputView.fieldView.value = 'ckeditor.com';

			editor.commands.get( 'link' ).isEnabled = true;
			editor.commands.get( 'unlink' ).isEnabled = true;

			expect( formView.urlInputView.isEnabled ).toBe( true );
			expect( formView.urlInputView.fieldView.isReadOnly ).toBe( false );
			expect( formView.saveButtonView.isEnabled ).toBe( true );

			expect( unlinkButtonView.isEnabled ).toBe( true );
			expect( editButtonView.isEnabled ).toBe( true );

			editor.commands.get( 'link' ).isEnabled = false;
			editor.commands.get( 'unlink' ).isEnabled = false;

			expect( formView.urlInputView.isEnabled ).toBe( false );
			expect( formView.urlInputView.fieldView.isReadOnly ).toBe( true );
			expect( formView.saveButtonView.isEnabled ).toBe( false );

			expect( unlinkButtonView.isEnabled ).toBe( false );
			expect( editButtonView.isEnabled ).toBe( false );
		} );

		// https://github.com/ckeditor/ckeditor5-link/issues/78
		it( 'should make sure the URL input in the #formView always stays in sync with the value of the command (selected link)', () => {
			linkUIFeature._createViews();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;
			formView.render();

			_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text></paragraph>' );

			// Open the link balloon.
			linkUIFeature._showUI();

			// Simulate clicking the "edit" button.
			toolbarView.items.get( 2 ).fire( 'execute' );

			// Change text in the URL field.
			formView.urlInputView.fieldView.element.value = 'to-be-discarded';

			// Cancel link editing.
			formView.fire( 'cancel' );

			// Open the editing panel again.
			toolbarView.items.get( 2 ).fire( 'execute' );

			// Expect original value in the URL field.
			expect( formView.urlInputView.fieldView.element.value ).toBe( 'url' );

			// Expect "save" button to be enabled, despite not making any changes.
			expect( formView.saveButtonView.isEnabled ).toBe( true );

			// Expect entire content of the URL field to be selected.
			const elem = formView.urlInputView.fieldView.element;
			expect( elem.value.substring( elem.selectionStart, elem.selectionEnd ) ).toBe( 'url' );
		} );

		// https://github.com/ckeditor/ckeditor5-link/issues/123
		it( 'should make sure the URL input in the #formView always stays in sync with the value of the command (no link selected)', () => {
			linkUIFeature._createViews();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;
			formView.render();

			_setModelData( editor.model, '<paragraph>f[]oo</paragraph>' );

			linkUIFeature._showUI();
			expect( formView.urlInputView.fieldView.element.value ).toBe( '' );
		} );

		it( 'should optionally force `main` stack to be visible', () => {
			linkUIFeature._createViews();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;
			formView.render();

			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			balloon.add( {
				view: new View(),
				stackId: 'secondary'
			} );

			linkUIFeature._showUI( true );

			expect( balloon.visibleView ).toBe( formView );
		} );

		// https://github.com/ckeditor/ckeditor5-link/issues/242.
		it( 'should update balloon position when is switched in rotator to a visible panel', () => {
			linkUIFeature._createViews();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;
			formView.render();

			_setModelData( editor.model, '<paragraph>fo<$text linkHref="foo">o[] b</$text>ar</paragraph>' );
			linkUIFeature._showUI();

			const customView = new View();
			const linkViewElement = editor.editing.view.document.getRoot().getChild( 0 ).getChild( 1 );
			const linkDomElement = editor.editing.view.domConverter.mapViewToDom( linkViewElement );

			expect( balloon.visibleView ).toBe( toolbarView );
			expect( balloon.view.pin.mock.lastCall[ 0 ].target() ).toBe( linkDomElement );

			balloon.add( {
				stackId: 'custom',
				view: customView,
				position: { target: {} }
			} );

			balloon.showStack( 'custom' );

			expect( balloon.visibleView ).toBe( customView );
			expect( balloon.hasView( toolbarView ) ).toBe( true );

			editor.execute( 'blockQuote' );
			balloon.showStack( 'main' );

			expect( balloon.visibleView ).toBe( toolbarView );
			expect( balloon.hasView( customView ) ).toBe( true );
			expect( balloon.view.pin.mock.lastCall[ 0 ].target() ).not.toBe( linkDomElement );

			const newLinkViewElement = editor.editing.view.document.getRoot().getChild( 0 ).getChild( 0 ).getChild( 1 );
			const newLinkDomElement = editor.editing.view.domConverter.mapViewToDom( newLinkViewElement );

			expect( balloon.view.pin.mock.lastCall[ 0 ].target() ).toBe( newLinkDomElement );
		} );

		describe( 'form status', () => {
			it( 'should update ui on error due to change balloon position', () => {
				const updateSpy = vi.spyOn( editor.ui, 'update' );

				linkUIFeature._createViews();
				formView = linkUIFeature.formView;
				toolbarView = linkUIFeature.toolbarView;
				formView.render();

				_setModelData( editor.model, '<paragraph>[foo]</paragraph>' );

				linkUIFeature._showUI();

				expect( updateSpy ).not.toHaveBeenCalled();
				formView.fire( 'submit' );
				expect( updateSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should show error form status if passed empty link', () => {
				linkUIFeature._createViews();
				formView = linkUIFeature.formView;
				toolbarView = linkUIFeature.toolbarView;
				formView.render();

				_setModelData( editor.model, '<paragraph>[foo]</paragraph>' );
				linkUIFeature._showUI();

				formView.fire( 'submit' );

				expect( formView.urlInputView.errorText ).toBe( 'Link URL must not be empty.' );
			} );

			it( 'should reset error form status after filling empty link', () => {
				linkUIFeature._createViews();
				formView = linkUIFeature.formView;
				toolbarView = linkUIFeature.toolbarView;
				formView.render();

				_setModelData( editor.model, '<paragraph>[foo]</paragraph>' );

				linkUIFeature._showUI();

				formView.fire( 'submit' );
				expect( formView.urlInputView.errorText ).toBe( 'Link URL must not be empty.' );

				formView.urlInputView.fieldView.value = 'http://cksource.com';
				formView.fire( 'submit' );

				expect( formView.urlInputView.errorText ).toBeNull();
			} );

			it( 'should reset form status on show', () => {
				linkUIFeature._createViews();
				formView = linkUIFeature.formView;
				toolbarView = linkUIFeature.toolbarView;
				formView.render();

				_setModelData( editor.model, '<paragraph>[foo]</paragraph>' );
				linkUIFeature._showUI();

				formView.fire( 'submit' );
				expect( formView.urlInputView.errorText ).toBe( 'Link URL must not be empty.' );

				linkUIFeature._hideUI();
				linkUIFeature._showUI();
				expect( formView.urlInputView.errorText ).toBeNull();
			} );
		} );

		describe( 'response to ui#update', () => {
			let view, viewDocument;

			beforeEach( () => {
				view = editor.editing.view;
				viewDocument = view.document;
			} );

			it( 'should not duplicate #update listeners', () => {
				_setModelData( editor.model, '<paragraph>f[]oo</paragraph>' );

				const spy = vi.spyOn( balloon, 'updatePosition' ).mockReturnValue( {} );

				linkUIFeature._showUI();
				editor.ui.fire( 'update' );
				linkUIFeature._hideUI();

				linkUIFeature._showUI();
				editor.ui.fire( 'update' );
				expect( spy ).toHaveBeenCalledTimes( 2 );
			} );

			// https://github.com/ckeditor/ckeditor5-link/issues/113
			it( 'updates the position of the panel – editing a link, then the selection remains in the link', () => {
				_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text></paragraph>' );

				linkUIFeature._showUI();
				const spy = vi.spyOn( balloon, 'updatePosition' ).mockReturnValue( {} );

				expect( _getViewData( view ) ).toBe(
					'<p><a class="ck-link_selected" href="url">f{}oo</a></p>'
				);

				const root = viewDocument.getRoot();
				const linkElement = root.getChild( 0 ).getChild( 0 );
				const text = linkElement.getChild( 0 );

				// Move selection to foo[].
				view.change( writer => {
					writer.setSelection( text, 3, true );
				} );

				expect( spy ).toHaveBeenCalledOnce();

				expect( spy.mock.calls[ 0 ][ 0 ].target() ).toBe( view.domConverter.mapViewToDom( linkElement ) );
			} );

			// https://github.com/ckeditor/ckeditor5-link/issues/113
			it( 'updates the position of the panel – creating a new link, then the selection moved', () => {
				_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

				linkUIFeature._showUI();
				const spy = vi.spyOn( balloon, 'updatePosition' ).mockReturnValue( {} );

				const root = viewDocument.getRoot();
				const text = root.getChild( 0 ).getChild( 2 );

				view.change( writer => {
					writer.setSelection( text, 1, true );
				} );

				const expectedRange = getMarkersRange( editor );

				expect( spy ).toHaveBeenCalledOnce();
				expect( spy ).toHaveBeenCalledWith( {
					target: expect.any( Range )
				} );

				assertDomRange( expectedRange, spy.mock.calls[ 0 ][ 0 ].target );
			} );

			it( 'not update the position when is in not visible stack', () => {
				linkUIFeature._createViews();
				formView = linkUIFeature.formView;
				toolbarView = linkUIFeature.toolbarView;
				formView.render();

				_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text></paragraph>' );

				linkUIFeature._showUI();

				const customView = new View();

				balloon.add( {
					stackId: 'custom',
					view: customView,
					position: { target: {} }
				} );

				balloon.showStack( 'custom' );

				expect( balloon.visibleView ).toBe( customView );
				expect( balloon.hasView( toolbarView ) ).toBe( true );

				const spy = vi.spyOn( balloon, 'updatePosition' );

				editor.ui.fire( 'update' );

				expect( spy ).not.toHaveBeenCalled();
			} );

			// https://github.com/ckeditor/ckeditor5-link/issues/113
			it( 'hides of the panel – editing a link, then the selection moved out of the link', () => {
				_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text>bar</paragraph>' );

				linkUIFeature._showUI();

				const spyUpdate = vi.spyOn( balloon, 'updatePosition' ).mockReturnValue( {} );
				const spyHide = vi.spyOn( linkUIFeature, '_hideUI' );

				const root = viewDocument.getRoot();
				const text = root.getChild( 0 ).getChild( 1 );

				// Move selection to b[]ar.
				view.change( writer => {
					writer.setSelection( text, 1, true );
				} );

				expect( spyHide ).toHaveBeenCalledOnce();
				expect( spyUpdate ).not.toHaveBeenCalled();
			} );

			// https://github.com/ckeditor/ckeditor5-link/issues/113
			it( 'hides the panel – editing a link, then the selection expands', () => {
				_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text></paragraph>' );

				linkUIFeature._showUI();

				const spyUpdate = vi.spyOn( balloon, 'updatePosition' ).mockReturnValue( {} );
				const spyHide = vi.spyOn( linkUIFeature, '_hideUI' );

				expect( _getViewData( view ) ).toBe( '<p><a class="ck-link_selected" href="url">f{}oo</a></p>' );

				const root = viewDocument.getRoot();
				const text = root.getChild( 0 ).getChild( 0 ).getChild( 0 );

				// Move selection to f[o]o.
				view.change( writer => {
					writer.setSelection( writer.createRange(
						writer.createPositionAt( text, 1 ),
						writer.createPositionAt( text, 2 )
					), true );
				} );

				expect( spyHide ).toHaveBeenCalledOnce();
				expect( spyUpdate ).not.toHaveBeenCalled();
			} );

			// https://github.com/ckeditor/ckeditor5-link/issues/113
			it( 'hides the panel – creating a new link, then the selection moved to another parent', () => {
				_setModelData( editor.model, '<paragraph>f[]oo</paragraph><paragraph>bar</paragraph>' );

				linkUIFeature._showUI();

				const spyUpdate = vi.spyOn( balloon, 'updatePosition' ).mockReturnValue( {} );
				const spyHide = vi.spyOn( linkUIFeature, '_hideUI' );

				const root = viewDocument.getRoot();
				const text = root.getChild( 1 ).getChild( 0 );

				// Move selection to f[o]o.
				view.change( writer => {
					writer.setSelection( writer.createRange(
						writer.createPositionAt( text, 1 ),
						writer.createPositionAt( text, 2 )
					), true );
				} );

				expect( spyHide ).toHaveBeenCalledOnce();
				expect( spyUpdate ).not.toHaveBeenCalled();
			} );
		} );

		describe( 'fake visual selection', () => {
			describe( 'non-collapsed', () => {
				it( 'should be displayed when a text fragment is selected', () => {
					_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

					linkUIFeature._showUI();

					expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

					const paragraph = editor.model.document.getRoot().getChild( 0 );
					const expectedRange = editor.model.createRange(
						editor.model.createPositionAt( paragraph, 1 ),
						editor.model.createPositionAt( paragraph, 2 )
					);
					const markerRange = editor.model.markers.get( 'link-ui' ).getRange();

					expect( markerRange.isEqual( expectedRange ) ).toBe( true );

					expect( _getViewData( editor.editing.view ) ).toBe( '<p>f{<span class="ck-fake-link-selection">o</span>}o</p>' );
					expect( editor.getData() ).toBe( '<p>foo</p>' );
				} );

				it( 'should display a fake visual selection on the next non-empty text node when selection starts at the end ' +
					'of the empty block in the multiline selection', () => {
					_setModelData( editor.model, '<paragraph>[</paragraph><paragraph>foo]</paragraph>' );

					linkUIFeature._showUI();

					expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

					const secondParagraph = editor.model.document.getRoot().getChild( 1 );
					const expectedRange = editor.model.createRange(
						editor.model.createPositionAt( secondParagraph, 0 ),
						editor.model.createPositionAt( secondParagraph, 3 )
					);

					const markerRange = editor.model.markers.get( 'link-ui' ).getRange();

					expect( markerRange.isEqual( expectedRange ) ).toBe( true );

					expect( _getViewData( editor.editing.view ) ).toBe(
						'<p>[</p>' +
						'<p><span class="ck-fake-link-selection">foo</span>]</p>'
					);
					expect( editor.getData() ).toBe( '<p>&nbsp;</p><p>foo</p>' );
				} );

				it( 'should display a fake visual selection on the next non-empty text node when selection starts at the end ' +
					'of the first block in the multiline selection', () => {
					_setModelData( editor.model, '<paragraph>foo[</paragraph><paragraph>bar]</paragraph>' );

					linkUIFeature._showUI();

					expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

					const secondParagraph = editor.model.document.getRoot().getChild( 1 );
					const expectedRange = editor.model.createRange(
						editor.model.createPositionAt( secondParagraph, 0 ),
						editor.model.createPositionAt( secondParagraph, 3 )
					);

					const markerRange = editor.model.markers.get( 'link-ui' ).getRange();

					expect( markerRange.isEqual( expectedRange ) ).toBe( true );

					expect( _getViewData( editor.editing.view ) ).toBe(
						'<p>foo{</p>' +
						'<p><span class="ck-fake-link-selection">bar</span>]</p>'
					);
					expect( editor.getData() ).toBe( '<p>foo</p><p>bar</p>' );
				} );

				it( 'should be displayed on first text node in non-empty element when selection contains few empty elements', () => {
					_setModelData( editor.model, '<paragraph>foo[</paragraph>' +
						'<paragraph></paragraph>' +
						'<paragraph></paragraph>' +
						'<paragraph>bar</paragraph>' +
						'<paragraph></paragraph>' +
						'<paragraph></paragraph>' +
						'<paragraph>]baz</paragraph>' );

					linkUIFeature._showUI();

					expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

					const firstNonEmptyElementInTheSelection = editor.model.document.getRoot().getChild( 3 );
					const rangeEnd = editor.model.document.selection.getFirstRange().end;
					const expectedRange = editor.model.createRange(
						editor.model.createPositionAt( firstNonEmptyElementInTheSelection, 0 ),
						editor.model.createPositionAt( rangeEnd, 0 )
					);

					const markerRange = editor.model.markers.get( 'link-ui' ).getRange();

					expect( markerRange.isEqual( expectedRange ) ).toBe( true );

					const expectedViewData = '<p>foo{</p>' +
						'<p></p>' +
						'<p></p>' +
						'<p><span class="ck-fake-link-selection">bar</span></p>' +
						'<p></p>' +
						'<p></p>' +
						'<p>}baz</p>';

					expect( _getViewData( editor.editing.view ) ).toBe( expectedViewData );
					expect( editor.getData() ).toBe(
						'<p>foo</p>' +
						'<p>&nbsp;</p><p>&nbsp;</p>' +
						'<p>bar</p>' +
						'<p>&nbsp;</p><p>&nbsp;</p>' +
						'<p>baz</p>'
					);
				} );
			} );

			describe( 'collapsed', () => {
				it( 'should be displayed on a collapsed selection', () => {
					_setModelData( editor.model, '<paragraph>f[]o</paragraph>' );

					linkUIFeature._showUI();

					expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

					const paragraph = editor.model.document.getRoot().getChild( 0 );
					const expectedRange = editor.model.createRange(
						editor.model.createPositionAt( paragraph, 1 ),
						editor.model.createPositionAt( paragraph, 1 )
					);
					const markerRange = editor.model.markers.get( 'link-ui' ).getRange();

					expect( markerRange.isEqual( expectedRange ) ).toBe( true );

					expect( _getViewData( editor.editing.view ) ).toBe(
						'<p>f{}<span class="ck-fake-link-selection ck-fake-link-selection_collapsed"></span>o</p>'
					);
					expect( editor.getData() ).toBe( '<p>fo</p>' );
				} );

				it( 'should be displayed on selection focus when selection contains only one empty element ' +
					'(selection focus is at the beginning of the first non-empty element)', () => {
					_setModelData( editor.model, '<paragraph>foo[</paragraph>' +
						'<paragraph></paragraph>' +
						'<paragraph>]bar</paragraph>' );

					linkUIFeature._showUI();

					expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

					const focus = editor.model.document.selection.focus;
					const expectedRange = editor.model.createRange(
						editor.model.createPositionAt( focus, 0 )
					);

					const markerRange = editor.model.markers.get( 'link-ui' ).getRange();

					expect( markerRange.isEqual( expectedRange ) ).toBe( true );

					const expectedViewData = '<p>foo{</p>' +
						'<p></p>' +
						'<p>]<span class="ck-fake-link-selection ck-fake-link-selection_collapsed"></span>bar</p>';

					expect( _getViewData( editor.editing.view ) ).toBe( expectedViewData );
					expect( editor.getData() ).toBe( '<p>foo</p><p>&nbsp;</p><p>bar</p>' );
				} );

				it( 'should be displayed on selection focus when selection contains few empty elements ' +
					'(selection focus is at the beginning of the first non-empty element)', () => {
					_setModelData( editor.model, '<paragraph>foo[</paragraph>' +
						'<paragraph></paragraph>' +
						'<paragraph></paragraph>' +
						'<paragraph>]bar</paragraph>' );

					linkUIFeature._showUI();

					expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

					const focus = editor.model.document.selection.focus;
					const expectedRange = editor.model.createRange(
						editor.model.createPositionAt( focus, 0 )
					);

					const markerRange = editor.model.markers.get( 'link-ui' ).getRange();

					expect( markerRange.isEqual( expectedRange ) ).toBe( true );

					const expectedViewData = '<p>foo{</p>' +
						'<p></p>' +
						'<p></p>' +
						'<p>]<span class="ck-fake-link-selection ck-fake-link-selection_collapsed"></span>bar</p>';

					expect( _getViewData( editor.editing.view ) ).toBe( expectedViewData );
					expect( editor.getData() ).toBe( '<p>foo</p><p>&nbsp;</p><p>&nbsp;</p><p>bar</p>' );
				} );

				it( 'should be displayed on selection focus when selection contains few empty elements ' +
					'(selection focus is inside an empty element)', () => {
					_setModelData( editor.model, '<paragraph>foo[</paragraph>' +
						'<paragraph></paragraph>' +
						'<paragraph>]</paragraph>' +
						'<paragraph>bar</paragraph>' );

					linkUIFeature._showUI();

					expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

					const focus = editor.model.document.selection.focus;
					const expectedRange = editor.model.createRange(
						editor.model.createPositionAt( focus, 0 )
					);

					const markerRange = editor.model.markers.get( 'link-ui' ).getRange();

					expect( markerRange.isEqual( expectedRange ) ).toBe( true );

					const expectedViewData = '<p>foo{</p>' +
						'<p></p>' +
						'<p>]<span class="ck-fake-link-selection ck-fake-link-selection_collapsed"></span></p>' +
						'<p>bar</p>';

					expect( _getViewData( editor.editing.view ) ).toBe( expectedViewData );
					expect( editor.getData() ).toBe( '<p>foo</p><p>&nbsp;</p><p>&nbsp;</p><p>bar</p>' );
				} );
			} );
		} );

		function getMarkersRange( editor ) {
			const markerElements = editor.ui.view.element.querySelectorAll( '.ck-fake-link-selection' );
			const lastMarkerElement = markerElements[ markerElements.length - 1 ];

			const range = document.createRange();
			range.setStart( markerElements[ 0 ].parentElement, indexOf( markerElements[ 0 ] ) );
			range.setEnd( lastMarkerElement.parentElement, indexOf( lastMarkerElement ) + 1 );

			return range;
		}

		function assertDomRange( expected, actual ) {
			expect( actual.startContainer, 'startContainer' ).toBe( expected.startContainer );
			expect( actual.startOffset, 'startOffset' ).toBe( expected.startOffset );
			expect( actual.endContainer, 'endContainer' ).toBe( expected.endContainer );
			expect( actual.endOffset, 'endOffset' ).toBe( expected.endOffset );
		}
	} );

	describe( '_addToolbarView()', () => {
		beforeEach( () => {
			editor.editing.view.document.isFocused = true;
		} );

		it( 'should create #toolbarView', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._addToolbarView();

			expect( linkUIFeature.toolbarView ).toBeInstanceOf( ToolbarView );
		} );

		it( 'should add #toolbarView to the balloon with the link toolbar CSS class', () => {
			_setModelData( editor.model, '<paragraph><$text linkHref="url">f[]oo</$text></paragraph>' );

			linkUIFeature._addToolbarView();
			toolbarView = linkUIFeature.toolbarView;

			expect( balloon.visibleView ).toBe( toolbarView );

			expect( balloon.view.class ).toBe(
				'ck-toolbar-container ck-toolbar-container_link'
			);
		} );
	} );

	describe( '_addFormView()', () => {
		beforeEach( () => {
			editor.editing.view.document.isFocused = true;
		} );

		it( 'should create #formView', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._addFormView();

			expect( linkUIFeature.formView ).toBeInstanceOf( LinkFormView );
		} );

		it( 'should add #formView to the balloon and attach the balloon to the selection when text fragment is selected', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._addFormView();
			formView = linkUIFeature.formView;

			expect( balloon.visibleView ).toBe( formView );
		} );

		it( 'should implement the CSS transition disabling feature', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._addFormView();

			expect( linkUIFeature.formView.disableCssTransitions ).toBeTypeOf( 'function' );
		} );

		it( 'should hide the "Link properties" button when there are no manual decorators configured', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._addFormView();

			expect( linkUIFeature.formView.manualDecoratorsButtonView.isVisible ).toBe( false );
		} );
	} );

	describe( '_addPropertiesView()', () => {
		beforeEach( () => {
			editor.editing.view.document.isFocused = true;
			editor.commands.get( 'link' ).manualDecorators.add( new LinkManualDecorator( {
				id: 'linkIsBar',
				label: 'Bar',
				attributes: {
					target: '_blank'
				}
			} ) );
		} );

		it( 'should create #propertiesView', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._showUI();

			expect( linkUIFeature.propertiesView ).toBeInstanceOf( LinkPropertiesView );
		} );

		it( 'should add #propertiesView to the balloon and attach the balloon', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._addPropertiesView();
			propertiesView = linkUIFeature.propertiesView;

			expect( balloon.visibleView ).toBe( propertiesView );
		} );

		it( 'should not add #propertiesView to the balloon again when it is already added', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._addPropertiesView();
			propertiesView = linkUIFeature.propertiesView;

			const addSpy = vi.spyOn( balloon, 'add' );

			linkUIFeature._addPropertiesView();

			expect( addSpy ).not.toHaveBeenCalled();
			expect( balloon.visibleView ).toBe( propertiesView );
		} );
	} );

	describe( '_hideUI()', () => {
		beforeEach( () => {
			linkUIFeature._showUI();

			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;
		} );

		it( 'should remove the UI from the balloon', () => {
			expect( balloon.hasView( formView ) ).toBe( true );
			expect( balloon.hasView( toolbarView ) ).toBe( true );

			linkUIFeature._hideUI();

			expect( balloon.hasView( formView ) ).toBe( false );
			expect( balloon.hasView( toolbarView ) ).toBe( false );
		} );

		it( 'should focus the `editable` by default', () => {
			const spy = vi.spyOn( editor.editing.view, 'focus' );

			linkUIFeature._hideUI();

			// First call is from _removeFormView.
			expect( spy ).toHaveBeenCalledTimes( 2 );
		} );

		// https://github.com/ckeditor/ckeditor5-link/issues/193
		it( 'should focus the `editable` before before removing elements from the balloon', () => {
			const focusSpy = vi.spyOn( editor.editing.view, 'focus' );
			const removeSpy = vi.spyOn( balloon, 'remove' );

			linkUIFeature._hideUI();

			expect( focusSpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( removeSpy.mock.invocationCallOrder[ 0 ] );
		} );

		it( 'should not throw an error when views are not in the `balloon`', () => {
			linkUIFeature._hideUI();

			expect( () => {
				linkUIFeature._hideUI();
			} ).not.toThrow();
		} );

		it( 'should remove the form view even when the toolbar is not in the balloon', () => {
			linkUIFeature._hideUI();

			linkUIFeature._addFormView();

			expect( balloon.hasView( linkUIFeature.formView ) ).toBe( true );
			expect( balloon.hasView( linkUIFeature.toolbarView ) ).toBe( false );

			expect( () => {
				linkUIFeature._hideUI();
			} ).not.toThrow();

			expect( balloon.hasView( linkUIFeature.formView ) ).toBe( false );
		} );

		it( 'should clear ui#update listener from the ViewDocument', () => {
			const spy = vi.fn();

			linkUIFeature.listenTo( editor.ui, 'update', spy );
			linkUIFeature._hideUI();
			editor.ui.fire( 'update' );

			expect( spy ).not.toHaveBeenCalled();
		} );

		it( 'should clear the fake visual selection from a selected text fragment', () => {
			expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

			linkUIFeature._hideUI();

			expect( editor.model.markers.has( 'link-ui' ) ).toBe( false );
		} );

		it( 'should not throw if selection includes soft break before text item', () => {
			linkUIFeature._hideUI();

			_setModelData( editor.model, '<paragraph>[<softBreak></softBreak>fo]</paragraph>' );

			linkUIFeature._showUI();

			expect( () => {
				linkUIFeature._hideUI();
			} ).not.toThrow();
		} );
	} );

	describe( 'keyboard support', () => {
		beforeEach( () => {
			linkUIFeature._createViews();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;

			formView.render();
		} );

		it( 'should show the UI on Ctrl+K keystroke', () => {
			const spy = vi.spyOn( linkUIFeature, '_showUI' ).mockReturnValue( {} );

			editor.keystrokes.press( {
				keyCode: keyCodes.k,
				ctrlKey: !env.isMac,
				metaKey: env.isMac,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			} );
			expect( spy ).toHaveBeenCalledWith( true );
		} );

		it( 'should scroll to the selection on Ctrl+K keystroke', () => {
			const scrollSpy = vi.spyOn( editor.editing.view, 'scrollToTheSelection' );

			editor.keystrokes.press( {
				keyCode: keyCodes.k,
				ctrlKey: !env.isMac,
				metaKey: env.isMac,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			} );

			expect( scrollSpy ).toHaveBeenCalledOnce();
		} );

		it( 'should not show the UI on Ctrl+K keystroke on content with LinkCommand disabled', () => {
			const spy = vi.spyOn( linkUIFeature, '_showUI' ).mockReturnValue( {} );
			const command = editor.commands.get( 'link' );
			command.isEnabled = false;

			editor.keystrokes.press( {
				keyCode: keyCodes.k,
				ctrlKey: !env.isMac,
				metaKey: env.isMac,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			} );

			expect( spy ).not.toHaveBeenCalled();
		} );

		it( 'should prevent default action on Ctrl+K keystroke', () => {
			const preventDefaultSpy = vi.fn();
			const stopPropagationSpy = vi.fn();

			editor.keystrokes.press( {
				keyCode: keyCodes.k,
				ctrlKey: !env.isMac,
				metaKey: env.isMac,
				preventDefault: preventDefaultSpy,
				stopPropagation: stopPropagationSpy
			} );

			expect( preventDefaultSpy ).toHaveBeenCalledOnce();
			expect( stopPropagationSpy ).toHaveBeenCalledOnce();
		} );

		it( 'should make stack with link visible on Ctrl+K keystroke - no link', () => {
			const command = editor.commands.get( 'link' );

			command.isEnabled = true;

			balloon.add( {
				view: new View(),
				stackId: 'custom'
			} );

			editor.keystrokes.press( {
				keyCode: keyCodes.k,
				ctrlKey: !env.isMac,
				metaKey: env.isMac,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			} );

			expect( balloon.visibleView ).toBe( formView );
		} );

		it( 'should make stack with link visible on Ctrl+K keystroke - link', () => {
			_setModelData( editor.model, '<paragraph><$text linkHref="foo.html">f[]oo</$text></paragraph>' );

			const customView = new View();

			balloon.add( {
				view: customView,
				stackId: 'custom'
			} );

			expect( balloon.visibleView ).toBe( customView );

			editor.keystrokes.press( {
				keyCode: keyCodes.k,
				ctrlKey: !env.isMac,
				metaKey: env.isMac,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			} );

			expect( balloon.visibleView ).toBe( toolbarView );

			editor.keystrokes.press( {
				keyCode: keyCodes.k,
				ctrlKey: !env.isMac,
				metaKey: env.isMac,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			} );

			expect( balloon.visibleView ).toBe( formView );
		} );

		it( 'should focus the the #toolbarView on `Tab` key press when #toolbarView is visible', () => {
			const keyEvtData = {
				keyCode: keyCodes.tab,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			};

			const normalPriorityTabCallbackSpy = vi.fn();
			const highestPriorityTabCallbackSpy = vi.fn();
			editor.keystrokes.set( 'Tab', normalPriorityTabCallbackSpy );
			editor.keystrokes.set( 'Tab', highestPriorityTabCallbackSpy, { priority: 'highest' } );

			// Balloon is invisible, form not focused.
			toolbarView.focusTracker.isFocused = false;

			const spy = vi.spyOn( toolbarView, 'focus' );

			editor.keystrokes.press( keyEvtData );
			expect( keyEvtData.preventDefault ).not.toHaveBeenCalled();
			expect( keyEvtData.stopPropagation ).not.toHaveBeenCalled();
			expect( spy ).not.toHaveBeenCalled();
			expect( normalPriorityTabCallbackSpy ).toHaveBeenCalledOnce();
			expect( highestPriorityTabCallbackSpy ).toHaveBeenCalledOnce();

			// Balloon is visible, form focused.
			linkUIFeature._showUI();
			vi.spyOn( linkUIFeature, '_isToolbarVisible', 'get' ).mockReturnValue( true );

			toolbarView.focusTracker.isFocused = true;

			editor.keystrokes.press( keyEvtData );
			expect( keyEvtData.preventDefault ).not.toHaveBeenCalled();
			expect( keyEvtData.stopPropagation ).not.toHaveBeenCalled();
			expect( spy ).not.toHaveBeenCalled();
			expect( normalPriorityTabCallbackSpy ).toHaveBeenCalledTimes( 2 );
			expect( highestPriorityTabCallbackSpy ).toHaveBeenCalledTimes( 2 );

			// Balloon is still visible, form not focused.
			toolbarView.focusTracker.isFocused = false;

			editor.keystrokes.press( keyEvtData );
			expect( keyEvtData.preventDefault ).toHaveBeenCalledOnce();
			expect( keyEvtData.stopPropagation ).toHaveBeenCalledOnce();
			expect( spy ).toHaveBeenCalledOnce();
			expect( normalPriorityTabCallbackSpy ).toHaveBeenCalledTimes( 2 );
			expect( highestPriorityTabCallbackSpy ).toHaveBeenCalledTimes( 3 );
		} );

		describe( 'toolbar cycling on Alt+F10', () => {
			let editor, editorElement;

			beforeEach( async () => {
				editorElement = document.createElement( 'div' );
				document.body.appendChild( editorElement );

				editor = await ClassicEditor.create( editorElement, {
					plugins: [ Essentials, LinkEditing, LinkUI, Paragraph, BlockQuote ],
					toolbar: [ 'link' ]
				} );

				linkUIFeature = editor.plugins.get( LinkUI );
				linkButton = editor.ui.componentFactory.create( 'link' );
				balloon = editor.plugins.get( ContextualBalloon );
			} );

			afterEach( async () => {
				await editor.destroy();
				editorElement.remove();
			} );

			it( 'should not show the UI in beforeFocus when the cursor is not on a link', () => {
				linkUIFeature._createViews();

				_setModelData( editor.model, '<paragraph>f[]oo</paragraph>' );
				editor.ui.focusTracker.isFocused = true;

				const spy = vi.spyOn( linkUIFeature, '_showUI' );

				pressAltF10();

				expect( spy ).not.toHaveBeenCalled();
			} );

			it( 'should focus the link toolbar on Alt+F10', () => {
				linkUIFeature._createViews();

				_setModelData( editor.model, '<paragraph><$text linkHref="foo">b[]ar</$text></paragraph>' );
				editor.ui.focusTracker.isFocused = true;

				const focusSpy = vi.spyOn( linkUIFeature.toolbarView, 'focus' );

				expect( linkUIFeature._isToolbarVisible ).toBe( false );
				pressAltF10();

				expect( linkUIFeature._isToolbarVisible ).toBe( true );
				expect( focusSpy ).toHaveBeenCalledOnce();

				pressAltF10();
				expect( linkUIFeature._isToolbarVisible ).toBe( false );
				expect( focusSpy ).toHaveBeenCalledOnce();
			} );

			function pressAltF10() {
				editor.keystrokes.press( {
					keyCode: keyCodes.f10,
					altKey: true,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				} );
			}
		} );

		it( 'should hide the UI after Esc key press (from editor) and not focus the editable', () => {
			const spy = vi.spyOn( linkUIFeature, '_hideUI' );
			const keyEvtData = {
				keyCode: keyCodes.esc,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			};

			// Balloon is visible.
			linkUIFeature._showUI();
			editor.keystrokes.press( keyEvtData );

			expect( spy ).toHaveBeenCalledWith();
		} );

		it( 'should not hide the UI after Esc key press (from editor) when UI is open but is not visible', () => {
			const spy = vi.spyOn( linkUIFeature, '_hideUI' );
			const keyEvtData = {
				keyCode: keyCodes.esc,
				preventDefault: () => {},
				stopPropagation: () => {}
			};

			const viewMock = {
				ready: true,
				render: () => {},
				destroy: () => {}
			};

			linkUIFeature._showUI();

			// Some view precedes the link UI in the balloon.
			balloon.add( { view: viewMock } );
			editor.keystrokes.press( keyEvtData );

			expect( spy ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'mouse support', () => {
		beforeEach( () => {
			linkUIFeature._createViews();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;

			formView.render();
		} );

		it( 'should hide the UI and not focus editable upon clicking outside the UI', () => {
			const spy = vi.spyOn( linkUIFeature, '_hideUI' );

			linkUIFeature._showUI();
			document.body.dispatchEvent( new Event( 'mousedown', { bubbles: true } ) );

			expect( spy ).toHaveBeenCalledWith( false );
		} );

		it( 'should hide the UI upon clicking outside the UI in an iframe that hosts the editor UI', () => {
			const spy = vi.spyOn( linkUIFeature, '_hideUI' );
			const iframeDocument = createEditorUIIframe( editor );

			linkUIFeature._showUI();
			dispatchMouseDown( iframeDocument.body );

			expect( spy ).toHaveBeenCalledWith( false );
		} );

		it( 'should hide the UI when link is in not currently visible stack', () => {
			const spy = vi.spyOn( linkUIFeature, '_hideUI' );

			balloon.add( {
				view: new View(),
				stackId: 'secondary'
			} );

			linkUIFeature._showUI();

			// Be sure any of link view is not currently visible/
			expect( balloon.visibleView ).not.toBe( toolbarView );
			expect( balloon.visibleView ).not.toBe( formView );

			document.body.dispatchEvent( new Event( 'mousedown', { bubbles: true } ) );

			expect( spy ).toHaveBeenCalledWith( false );
		} );

		it( 'should not hide the UI upon clicking inside the the UI', () => {
			const spy = vi.spyOn( linkUIFeature, '_hideUI' );

			linkUIFeature._showUI();
			balloon.view.element.dispatchEvent( new Event( 'mousedown', { bubbles: true } ) );

			expect( spy ).not.toHaveBeenCalled();
		} );

		describe( 'clicking on editable', () => {
			let observer, spy;

			beforeEach( () => {
				observer = editor.editing.view.getObserver( ClickObserver );
				editor.model.schema.extend( '$text', { allowIn: '$root' } );

				spy = vi.spyOn( linkUIFeature, '_showUI' ).mockReturnValue( {} );
			} );

			it( 'should show the UI when collapsed selection is inside link element', () => {
				_setModelData( editor.model, '<$text linkHref="url">fo[]o</$text>' );

				observer.fire( 'click', { target: document.body } );
				expect( spy ).toHaveBeenCalledWith();
			} );

			it( 'should show the UI when selection exclusively encloses a link element (#1)', () => {
				_setModelData( editor.model, '[<$text linkHref="url">foo</$text>]' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).toHaveBeenCalledWith();
			} );

			it( 'should show the UI when selection exclusively encloses a link element (#2)', () => {
				_setModelData( editor.model, '<$text linkHref="url">[foo]</$text>' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).toHaveBeenCalledWith();
			} );

			it( 'should show the UI when the selection spans over a link which only child is a widget', () => {
				editor.model.schema.register( 'inlineWidget', {
					allowWhere: '$text',
					isObject: true,
					isInline: true,
					allowAttributesOf: '$text'
				} );

				// The view element has no children.
				editor.conversion.for( 'downcast' )
					.elementToElement( {
						model: 'inlineWidget',
						view: ( modelItem, { writer } ) => toWidget(
							writer.createContainerElement( 'inlineWidget' ),
							writer,
							{ label: 'inline widget' }
						)
					} );

				_setModelData( editor.model, '<paragraph>[<inlineWidget linkHref="url"></inlineWidget>]</paragraph>' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).toHaveBeenCalledWith();
			} );

			it( 'should do nothing when selection is not inside link element', () => {
				_setModelData( editor.model, '[]' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).not.toHaveBeenCalled();
			} );

			it( 'should do nothing when selection is non-collapsed and doesn\'t enclose a link element (#1)', () => {
				_setModelData( editor.model, '<$text linkHref="url">f[o]o</$text>' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).not.toHaveBeenCalled();
			} );

			it( 'should do nothing when selection is non-collapsed and doesn\'t enclose a link element (#2)', () => {
				_setModelData( editor.model, '<$text linkHref="url">[fo]o</$text>' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).not.toHaveBeenCalled();
			} );

			it( 'should do nothing when selection is non-collapsed and doesn\'t enclose a link element (#3)', () => {
				_setModelData( editor.model, '<$text linkHref="url">f[oo]</$text>' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).not.toHaveBeenCalled();
			} );

			it( 'should do nothing when selection is non-collapsed and doesn\'t enclose a link element (#4)', () => {
				_setModelData( editor.model, 'ba[r<$text linkHref="url">foo]</$text>' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).not.toHaveBeenCalled();
			} );

			it( 'should do nothing when selection is non-collapsed and doesn\'t enclose a link element (#5)', () => {
				_setModelData( editor.model, 'ba[r<$text linkHref="url">foo</$text>]' );

				observer.fire( 'click', { target: {} } );
				expect( spy ).not.toHaveBeenCalled();
			} );

			// See: https://github.com/ckeditor/ckeditor5/issues/9607.
			it( 'should show the UI when clicking on the linked inline widget', () => {
				editor.model.schema.register( 'inlineWidget', {
					allowWhere: '$text',
					isInline: true,
					isObject: true,
					allowAttributesOf: '$text'
				} );

				editor.conversion.for( 'downcast' ).elementToStructure( {
					model: 'inlineWidget',
					view: ( modelItem, { writer } ) => {
						const spanView = writer.createContainerElement( 'span' );

						const innerText = writer.createText( '{' + modelItem.name + '}' );
						writer.insert( writer.createPositionAt( spanView, 0 ), innerText );

						return toWidget( spanView, writer );
					}
				} );

				_setModelData( editor.model, '<paragraph>Foo [<inlineWidget linkHref="foo"></inlineWidget>] Foo.</paragraph>' );

				observer.fire( 'click', { target: document.body } );
				expect( spy ).toHaveBeenCalledWith();
			} );
		} );
	} );

	describe( 'actions/toolbar view', () => {
		let focusEditableSpy;

		beforeEach( () => {
			linkUIFeature._createViews();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;

			formView.render();

			focusEditableSpy = vi.spyOn( editor.editing.view, 'focus' );
		} );

		it( 'should mark the editor UI as focused when the #toolbarView is focused', () => {
			linkUIFeature._showUI();
			linkUIFeature._removeFormView();

			expect( balloon.visibleView ).toBe( toolbarView );

			editor.ui.focusTracker.isFocused = false;
			toolbarView.element.dispatchEvent( new Event( 'focus' ) );

			expect( editor.ui.focusTracker.isFocused ).toBe( true );
		} );

		describe( 'binding', () => {
			it( 'should show the #formView on edit button click and select the URL input field', () => {
				linkUIFeature._showUI();
				linkUIFeature._removeFormView();

				const selectSpy = vi.spyOn( formView.urlInputView.fieldView, 'select' );
				toolbarView.items.get( 2 ).fire( 'execute' );

				expect( balloon.visibleView ).toBe( formView );
				expect( selectSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should disable CSS transitions before showing the form to avoid unnecessary animations' +
				'(and then enable them again)', () => {
				const addSpy = vi.spyOn( balloon, 'add' );
				const disableCssTransitionsSpy = vi.spyOn( formView, 'disableCssTransitions' );
				const enableCssTransitionsSpy = vi.spyOn( formView, 'enableCssTransitions' );
				const selectSpy = vi.spyOn( formView.urlInputView.fieldView, 'select' );

				toolbarView.items.get( 2 ).fire( 'execute' );

				expect( disableCssTransitionsSpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( addSpy.mock.invocationCallOrder[ 0 ] );
				expect( addSpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( selectSpy.mock.invocationCallOrder[ 0 ] );
				expect( selectSpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( enableCssTransitionsSpy.mock.invocationCallOrder[ 0 ] );
			} );

			it( 'should execute unlink command on link edit button click', () => {
				const executeSpy = vi.spyOn( editor, 'execute' );

				toolbarView.items.get( 3 ).fire( 'execute' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith( 'unlink' );
			} );

			it( 'should hide and focus editable on unlink button click', () => {
				linkUIFeature._showUI();
				linkUIFeature._removeFormView();

				// Removing the form would call the focus spy.
				focusEditableSpy.mockClear();
				toolbarView.items.get( 3 ).fire( 'execute' );

				expect( balloon.visibleView ).toBeNull();
				expect( focusEditableSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should hide after Esc key press', () => {
				const keyEvtData = {
					keyCode: keyCodes.esc,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				};

				linkUIFeature._showUI();
				linkUIFeature._removeFormView();

				// Removing the form would call the focus spy.
				focusEditableSpy.mockClear();

				toolbarView.keystrokes.press( keyEvtData );
				expect( balloon.visibleView ).toBe( null );
				expect( focusEditableSpy ).toHaveBeenCalledOnce();
			} );

			// #https://github.com/ckeditor/ckeditor5-link/issues/181
			it( 'should add the #formView upon Ctrl+K keystroke press', () => {
				const keyEvtData = {
					keyCode: keyCodes.k,
					ctrlKey: !env.isMac,
					metaKey: env.isMac,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				};

				linkUIFeature._showUI();
				linkUIFeature._removeFormView();
				expect( balloon.visibleView ).toBe( toolbarView );

				toolbarView.keystrokes.press( keyEvtData );
				expect( balloon.visibleView ).toBe( formView );
			} );
		} );
	} );

	describe( 'link form view', () => {
		let focusEditableSpy;

		const createEditorWithLinkConfig = async link => {
			const editor = await ClassicTestEditor.create( editorElement, {
				plugins: [ LinkEditing, LinkUI, Paragraph, BlockQuote ],
				link
			} );

			const linkUIFeature = editor.plugins.get( LinkUI );

			linkUIFeature._createViews();

			const formView = linkUIFeature.formView;

			formView.render();

			editor.model.schema.extend( '$text', {
				allowIn: '$root',
				allowAttributes: 'linkHref'
			} );

			return { editor, formView };
		};

		beforeEach( () => {
			linkUIFeature._createViews();
			formView = linkUIFeature.formView;
			toolbarView = linkUIFeature.toolbarView;

			formView.render();

			focusEditableSpy = vi.spyOn( editor.editing.view, 'focus' );
		} );

		it( 'should mark the editor UI as focused when the #formView is focused', () => {
			linkUIFeature._showUI();
			expect( balloon.visibleView ).toBe( formView );

			editor.ui.focusTracker.isFocused = false;
			formView.element.dispatchEvent( new Event( 'focus' ) );

			expect( editor.ui.focusTracker.isFocused ).toBe( true );
		} );

		describe( 'empty links', () => {
			it( 'should not allow empty links by default', () => {
				const allowCreatingEmptyLinks = editor.config.get( 'link.allowCreatingEmptyLinks' );

				expect( allowCreatingEmptyLinks ).toBe( false );
			} );

			it( 'should allow enabling empty links', async () => {
				const { editor } = await createEditorWithLinkConfig( { allowCreatingEmptyLinks: true } );
				const allowCreatingEmptyLinks = editor.config.get( 'link.allowCreatingEmptyLinks' );

				expect( allowCreatingEmptyLinks ).toBe( true );

				return editor.destroy();
			} );

			it( 'should not allow submitting empty form when link is required', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { allowCreatingEmptyLinks: false } );
				const executeSpy = vi.spyOn( editor, 'execute' );

				formView.urlInputView.fieldView.value = '';
				formView.fire( 'submit' );

				expect( executeSpy ).not.toHaveBeenCalled();
				return editor.destroy();
			} );

			it( 'should allow submitting empty form when link is not required', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { allowCreatingEmptyLinks: true } );

				expect( formView.saveButtonView.isEnabled ).toBe( true );

				return editor.destroy();
			} );
		} );

		describe( 'link protocol', () => {
			it( 'should use a default link protocol from the `config.link.defaultProtocol` when provided', async () => {
				const editor = await ClassicTestEditor.create( editorElement, {
					link: {
						defaultProtocol: 'https://'
					}
				} );

				const defaultProtocol = editor.config.get( 'link.defaultProtocol' );

				expect( defaultProtocol ).toBe( 'https://' );

				return editor.destroy();
			} );

			it( 'should not add a protocol without the configuration', () => {
				const linkCommandSpy = vi.spyOn( editor.commands.get( 'link' ), 'execute' );

				formView.urlInputView.fieldView.value = 'ckeditor.com';
				formView.fire( 'submit' );

				expect( linkCommandSpy.mock.calls[ 0 ][ 0 ] ).toBe( 'ckeditor.com' );

				return editor.destroy();
			} );

			it( 'should not add a protocol to a link with a protocol from `config.link.allowedProtocols`', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( {
					defaultProtocol: 'https://',
					allowedProtocols: [ 'https?', 'view-source' ]
				} );
				const linkCommandSpy = vi.spyOn( editor.commands.get( 'link' ), 'execute' );

				formView.urlInputView.fieldView.value = 'view-source:example.com';
				formView.fire( 'submit' );

				expect( linkCommandSpy.mock.calls[ 0 ][ 0 ] ).toBe( 'view-source:example.com' );

				return editor.destroy();
			} );

			it( 'should not add a protocol to the local links even when `config.link.defaultProtocol` configured', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { defaultProtocol: 'http://' } );
				const linkCommandSpy = vi.spyOn( editor.commands.get( 'link' ), 'execute' );

				formView.urlInputView.fieldView.value = '#test';
				formView.fire( 'submit' );

				expect( linkCommandSpy.mock.calls[ 0 ][ 0 ] ).toBe( '#test' );

				return editor.destroy();
			} );

			it( 'should not add a protocol to the relative links even when `config.link.defaultProtocol` configured', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { defaultProtocol: 'http://' } );
				const linkCommandSpy = vi.spyOn( editor.commands.get( 'link' ), 'execute' );

				formView.urlInputView.fieldView.value = '/test.html';
				formView.fire( 'submit' );

				expect( linkCommandSpy.mock.calls[ 0 ][ 0 ] ).toBe( '/test.html' );

				return editor.destroy();
			} );

			it( 'should not add a protocol when given provided within the value ' +
				'even when `config.link.defaultProtocol` configured', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { defaultProtocol: 'http://' } );
				const linkCommandSpy = vi.spyOn( editor.commands.get( 'link' ), 'execute' );

				formView.urlInputView.fieldView.value = 'http://example.com';
				formView.fire( 'submit' );

				expect( linkCommandSpy.mock.calls[ 0 ][ 0 ] ).toBe( 'http://example.com' );

				return editor.destroy();
			} );

			it( 'should use the "http://" protocol when it\'s configured', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { defaultProtocol: 'http://' } );
				const linkCommandSpy = vi.spyOn( editor.commands.get( 'link' ), 'execute' );

				formView.urlInputView.fieldView.value = 'ckeditor.com';
				formView.fire( 'submit' );

				expect( linkCommandSpy.mock.calls[ 0 ][ 0 ] ).toBe( 'http://ckeditor.com' );

				return editor.destroy();
			} );

			it( 'should use the "http://" protocol when it\'s configured and form input value contains "www."', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { defaultProtocol: 'http://' } );
				const linkCommandSpy = vi.spyOn( editor.commands.get( 'link' ), 'execute' );

				formView.urlInputView.fieldView.value = 'www.ckeditor.com';
				formView.fire( 'submit' );

				expect( linkCommandSpy.mock.calls[ 0 ][ 0 ] ).toBe( 'http://www.ckeditor.com' );

				return editor.destroy();
			} );

			it( 'should propagate the protocol to the link\'s `linkHref` attribute in model', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { defaultProtocol: 'http://' } );

				_setModelData( editor.model, '[ckeditor.com]' );

				formView.urlInputView.fieldView.value = 'ckeditor.com';
				formView.fire( 'submit' );

				expect( _getModelData( editor.model ) ).toBe(
					'[<$text linkHref="http://ckeditor.com">ckeditor.com</$text>]'
				);

				return editor.destroy();
			} );

			it( 'should detect an email on submitting the form and add "mailto:" ' +
				'protocol automatically to the provided value', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { defaultProtocol: 'http://' } );

				_setModelData( editor.model, '[email@example.com]' );

				formView.urlInputView.fieldView.value = 'email@example.com';
				formView.fire( 'submit' );

				expect( _getModelData( editor.model ) ).toBe(
					'[<$text linkHref="mailto:email@example.com">email@example.com</$text>]'
				);

				return editor.destroy();
			} );

			it( 'should detect an email on submitting the form and add "mailto:" protocol automatically to the provided value ' +
				'even when defaultProtocol is undefined', () => {
				_setModelData( editor.model, '<paragraph>[email@example.com]</paragraph>' );

				formView.urlInputView.fieldView.value = 'email@example.com';
				formView.fire( 'submit' );

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>[<$text linkHref="mailto:email@example.com">email@example.com</$text>]</paragraph>'
				);
			} );

			it( 'should not add an email protocol when given provided within the value ' +
				'even when `config.link.defaultProtocol` configured', async () => {
				const { editor, formView } = await createEditorWithLinkConfig( { defaultProtocol: 'mailto:' } );
				const linkCommandSpy = vi.spyOn( editor.commands.get( 'link' ), 'execute' );

				formView.urlInputView.fieldView.value = 'mailto:test@example.com';
				formView.fire( 'submit' );

				expect( linkCommandSpy.mock.calls[ 0 ][ 0 ] ).toBe( 'mailto:test@example.com' );

				return editor.destroy();
			} );
		} );

		describe( 'binding', () => {
			beforeEach( () => {
				_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );
			} );

			it( 'should populate form on open on collapsed selection in text', () => {
				_setModelData( editor.model, '<paragraph>fo[]o</paragraph>' );

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( '' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( '' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';
				formView.displayedTextInputView.fieldView.value = 'CKEditor 5';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'CKEditor 5' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledExactlyOnceWith(
					'link',
					'http://ckeditor.com',
					{},
					'CKEditor 5'
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>fo<$text linkHref="http://ckeditor.com">CKEditor 5</$text>[]o</paragraph>'
				);
			} );

			it( 'should populate form on open on collapsed selection in text (without providing displayed text)', () => {
				_setModelData( editor.model, '<paragraph>fo[]o</paragraph>' );

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( '' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( '' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( '' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					undefined
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>fo<$text linkHref="http://ckeditor.com">http://ckeditor.com</$text>[]o</paragraph>'
				);
			} );

			it( 'should populate form on open on non-collapsed selection in text', () => {
				_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( '' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'o' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';
				formView.displayedTextInputView.fieldView.value = 'CKEditor 5';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'CKEditor 5' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					'CKEditor 5'
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>f[<$text linkHref="http://ckeditor.com">CKEditor 5</$text>]o</paragraph>'
				);
			} );

			it( 'should populate form on open on non-collapsed selection in text (without providing displayed text)', () => {
				_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( '' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'o' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'o' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					undefined
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>f[<$text linkHref="http://ckeditor.com">o</$text>]o</paragraph>'
				);
			} );

			it( 'should populate form on open on collapsed selection in link', () => {
				_setModelData( editor.model, '<paragraph>fo<$text linkHref="abc">o[]b</$text>ar</paragraph>' );

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // ToolbarView
				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( 'abc' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'ob' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';
				formView.displayedTextInputView.fieldView.value = 'CKEditor 5';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'CKEditor 5' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					'CKEditor 5'
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>fo<$text linkHref="http://ckeditor.com">CKEditor 5</$text>[]ar</paragraph>'
				);
			} );

			it( 'should populate form on open on collapsed selection in link (without providing displayed text)', () => {
				_setModelData( editor.model, '<paragraph>fo<$text linkHref="abc">o[]b</$text>ar</paragraph>' );

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // ToolbarView
				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( 'abc' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'ob' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'ob' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					undefined
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>fo<$text linkHref="http://ckeditor.com">o[]b</$text>ar</paragraph>'
				);
			} );

			it( 'should populate form on open on non-collapsed selection in link', () => {
				_setModelData( editor.model, '<paragraph>fo<$text linkHref="abc">[ob]</$text>ar</paragraph>' );

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // ToolbarView
				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( 'abc' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'ob' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';
				formView.displayedTextInputView.fieldView.value = 'CKEditor 5';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'CKEditor 5' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					'CKEditor 5'
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>fo[<$text linkHref="http://ckeditor.com">CKEditor 5</$text>]ar</paragraph>'
				);
			} );

			it( 'should populate form on open on non-collapsed selection in link (without providing displayed text)', () => {
				_setModelData( editor.model, '<paragraph>fo<$text linkHref="abc">[ob]</$text>ar</paragraph>' );

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // ToolbarView
				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( 'abc' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'ob' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'ob' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					undefined
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>fo[<$text linkHref="http://ckeditor.com">ob</$text>]ar</paragraph>'
				);
			} );

			it( 'should populate form on open on collapsed selection in link with text matching href', () => {
				_setModelData( editor.model,
					'<paragraph>fo<$text linkHref="http://cksource.com">http://ck[]source.com</$text>ar</paragraph>'
				);

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // ToolbarView
				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://cksource.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'http://cksource.com' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'http://cksource.com' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					undefined
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>fo<$text linkHref="http://ckeditor.com">http://ckeditor.com</$text>[]ar</paragraph>'
				);
			} );

			it( 'should populate form on open on collapsed selection in link with text matching href but styled', () => {
				_setModelData( editor.model,
					'<paragraph>' +
						'fo' +
						'<$text linkHref="http://cksource.com">htt[]p://</$text>' +
						'<$text linkHref="http://cksource.com" bold="true">cksource.com</$text>' +
						'ar' +
					'</paragraph>'
				);

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // ToolbarView
				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://cksource.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'http://cksource.com' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://ckeditor.com';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://ckeditor.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'http://cksource.com' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://ckeditor.com',
					{},
					undefined
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>fo' +
						'<$text linkHref="http://ckeditor.com">http://</$text>' +
						'<$text bold="true" linkHref="http://ckeditor.com">ckeditor.com</$text>' +
						'[]ar' +
					'</paragraph>'
				);
			} );

			it( 'should populate form on open on collapsed selection in link with text matching href but styled ' +
				'and update text', () => {
				_setModelData( editor.model,
					'<paragraph>' +
						'fo' +
						'<$text linkHref="http://cksource.com">htt[]p://</$text>' +
						'<$text linkHref="http://cksource.com" bold="true">cksource.com</$text>' +
						'ar' +
					'</paragraph>'
				);

				const executeSpy = vi.spyOn( editor, 'execute' );

				linkUIFeature._showUI(); // ToolbarView
				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://cksource.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'http://cksource.com' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				formView.displayedTextInputView.fieldView.value = 'CKSource';

				expect( formView.urlInputView.fieldView.value ).toBe( 'http://cksource.com' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( 'CKSource' );

				formView.fire( 'submit' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith(
					'link',
					'http://cksource.com',
					{},
					'CKSource'
				);

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>' +
						'fo<$text linkHref="http://cksource.com">CKS</$text>' +
						'<$text bold="true" linkHref="http://cksource.com">ource</$text>' +
						'[]ar' +
					'</paragraph>'
				);
			} );

			it( 'should disable displayed text field on multi block select', () => {
				_setModelData( editor.model,
					'<paragraph>f[oo</paragraph>' +
					'<paragraph>ba]r</paragraph>'
				);

				linkUIFeature._showUI(); // ToolbarView
				linkUIFeature._showUI(); // FormView

				expect( formView.urlInputView.fieldView.value ).toBe( '' );
				expect( formView.displayedTextInputView.fieldView.value ).toBe( '' );
				expect( formView.displayedTextInputView.isEnabled ).toBe( false );
			} );

			it( 'should disable displayed text field if it cannot be modified as a plain text', () => {
				linkUIFeature.selectedLinkableText = undefined;
				expect( formView.displayedTextInputView.isEnabled ).toBe( false );

				linkUIFeature.selectedLinkableText = '';
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				linkUIFeature.selectedLinkableText = 'foo';
				expect( formView.displayedTextInputView.isEnabled ).toBe( true );

				linkUIFeature.selectedLinkableText = undefined;
				expect( formView.displayedTextInputView.isEnabled ).toBe( false );
			} );

			it( 'should clear the fake visual selection on formView#submit event', () => {
				linkUIFeature._showUI();
				expect( editor.model.markers.has( 'link-ui' ) ).toBe( true );

				formView.urlInputView.fieldView.value = 'http://cksource.com';
				formView.fire( 'submit' );

				expect( editor.model.markers.has( 'link-ui' ) ).toBe( false );
			} );

			it( 'should hide and reveal the #toolbarView on formView#submit event', () => {
				linkUIFeature._showUI();

				formView.urlInputView.fieldView.value = '/test.html';
				formView.fire( 'submit' );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( focusEditableSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should hide and reveal the #toolbarView on formView#cancel event if link command has a value', () => {
				linkUIFeature._showUI();

				const command = editor.commands.get( 'link' );
				command.value = 'http://foo.com';

				formView.fire( 'cancel' );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( focusEditableSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should hide the balloon on formView#cancel if link command does not have a value', () => {
				linkUIFeature._showUI();
				formView.fire( 'cancel' );

				expect( balloon.visibleView ).toBeNull();
			} );

			it( 'should hide and reveal the #toolbarView after Esc key press if link command has a value', () => {
				const keyEvtData = {
					keyCode: keyCodes.esc,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				};

				linkUIFeature._showUI();

				const command = editor.commands.get( 'link' );
				command.value = 'http://foo.com';

				formView.keystrokes.press( keyEvtData );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( focusEditableSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should hide the balloon after Esc key press if link command does not have a value', () => {
				const keyEvtData = {
					keyCode: keyCodes.esc,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				};

				linkUIFeature._showUI();

				formView.keystrokes.press( keyEvtData );

				expect( balloon.visibleView ).toBeNull();
			} );

			// https://github.com/ckeditor/ckeditor5/issues/1501
			it( 'should blur url input element before hiding the view', () => {
				linkUIFeature._showUI();

				const focusSpy = vi.spyOn( formView.saveButtonView, 'focus' );
				const removeSpy = vi.spyOn( balloon, 'remove' );

				formView.fire( 'cancel' );

				expect( focusSpy.mock.invocationCallOrder[ 0 ] ).toBeLessThan( removeSpy.mock.invocationCallOrder[ 0 ] );
			} );

			describe( 'support manual decorators', () => {
				let editorElement, editor, model, formView, propertiesView, linkUIFeature;

				beforeEach( async () => {
					editorElement = document.createElement( 'div' );
					document.body.appendChild( editorElement );

					editor = await ClassicTestEditor.create( editorElement, {
						plugins: [ LinkEditing, LinkUI, Paragraph ],
						link: {
							decorators: {
								decorator1: {
									mode: 'manual',
									label: 'Foo',
									attributes: {
										foo: 'bar'
									}
								},
								decorator2: {
									mode: 'manual',
									label: 'Download',
									attributes: {
										download: 'download'
									},
									defaultValue: true
								},
								decorator3: {
									mode: 'manual',
									label: 'Multi',
									attributes: {
										class: 'fancy-class',
										target: '_blank',
										rel: 'noopener noreferrer'
									}
								}
							}
						}
					} );

					model = editor.model;

					model.schema.extend( '$text', {
						allowIn: '$root',
						allowAttributes: 'linkHref'
					} );

					linkUIFeature = editor.plugins.get( LinkUI );
					linkUIFeature._createViews();

					const balloon = editor.plugins.get( ContextualBalloon );

					formView = linkUIFeature.formView;
					propertiesView = linkUIFeature.propertiesView;

					// There is no point to execute BalloonPanelView attachTo and pin methods so lets override it.
					vi.spyOn( balloon.view, 'attachTo' ).mockReturnValue( {} );
					vi.spyOn( balloon.view, 'pin' ).mockReturnValue( {} );

					formView.render();
					propertiesView.render();
				} );

				afterEach( () => {
					editorElement.remove();
					return editor.destroy();
				} );

				it( 'should gather information about manual decorators', () => {
					const executeSpy = vi.spyOn( editor, 'execute' );

					_setModelData( model, 'f[<$text linkHref="url" linkDecorator1="true">ooba</$text>]r' );

					linkUIFeature._showUI( true ); // ToolbarView
					linkUIFeature._showUI( true ); // FormView

					expect( formView.urlInputView.fieldView.element.value ).toBe( 'url' );
					expect( formView.displayedTextInputView.fieldView.value ).toBe( 'ooba' );
					expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
						linkDecorator1: true,
						linkDecorator2: false,
						linkDecorator3: false
					} );

					// Switch the first decorator on.
					linkUIFeature._createPropertiesView();
					propertiesView.listChildren.get( 1 ).fire( 'execute' );

					expect( executeSpy ).toHaveBeenCalledExactlyOnceWith(
						'link',
						'url',
						{
							linkDecorator1: true,
							linkDecorator2: true,
							linkDecorator3: false
						}
					);
				} );

				it( 'should keep switch state when form is closed', () => {
					_setModelData( model, 'f[<$text linkHref="url" linkIsFoo="true">ooba</$text>]r' );

					linkUIFeature._createPropertiesView();

					const manualDecorators = editor.commands.get( 'link' ).manualDecorators;
					const firstDecoratorModel = manualDecorators.first;
					const firstDecoratorSwitch = propertiesView.listChildren.first;

					expect( firstDecoratorModel.value, 'Initial value should be read from the model (true)' ).toBeUndefined();
					expect( firstDecoratorSwitch.isOn, 'Initial value should be read from the model (true)' ).toBe( false );

					firstDecoratorSwitch.fire( 'execute' );

					expect( firstDecoratorModel.value, 'Pressing button toggles value' ).toBe( true );
					expect( firstDecoratorSwitch.isOn, 'Pressing button toggles value' ).toBe( true );

					linkUIFeature._closeFormView();

					expect( firstDecoratorModel.value ).toBe( true );
					expect( firstDecoratorSwitch.isOn ).toBe( true );
				} );

				it( 'switch buttons reflects state of manual decorators', () => {
					expect( linkUIFeature.propertiesView.listChildren.length ).toBe( 3 );

					expect( linkUIFeature.propertiesView.listChildren.get( 0 ) ).toMatchObject( {
						label: 'Foo',
						isOn: false
					} );
					expect( linkUIFeature.propertiesView.listChildren.get( 1 ) ).toMatchObject( {
						label: 'Download',
						isOn: true
					} );
					expect( linkUIFeature.propertiesView.listChildren.get( 2 ) ).toMatchObject( {
						label: 'Multi',
						isOn: false
					} );
				} );

				it( 'reacts on switch button changes', () => {
					_setModelData( model, 'f[<$text linkHref="url" linkDecorator1="true">ooba</$text>]r' );

					const linkCommand = editor.commands.get( 'link' );
					const modelItem = linkCommand.manualDecorators.first;
					const viewItem = linkUIFeature.propertiesView.listChildren.first;

					expect( modelItem.value ).toBe( true );
					expect( viewItem.isOn ).toBe( true );

					viewItem.element.dispatchEvent( new Event( 'click' ) );

					expect( modelItem.value ).toBeUndefined();
					expect( viewItem.isOn ).toBe( false );

					viewItem.element.dispatchEvent( new Event( 'click' ) );

					expect( modelItem.value ).toBe( true );
					expect( viewItem.isOn ).toBe( true );
				} );

				describe( '_getDecoratorSwitchesState()', () => {
					it( 'should provide object with decorators states', () => {
						_setModelData( model, 'f[<$text linkHref="url" linkDecorator1="true">ooba</$text>]r' );

						expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
							linkDecorator1: true,
							linkDecorator2: false,
							linkDecorator3: false
						} );

						linkUIFeature.propertiesView.listChildren.map( item => {
							item.element.dispatchEvent( new Event( 'click' ) );
						} );

						linkUIFeature.propertiesView.listChildren.get( 2 ).element.dispatchEvent( new Event( 'click' ) );

						expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
							linkDecorator1: false,
							linkDecorator2: true,
							linkDecorator3: false
						} );
					} );

					it( 'should use decorator default value if command and decorator values are not set', () => {
						expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
							linkDecorator1: false,
							linkDecorator2: true,
							linkDecorator3: false
						} );
					} );

					it( 'should use a decorator value if decorator value is set', () => {
						const linkCommand = editor.commands.get( 'link' );

						for ( const decorator of linkCommand.manualDecorators ) {
							decorator.value = true;
						}

						expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
							linkDecorator1: true,
							linkDecorator2: true,
							linkDecorator3: true
						} );

						for ( const decorator of linkCommand.manualDecorators ) {
							decorator.value = false;
						}

						expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
							linkDecorator1: false,
							linkDecorator2: false,
							linkDecorator3: false
						} );
					} );
					it( 'should use a decorator value if link command value is set', () => {
						const linkCommand = editor.commands.get( 'link' );

						linkCommand.value = '';

						expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
							linkDecorator1: false,
							linkDecorator2: false,
							linkDecorator3: false
						} );

						for ( const decorator of linkCommand.manualDecorators ) {
							decorator.value = false;
						}

						expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
							linkDecorator1: false,
							linkDecorator2: false,
							linkDecorator3: false
						} );

						for ( const decorator of linkCommand.manualDecorators ) {
							decorator.value = true;
						}

						expect( linkUIFeature._getDecoratorSwitchesState() ).toEqual( {
							linkDecorator1: true,
							linkDecorator2: true,
							linkDecorator3: true
						} );
					} );
				} );
			} );
		} );
	} );

	describe( 'configuring manual decorators while creating a new link (not yet inserted)', () => {
		let editorElement, editor, model, formView, propertiesView, linkUIFeature, balloon;

		beforeEach( async () => {
			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			editor = await ClassicTestEditor.create( editorElement, {
				plugins: [ LinkEditing, LinkUI, Paragraph ],
				link: {
					decorators: {
						decorator1: {
							mode: 'manual',
							label: 'Foo',
							attributes: {
								foo: 'bar'
							}
						},
						decorator2: {
							mode: 'manual',
							label: 'Open in a new tab',
							attributes: {
								target: '_blank'
							}
						},
						decorator3: {
							mode: 'manual',
							label: 'Different target',
							attributes: {
								target: '_self'
							}
						}
					}
				}
			} );

			model = editor.model;

			model.schema.extend( '$text', {
				allowIn: '$root',
				allowAttributes: 'linkHref'
			} );

			linkUIFeature = editor.plugins.get( LinkUI );
			balloon = editor.plugins.get( ContextualBalloon );

			vi.spyOn( balloon.view, 'attachTo' ).mockReturnValue( {} );
			vi.spyOn( balloon.view, 'pin' ).mockReturnValue( {} );

			editor.editing.view.document.isFocused = true;

			_setModelData( model, '<paragraph>f[]oo</paragraph>' );

			linkUIFeature._showUI( true );

			formView = linkUIFeature.formView;
			propertiesView = linkUIFeature.propertiesView;
		} );

		afterEach( () => {
			editorElement.remove();

			return editor.destroy();
		} );

		it( 'shows the "Link properties" button in the form when there are manual decorators', () => {
			expect( formView.manualDecoratorsButtonView.isVisible ).toBe( true );
		} );

		it( 'opens #propertiesView on formView#showDecorators without executing the link command', () => {
			const executeSpy = vi.spyOn( editor, 'execute' );

			formView.fire( 'showDecorators' );

			expect( balloon.visibleView ).toBe( propertiesView );
			expect( executeSpy ).not.toHaveBeenCalled();
		} );

		it( 'toggles a decorator locally (without executing the command) while the link has not been inserted yet', () => {
			const executeSpy = vi.spyOn( editor, 'execute' );
			const linkCommand = editor.commands.get( 'link' );

			formView.fire( 'showDecorators' );
			propertiesView.listChildren.first.fire( 'execute' );

			expect( executeSpy ).not.toHaveBeenCalled();
			expect( linkCommand.manualDecorators.first.value ).toBe( true );
			expect( propertiesView.listChildren.first.isOn ).toBe( true );
		} );

		it( 'applies the pending decorator state together with the link once the form is submitted', () => {
			const executeSpy = vi.spyOn( editor, 'execute' );

			formView.fire( 'showDecorators' );
			propertiesView.listChildren.first.fire( 'execute' ); // Turn "Foo" on.

			formView.urlInputView.fieldView.value = 'https://ckeditor.com';
			formView.fire( 'submit' );

			expect( executeSpy ).toHaveBeenCalledExactlyOnceWith(
				'link',
				'https://ckeditor.com',
				{
					linkDecorator1: true,
					linkDecorator2: false,
					linkDecorator3: false
				},
				undefined
			);
		} );

		it( 'resolves conflicts between manual decorators sharing the same attribute', () => {
			const linkCommand = editor.commands.get( 'link' );
			const [ , decorator2, decorator3 ] = linkCommand.manualDecorators;

			formView.fire( 'showDecorators' );

			// Turn decorator2 ("target: _blank") on.
			propertiesView.listChildren.get( 1 ).fire( 'execute' );

			expect( decorator2.value ).toBe( true );
			expect( decorator3.value ).toBe( false );

			// Turn the conflicting decorator3 ("target: _self") on.
			propertiesView.listChildren.get( 2 ).fire( 'execute' );

			expect( decorator3.value ).toBe( true );
			expect( decorator2.value ).toBe( false );
			expect( propertiesView.listChildren.get( 1 ).isOn ).toBe( false );
			expect( propertiesView.listChildren.get( 2 ).isOn ).toBe( true );
		} );

		it( 'resets the pending decorator state when the link creation is canceled', () => {
			const linkCommand = editor.commands.get( 'link' );

			formView.fire( 'showDecorators' );
			propertiesView.listChildren.first.fire( 'execute' );

			expect( linkCommand.manualDecorators.first.value ).toBe( true );

			formView.fire( 'cancel' );

			expect( linkCommand.manualDecorators.first.value ).toBeUndefined();
		} );

		it( 'resets the pending decorator state when the UI is hidden while still creating the link', () => {
			const linkCommand = editor.commands.get( 'link' );

			formView.fire( 'showDecorators' );
			propertiesView.listChildren.first.fire( 'execute' );

			expect( linkCommand.manualDecorators.first.value ).toBe( true );

			linkUIFeature._hideUI();

			expect( linkCommand.manualDecorators.first.value ).toBeUndefined();
		} );

		it( 'does not reset the decorator state once the link has actually been inserted', () => {
			formView.fire( 'showDecorators' );
			propertiesView.listChildren.first.fire( 'execute' );

			formView.urlInputView.fieldView.value = 'https://ckeditor.com';
			formView.fire( 'submit' );

			// Note: the selection ends up right after the newly inserted link (not inside it) because of
			// the two-step caret movement feature, so `linkCommand#value` is `undefined` at this point.
			// What matters here is that the decorator was actually written to the model together with the link.
			expect( _getModelData( model ) ).toBe(
				'<paragraph>f<$text linkDecorator1="true" linkHref="https://ckeditor.com">https://ckeditor.com</$text>[]oo</paragraph>'
			);
		} );

		it( 'returns focus to the form (not the editing view) when going back from the properties view', () => {
			const editingFocusSpy = vi.spyOn( editor.editing.view, 'focus' );

			formView.fire( 'showDecorators' );

			const formFocusSpy = vi.spyOn( formView, 'focus' );

			propertiesView.backButtonView.fire( 'execute' );

			expect( balloon.visibleView ).toBe( formView );
			expect( formFocusSpy ).toHaveBeenCalledOnce();
			expect( editingFocusSpy ).not.toHaveBeenCalled();
		} );
	} );

	describe( 'conflict resolution with a decorator enabled via defaultValue while creating a new link', () => {
		let editorElement, editor, model, formView, propertiesView, linkUIFeature, balloon;

		beforeEach( async () => {
			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			editor = await ClassicTestEditor.create( editorElement, {
				plugins: [ LinkEditing, LinkUI, Paragraph ],
				link: {
					decorators: {
						openInNewTab: {
							mode: 'manual',
							label: 'Open in a new tab',
							defaultValue: true,
							attributes: {
								target: '_blank'
							}
						},
						openInSameTab: {
							mode: 'manual',
							label: 'Open in the same tab',
							attributes: {
								target: '_self'
							}
						}
					}
				}
			} );

			model = editor.model;

			model.schema.extend( '$text', {
				allowIn: '$root',
				allowAttributes: 'linkHref'
			} );

			linkUIFeature = editor.plugins.get( LinkUI );
			balloon = editor.plugins.get( ContextualBalloon );

			vi.spyOn( balloon.view, 'attachTo' ).mockReturnValue( {} );
			vi.spyOn( balloon.view, 'pin' ).mockReturnValue( {} );

			editor.editing.view.document.isFocused = true;

			_setModelData( model, '<paragraph>f[]oo</paragraph>' );

			linkUIFeature._showUI( true );

			formView = linkUIFeature.formView;
			propertiesView = linkUIFeature.propertiesView;
		} );

		afterEach( () => {
			editorElement.remove();

			return editor.destroy();
		} );

		it( 'does not disable both decorators when enabling one that conflicts with another enabled only via defaultValue', () => {
			const linkCommand = editor.commands.get( 'link' );
			const [ openInNewTab, openInSameTab ] = linkCommand.manualDecorators;

			// "Open in a new tab" is on by default and has never been toggled explicitly yet.
			expect( openInNewTab.value ).toBeUndefined();
			expect( propertiesView.listChildren.first.isOn ).toBe( true );

			formView.fire( 'showDecorators' );

			// Turn the conflicting "Open in the same tab" on.
			propertiesView.listChildren.get( 1 ).fire( 'execute' );

			expect( openInSameTab.value ).toBe( true );
			expect( openInNewTab.value ).toBe( false );
			expect( propertiesView.listChildren.get( 1 ).isOn ).toBe( true );
			expect( propertiesView.listChildren.first.isOn ).toBe( false );
		} );
	} );

	describe( 'properties view', () => {
		beforeEach( () => {
			editor.commands.get( 'link' ).manualDecorators.add( new LinkManualDecorator( {
				id: 'linkIsBar',
				label: 'Bar',
				attributes: {
					target: '_blank'
				}
			} ) );
		} );

		it( 'can be closed by clicking the back button', () => {
			const spy = vi.fn();

			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._showUI();
			linkUIFeature._addPropertiesView();

			expect( balloon.visibleView ).toBe( linkUIFeature.propertiesView );

			linkUIFeature.listenTo( linkUIFeature.propertiesView, 'back', spy );

			const removeBalloonSpy = vi.spyOn( balloon, 'remove' );
			linkUIFeature.propertiesView.backButtonView.fire( 'execute' );

			expect( spy ).toHaveBeenCalledOnce();
			expect( removeBalloonSpy ).toHaveBeenCalledWith( linkUIFeature.propertiesView );
		} );

		it( 'can be closed by clicking the "esc" button', () => {
			_setModelData( editor.model, '<paragraph>f[o]o</paragraph>' );

			linkUIFeature._showUI();
			linkUIFeature._addPropertiesView();

			expect( balloon.visibleView ).toBe( linkUIFeature.propertiesView );

			const removeBalloonSpy = vi.spyOn( balloon, 'remove' );

			linkUIFeature.propertiesView.keystrokes.press( {
				keyCode: keyCodes.esc,
				preventDefault: vi.fn(),
				stopPropagation: vi.fn()
			} );

			expect( removeBalloonSpy ).toHaveBeenCalledWith( linkUIFeature.propertiesView );
		} );

		it( 'moves focus back to the editing view (instead of the form) when it was opened without the form ' +
			'in the balloon, e.g. via the "linkProperties" toolbar button on an existing link', () => {
			_setModelData( editor.model, '<paragraph>fo<$text linkHref="abc">o[]b</$text>ar</paragraph>' );

			linkUIFeature._showUI(); // ToolbarView only – there is a link under the selection, form is not shown yet.
			linkUIFeature._addPropertiesView();

			expect( linkUIFeature._isFormInPanel ).toBe( false );
			expect( balloon.visibleView ).toBe( linkUIFeature.propertiesView );

			const editingFocusSpy = vi.spyOn( editor.editing.view, 'focus' );
			const removeBalloonSpy = vi.spyOn( balloon, 'remove' );

			linkUIFeature.propertiesView.backButtonView.fire( 'execute' );

			expect( editingFocusSpy ).toHaveBeenCalledOnce();
			expect( removeBalloonSpy ).toHaveBeenCalledWith( linkUIFeature.propertiesView );
			expect( balloon.visibleView ).toBe( linkUIFeature.toolbarView );
		} );
	} );

	// https://github.com/ckeditor/ckeditor5/issues/18013
	describe( 'restoring focus to the toolbar when going back from a view opened from it', () => {
		let editorElement, editor, linkUIFeature, balloon, toolbarView, formView, propertiesView, editButton, propertiesButton;

		beforeEach( async () => {
			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			editor = await ClassicTestEditor.create( editorElement, {
				plugins: [ LinkEditing, LinkUI, Paragraph ],
				link: {
					decorators: {
						isExternal: {
							mode: 'manual',
							label: 'Open in a new tab',
							attributes: {
								target: '_blank'
							}
						}
					}
				}
			} );

			linkUIFeature = editor.plugins.get( LinkUI );
			balloon = editor.plugins.get( ContextualBalloon );

			_setModelData( editor.model, '<paragraph>fo<$text linkHref="abc">o[]b</$text>ar</paragraph>' );

			editor.editing.view.focus();
			linkUIFeature._showUI();

			toolbarView = linkUIFeature.toolbarView;
			formView = linkUIFeature.formView;
			propertiesView = linkUIFeature.propertiesView;
			editButton = toolbarView.items.find( item => item.label === 'Edit link' );
			propertiesButton = toolbarView.items.find( item => item.label === 'Link properties' );
		} );

		afterEach( async () => {
			editorElement.remove();

			await editor.destroy();
		} );

		describe( 'when the toolbar had focus', () => {
			it( 'should focus the "Edit link" button after the form is canceled', () => {
				editButton.focus();
				editButton.fire( 'execute' );

				expect( balloon.visibleView ).toBe( formView );

				formView.fire( 'cancel' );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( document.activeElement ).toBe( editButton.element );
			} );

			it( 'should focus the "Edit link" button after the form is closed with the Esc key', () => {
				editButton.focus();
				editButton.fire( 'execute' );

				formView.keystrokes.press( {
					keyCode: keyCodes.esc,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				} );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( document.activeElement ).toBe( editButton.element );
			} );

			it( 'should focus the "Edit link" button after the form is submitted', () => {
				editButton.focus();
				editButton.fire( 'execute' );

				formView.urlInputView.fieldView.value = 'http://cksource.com';
				formView.fire( 'submit' );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( document.activeElement ).toBe( editButton.element );
			} );

			it( 'should not move focus to the editing view after the form is closed', () => {
				editButton.focus();
				editButton.fire( 'execute' );

				const editingFocusSpy = vi.spyOn( editor.editing.view, 'focus' );

				formView.fire( 'cancel' );

				expect( editingFocusSpy ).not.toHaveBeenCalled();
			} );

			it( 'should focus the "Link properties" button after going back from the properties view', () => {
				propertiesButton.focus();
				propertiesButton.fire( 'execute' );

				expect( balloon.visibleView ).toBe( propertiesView );

				propertiesView.backButtonView.fire( 'execute' );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( document.activeElement ).toBe( propertiesButton.element );
			} );

			it( 'should focus the "Link properties" button after the properties view is closed with the Esc key', () => {
				propertiesButton.focus();
				propertiesButton.fire( 'execute' );

				propertiesView.keystrokes.press( {
					keyCode: keyCodes.esc,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				} );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( document.activeElement ).toBe( propertiesButton.element );
			} );

			it( 'should focus the form after going back from the properties view opened from the form, ' +
				'and then the "Edit link" button after the form is canceled', () => {
				editButton.focus();
				editButton.fire( 'execute' );
				formView.fire( 'showDecorators' );

				expect( balloon.visibleView ).toBe( propertiesView );

				const formFocusSpy = vi.spyOn( formView, 'focus' );

				propertiesView.backButtonView.fire( 'execute' );

				expect( balloon.visibleView ).toBe( formView );
				expect( formFocusSpy ).toHaveBeenCalledOnce();

				formView.fire( 'cancel' );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( document.activeElement ).toBe( editButton.element );
			} );

			it( 'should focus the toolbar if the focused element is not one of its items', () => {
				editButton.focus();
				vi.spyOn( toolbarView.focusTracker, 'focusedElement', 'get' ).mockReturnValue( document.body );
				editButton.fire( 'execute' );

				const toolbarFocusSpy = vi.spyOn( toolbarView, 'focus' );

				formView.fire( 'cancel' );

				expect( toolbarFocusSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should move focus to the editing view on the next close after the UI was hidden in the meantime', async () => {
				editButton.focus();
				editButton.fire( 'execute' );

				linkUIFeature._hideUI();

				// The focus tracker of the toolbar notices the blur asynchronously.
				await new Promise( resolve => setTimeout( resolve ) );

				// Reopen the UI without moving focus to the toolbar, for example, with a mouse.
				linkUIFeature._showUI();
				editButton.fire( 'execute' );

				const editingFocusSpy = vi.spyOn( editor.editing.view, 'focus' );

				formView.fire( 'cancel' );

				expect( editingFocusSpy ).toHaveBeenCalledOnce();
				expect( document.activeElement ).not.toBe( editButton.element );
			} );
		} );

		describe( 'when the toolbar did not have focus', () => {
			it( 'should move focus to the editing view after the form is canceled', () => {
				editButton.fire( 'execute' );

				const editingFocusSpy = vi.spyOn( editor.editing.view, 'focus' );

				formView.fire( 'cancel' );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( editingFocusSpy ).toHaveBeenCalledOnce();
				expect( document.activeElement ).not.toBe( editButton.element );
			} );

			it( 'should move focus to the editing view after going back from the properties view', () => {
				propertiesButton.fire( 'execute' );

				const editingFocusSpy = vi.spyOn( editor.editing.view, 'focus' );

				propertiesView.backButtonView.fire( 'execute' );

				expect( balloon.visibleView ).toBe( toolbarView );
				expect( editingFocusSpy ).toHaveBeenCalledOnce();
				expect( document.activeElement ).not.toBe( propertiesButton.element );
			} );
		} );
	} );

	describe( 'Links Providers', () => {
		describe( 'registerLinksListProvider()', () => {
			it( 'should not crash the editor when called before showing the form', () => {
				expect( () => {
					linkUIFeature.registerLinksListProvider( {
						label: 'Foo',
						getItems: () => []
					} );
				} ).not.toThrow();
			} );

			it( 'should show links provider that were registered before showing form', () => {
				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getItems: () => []
				} );

				linkUIFeature._showUI();

				expect( linkUIFeature.formView.providersListChildren.length ).toBe( 1 );
				expect( linkUIFeature.formView.providersListChildren.first.label ).toBe( 'Foo' );
			} );

			it( 'should show link provider that were registered after showing form', () => {
				linkUIFeature._showUI();

				linkUIFeature.registerLinksListProvider( {
					label: 'Bar',
					getItems: () => []
				} );

				expect( linkUIFeature.formView.providersListChildren.length ).toBe( 1 );
				expect( linkUIFeature.formView.providersListChildren.first.label ).toBe( 'Bar' );
			} );

			it( 'should be possible to register multiple link providers', () => {
				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getItems: () => []
				} );

				linkUIFeature.registerLinksListProvider( {
					label: 'Bar',
					getItems: () => []
				} );

				linkUIFeature._showUI();

				linkUIFeature.registerLinksListProvider( {
					label: 'Buz',
					getItems: () => []
				} );

				expect( linkUIFeature.formView.providersListChildren.length ).toBe( 3 );

				const labels = Array.from( linkUIFeature.formView.providersListChildren ).map( child => child.label );

				expect( labels ).toEqual( [ 'Foo', 'Bar', 'Buz' ] );
			} );

			it( 'should register link providers in proper order if order passed', () => {
				linkUIFeature.registerLinksListProvider( {
					order: 2,
					label: 'Foo',
					getItem: () => null,
					getListItems: () => []
				} );

				linkUIFeature.registerLinksListProvider( {
					order: -1,
					label: 'Bar',
					getItem: () => null,
					getListItems: () => []
				} );

				linkUIFeature.registerLinksListProvider( {
					label: 'Buz',
					getItem: () => null,
					getListItems: () => []
				} );

				linkUIFeature._showUI();

				linkUIFeature.registerLinksListProvider( {
					order: -3,
					label: 'FooBar',
					getItem: () => null,
					getListItems: () => []
				} );

				expect( linkUIFeature.formView.providersListChildren.length ).toBe( 4 );

				const labels = Array.from( linkUIFeature.formView.providersListChildren ).map( child => child.label );

				expect( labels ).toEqual( [ 'FooBar', 'Bar', 'Buz', 'Foo' ] );
			} );
		} );

		describe( '_getLinkProviderLinkByHref()', () => {
			it( 'should return null if no link provided', () => {
				const link = linkUIFeature._getLinkProviderLinkByHref();

				expect( link ).toBeNull();
			} );

			it( 'should return link object from provider that contains given href', () => {
				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getItem: href => {
						if ( href === 'bar' ) {
							return { href: 'bar' };
						}
					}
				} );

				linkUIFeature.registerLinksListProvider( {
					label: 'Bar',
					getItem: () => ( { href: 'wrong-link' } )
				} );

				const link = linkUIFeature._getLinkProviderLinkByHref( 'bar' );

				expect( link.item ).toEqual( { href: 'bar' } );
				expect( link.provider.label ).toBe( 'Foo' );
			} );

			it( 'should return null if no link with given href was found', () => {
				const getItemsStub = [
					vi.fn().mockReturnValue( null ),
					vi.fn().mockReturnValue( null )
				];

				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getItem: getItemsStub[ 0 ]
				} );

				linkUIFeature.registerLinksListProvider( {
					label: 'Bar',
					getItem: getItemsStub[ 1 ]
				} );

				const link = linkUIFeature._getLinkProviderLinkByHref( 'buz' );

				expect( link ).toBeNull();
				expect( getItemsStub[ 0 ] ).toHaveBeenCalledOnce();
				expect( getItemsStub[ 1 ] ).toHaveBeenCalledOnce();
			} );
		} );

		describe( 'editing integration', () => {
			let windowOpenStub;

			beforeEach( async () => {
				await editor.destroy();

				windowOpenStub = vi.spyOn( window, 'open' ).mockImplementation( () => {} );
				editor = await ClassicEditor.create( editorElement, {
					plugins: [ Essentials, LinkEditing, LinkUI, Paragraph, BlockQuote ],
					toolbar: [ 'link' ]
				} );

				env.isMac = false;
				model = editor.model;
				linkUIFeature = editor.plugins.get( LinkUI );
			} );

			afterEach( async () => {
				await editor.destroy();
			} );

			it( 'should register custom opener that lookups in links provider items and calls navigate (returning true)', () => {
				const navigate = vi.fn().mockReturnValue( true );

				linkUIFeature.registerLinksListProvider( {
					label: 'Foo', getListItems: () => [ { href: 'https://ckeditor.com' } ],
					navigate
				} );

				_setModelData( model, '<paragraph><$text linkHref="https://ckeditor.com">Bar[]</$text></paragraph>' );
				fireClickEvent( { metaKey: false, ctrlKey: true } );

				expect( navigate ).toHaveBeenCalledOnce();
				expect( navigate ).toHaveBeenCalledWith( expect.objectContaining( { href: 'https://ckeditor.com' } ) );

				expect( windowOpenStub ).not.toHaveBeenCalled();
			} );

			it( 'should register custom opener that lookups in links provider items and calls navigate (returning false)', () => {
				const navigate = vi.fn().mockReturnValue( false );

				linkUIFeature.registerLinksListProvider( {
					label: 'Foo', getListItems: () => [ { href: 'https://ckeditor.com' } ],
					navigate
				} );

				_setModelData( model, '<paragraph><$text linkHref="https://ckeditor.com">Bar[]</$text></paragraph>' );
				fireClickEvent( { metaKey: false, ctrlKey: true } );

				expect( navigate ).toHaveBeenCalledOnce();
				expect( windowOpenStub ).toHaveBeenCalled();
			} );

			it( 'should not crash if link was not found in provider', () => {
				const navigate = vi.fn().mockReturnValue( false );

				linkUIFeature.registerLinksListProvider( {
					label: 'Foo', getListItems: () => [ { href: 'https://ckeditor.com' } ],
					navigate
				} );

				_setModelData( model, '<paragraph><$text linkHref="https://example.org">Bar[]</$text></paragraph>' );
				fireClickEvent( { metaKey: false, ctrlKey: true } );

				expect( navigate ).not.toHaveBeenCalled();
				expect( windowOpenStub ).toHaveBeenCalled();
			} );

			it( 'should use default navigate to href if no navigate callback was provided', () => {
				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getListItems: () => [ { href: 'https://example.org' } ]
				} );

				_setModelData( model, '<paragraph><$text linkHref="https://example.org">Bar[]</$text></paragraph>' );
				fireClickEvent( { metaKey: false, ctrlKey: true } );

				expect( windowOpenStub.mock.calls[ 0 ][ 0 ] ).toBe( 'https://example.org' );
				expect( windowOpenStub.mock.calls[ 0 ][ 1 ] ).toBe( '_blank' );
			} );

			function fireClickEvent( options, tagName = 'a' ) {
				const linkElement = editor.ui.getEditableElement().getElementsByTagName( tagName )[ 0 ];

				editor.editing.view.document.fire( 'click', {
					domTarget: linkElement,
					domEvent: options,
					preventDefault: () => {}
				} );
			}
		} );

		describe( 'link preview', () => {
			let button;

			beforeEach( () => {
				button = editor.ui.componentFactory.create( 'linkPreview' );
			} );

			afterEach( () => {
				button.destroy();
			} );

			it( 'should set fallback label and icon if selected link was not found in link providers', () => {
				_setModelData( model, '<paragraph><$text linkHref="https://ckeditor.com">Bar[]</$text></paragraph>' );

				expect( button.isEnabled ).toBe( true );
				expect( button.isVisible ).toBe( true );
				expect( button.label ).toBe( 'https://ckeditor.com' );
				expect( button.icon ).toBeUndefined();
			} );

			it( 'should set label and icon from link provider if selected link was found', () => {
				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getListItems: () => [
						{
							href: 'https://ckeditor.com',
							label: 'CKEditor',
							icon: IconBookmarkMedium
						}
					]
				} );

				_setModelData( model, '<paragraph><$text linkHref="https://ckeditor.com">Bar[]</$text></paragraph>' );

				expect( button.isEnabled ).toBe( true );
				expect( button.isVisible ).toBe( true );
				expect( button.label ).toBe( 'CKEditor' );
				expect( button.tooltip ).toBe( false );
				expect( button.icon ).toBe( IconBookmarkMedium );
			} );

			it( 'should prefer to use preview tooltip and icon from `getItem` if present', () => {
				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getListItems: () => [
						{
							href: 'https://ckeditor.com',
							label: 'CKEditor',
							icon: IconBookmarkMedium
						}
					],
					getItem: href => {
						if ( href === 'https://ckeditor.com' ) {
							return {
								label: 'CKEditor',
								icon: IconBookmarkMedium,
								tooltip: 'Tooltip'
							};
						}
					}
				} );

				_setModelData( model, '<paragraph><$text linkHref="https://ckeditor.com">Bar[]</$text></paragraph>' );

				expect( button.tooltip ).toBe( 'Tooltip' );
				expect( button.icon ).toBe( IconBookmarkMedium );
			} );

			it( 'should not show any icon if preview if icon is null in `getItem`', () => {
				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getListItems: () => [
						{
							href: 'https://ckeditor.com',
							label: 'CKEditor',
							icon: IconBookmarkMedium
						}
					],
					getItem: href => {
						if ( href === 'https://ckeditor.com' ) {
							return {
								label: 'CKEditor',
								icon: null,
								tooltip: 'Tooltip'
							};
						}
					}
				} );

				_setModelData( model, '<paragraph><$text linkHref="https://ckeditor.com">Bar[]</$text></paragraph>' );

				expect( button.tooltip ).toBe( 'Tooltip' );
				expect( button.icon ).toBeNull();
			} );

			it( 'should stop the event and execute navigate (that returns true)', () => {
				const cancelCheckSpy = vi.fn();
				const navigate = vi.fn().mockReturnValue( true );

				linkUIFeature.registerLinksListProvider( {
					label: 'Foo', getListItems: () => [
						{
							href: 'https://ckeditor.com',
							label: 'CKEditor',
							icon: IconBookmarkMedium
						}
					],
					navigate
				} );

				linkUIFeature.listenTo( button, 'navigate', cancelCheckSpy );

				button.href = 'https://ckeditor.com';
				button.render();
				button.element.dispatchEvent( new Event( 'click' ) );

				expect( cancelCheckSpy ).not.toHaveBeenCalled();
				expect( navigate ).toHaveBeenCalledOnce();

				expect( navigate ).toHaveBeenCalledWith( expect.objectContaining( {
					href: 'https://ckeditor.com',
					label: 'CKEditor',
					icon: IconBookmarkMedium
				} ) );
			} );

			it( 'should not stop the event if link was not found in providers', () => {
				const cancelCheckSpy = vi.fn();
				const navigate = vi.fn().mockReturnValue( false );

				linkUIFeature.registerLinksListProvider( {
					label: 'Foo', getListItems: () => [
						{
							href: 'https://ckeditor.com',
							label: 'CKEditor',
							icon: IconBookmarkMedium
						}
					],
					navigate
				} );

				button.on( 'navigate', cancelCheckSpy );

				button.href = 'https://example.org';
				button.render();
				button.element.dispatchEvent( new Event( 'click' ) );

				expect( cancelCheckSpy ).toHaveBeenCalled();
				expect( navigate ).not.toHaveBeenCalled();
			} );

			it( 'should not stop the event if navigate returns false for a found link', () => {
				const cancelCheckSpy = vi.fn();
				const navigate = vi.fn().mockReturnValue( false );

				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getListItems: () => [
						{
							href: 'https://ckeditor.com',
							label: 'CKEditor',
							icon: IconBookmarkMedium
						}
					],
					navigate
				} );

				button.on( 'navigate', cancelCheckSpy );

				button.href = 'https://ckeditor.com';
				button.render();
				button.element.dispatchEvent( new Event( 'click' ) );

				expect( cancelCheckSpy ).toHaveBeenCalled();
				expect( navigate ).toHaveBeenCalledOnce();
			} );
		} );

		describe( 'links view', () => {
			beforeEach( () => {
				linkUIFeature.registerLinksListProvider( {
					label: 'Foo',
					getListItems: () => [
						{ href: 'https://ckeditor.com', label: 'CKEditor', icon: IconBookmarkMedium },
						{ href: 'https://example.org', label: 'Example', icon: IconBookmarkSmall },
						{ href: 'https://example.com/2', label: 'Example 2', icon: IconBookmarkSmall },
						{ href: 'https://example.com/3', label: 'Example 3', icon: IconBookmarkSmall }
					]
				} );

				linkUIFeature.registerLinksListProvider( {
					label: 'Bar',
					getListItems: () => [
						{ href: 'https://ckeditor.com', label: 'CKEditor', icon: IconBookmarkMedium }
					]
				} );

				linkUIFeature.registerLinksListProvider( {
					label: 'Buz',
					getListItems: () => []
				} );
			} );

			it( 'can be opened by clicking the link toolbar button', () => {
				linkUIFeature._showUI();

				clickNthLinksProvider( 0 );

				expect( balloon.visibleView ).toBe( linkUIFeature.linkProviderItemsView );
			} );

			it( 'can be closed by clicking the back button', () => {
				const spy = vi.fn();

				linkUIFeature._showUI();
				clickNthLinksProvider( 0 );

				linkUIFeature.listenTo( linkUIFeature.linkProviderItemsView, 'cancel', spy );
				backToLinksProviders();

				expect( spy ).toHaveBeenCalledOnce();
				expect( balloon.visibleView ).toBe( linkUIFeature.formView );
			} );

			it( 'can be closed by clicking the "esc" button', () => {
				linkUIFeature._showUI();
				clickNthLinksProvider( 0 );

				linkUIFeature.linkProviderItemsView.keystrokes.press( {
					keyCode: keyCodes.esc,
					preventDefault: vi.fn(),
					stopPropagation: vi.fn()
				} );

				expect( balloon.visibleView ).toBe( linkUIFeature.formView );
			} );

			it( 'should hide the UI and not focus editable upon clicking outside the UI', () => {
				const spy = vi.spyOn( linkUIFeature, '_hideUI' );

				linkUIFeature._showUI();
				clickNthLinksProvider( 0 );

				document.body.dispatchEvent( new Event( 'mousedown', { bubbles: true } ) );

				expect( spy ).toHaveBeenCalledWith( false );
				expect( linkUIFeature._balloon.visibleView ).toBeNull();
			} );

			it( 'opening provider should show items from the provider', () => {
				linkUIFeature._showUI();

				// First provider with 4 items
				clickNthLinksProvider( 0 );
				expect( linkUIFeature.linkProviderItemsView.listChildren.length ).toBe( 4 );
				expectedShownItems( [ 'CKEditor', 'Example', 'Example 2', 'Example 3' ] );
				backToLinksProviders();

				// Second provider with 1 item
				clickNthLinksProvider( 1 );
				expect( linkUIFeature.linkProviderItemsView.listChildren.length ).toBe( 1 );
				expectedShownItems( [ 'CKEditor' ] );
				backToLinksProviders();

				// Third provider with 0 items
				clickNthLinksProvider( 2 );
				expect( linkUIFeature.linkProviderItemsView.listChildren.length ).toBe( 0 );
			} );

			it( 'should execute action after clicking link item', () => {
				linkUIFeature._showUI();
				clickNthLinksProvider( 0 );

				const linkButton = linkUIFeature.linkProviderItemsView.listChildren.get( 0 );
				const focusSpy = vi.spyOn( linkUIFeature.formView, 'focus' );

				linkButton.fire( 'execute' );

				expect( linkUIFeature.formView.urlInputView.fieldView.value ).toEqual( 'https://ckeditor.com' );
				expect( linkUIFeature._balloon.visibleView ).toBe( linkUIFeature.formView );
				expect( focusSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should clear the error message that appears on first attempt of submit the form ' +
				'when next action is executed after clicking the link button', () => {
				linkUIFeature._createViews();

				const { formView } = linkUIFeature;

				formView.render();
				linkUIFeature._showUI();
				formView.fire( 'submit' );

				expect( formView.urlInputView.errorText ).toBe( 'Link URL must not be empty.' );

				clickNthLinksProvider( 0 );

				const bookmarkButton = linkUIFeature.linkProviderItemsView.listChildren.get( 0 );
				const focusSpy = vi.spyOn( linkUIFeature.formView, 'focus' );

				bookmarkButton.fire( 'execute' );

				expect( linkUIFeature.formView.urlInputView.fieldView.value ).toEqual( 'https://ckeditor.com' );
				expect( linkUIFeature._balloon.visibleView ).toBe( linkUIFeature.formView );
				expect( focusSpy ).toHaveBeenCalledOnce();

				expect( formView.urlInputView.errorText ).toBeNull();
			} );

			it( 'should move the focus straight to the form (not to the editing view) after clicking link item', () => {
				linkUIFeature._showUI();
				clickNthLinksProvider( 0 );

				const linkButton = linkUIFeature.linkProviderItemsView.listChildren.get( 0 );
				const editingFocusSpy = vi.spyOn( editor.editing.view, 'focus' );
				const formFocusSpy = vi.spyOn( linkUIFeature.formView, 'focus' );

				linkButton.fire( 'execute' );

				expect( editingFocusSpy ).not.toHaveBeenCalled();
				expect( formFocusSpy ).toHaveBeenCalledOnce();
				expect( linkUIFeature._balloon.visibleView ).toBe( linkUIFeature.formView );
			} );

			it( 'should move the focus straight to the form (not to the editing view) after closing the links view', () => {
				linkUIFeature._showUI();
				clickNthLinksProvider( 0 );

				const editingFocusSpy = vi.spyOn( editor.editing.view, 'focus' );
				const formFocusSpy = vi.spyOn( linkUIFeature.formView, 'focus' );

				backToLinksProviders();

				expect( editingFocusSpy ).not.toHaveBeenCalled();
				expect( formFocusSpy ).toHaveBeenCalledOnce();
				expect( linkUIFeature._balloon.visibleView ).toBe( linkUIFeature.formView );
			} );

			describe( 'integration with the balloon toolbar', () => {
				let balloonToolbarEditor, balloonToolbarEditorElement, balloonToolbarLinkUI, balloonToolbar;

				beforeEach( async () => {
					balloonToolbarEditorElement = document.createElement( 'div' );
					document.body.appendChild( balloonToolbarEditorElement );

					balloonToolbarEditor = await ClassicTestEditor.create( balloonToolbarEditorElement, {
						plugins: [ Essentials, LinkEditing, LinkUI, Paragraph, BalloonToolbar ],
						balloonToolbar: [ 'link' ]
					} );

					balloonToolbarLinkUI = balloonToolbarEditor.plugins.get( LinkUI );
					balloonToolbar = balloonToolbarEditor.plugins.get( BalloonToolbar );

					const balloonToolbarBalloon = balloonToolbarEditor.plugins.get( ContextualBalloon );

					vi.spyOn( balloonToolbarBalloon.view, 'attachTo' ).mockReturnValue( {} );
					vi.spyOn( balloonToolbarBalloon.view, 'pin' ).mockReturnValue( {} );

					balloonToolbarLinkUI.registerLinksListProvider( {
						label: 'Bookmarks',
						getListItems: () => [
							{ href: '#foo', label: 'foo', icon: IconBookmarkMedium }
						]
					} );

					// Focusing the editable shows the balloon toolbar (if it is not already in the balloon).
					// Simulate it so the test does not depend on the native DOM focus.
					vi.spyOn( balloonToolbarEditor.editing.view, 'focus' ).mockImplementation( () => {
						balloonToolbar.focusTracker.isFocused = true;
					} );

					_setModelData( balloonToolbarEditor.model, '<paragraph>[foo]</paragraph>' );
				} );

				afterEach( async () => {
					await balloonToolbarEditor.destroy();
					balloonToolbarEditorElement.remove();
				} );

				it( 'should not cover the link form with the balloon toolbar after clicking link item', () => {
					// The link UI was opened from the main toolbar, so the editable was blurred and the balloon toolbar hidden.
					balloonToolbar.focusTracker.isFocused = false;

					balloonToolbarLinkUI._showUI( true );
					clickNthLinksProvider( 0, balloonToolbarLinkUI );

					balloonToolbarLinkUI.linkProviderItemsView.listChildren.get( 0 ).fire( 'execute' );

					expect( balloonToolbarLinkUI._balloon.visibleView ).toBe( balloonToolbarLinkUI.formView );
					expect( balloonToolbarLinkUI._balloon.hasView( balloonToolbar.toolbarView ) ).toBe( false );
					expect( balloonToolbarLinkUI.formView.urlInputView.fieldView.value ).toBe( '#foo' );
				} );

				it( 'should not cover the link form with the balloon toolbar after closing the links view', () => {
					balloonToolbar.focusTracker.isFocused = false;

					balloonToolbarLinkUI._showUI( true );
					clickNthLinksProvider( 0, balloonToolbarLinkUI );

					balloonToolbarLinkUI.linkProviderItemsView.backButtonView.fire( 'execute' );

					expect( balloonToolbarLinkUI._balloon.visibleView ).toBe( balloonToolbarLinkUI.formView );
					expect( balloonToolbarLinkUI._balloon.hasView( balloonToolbar.toolbarView ) ).toBe( false );
				} );
			} );

			function expectedShownItems( expectedLabels ) {
				const labels = Array
					.from( linkUIFeature.linkProviderItemsView.listChildren )
					.map( child => child.label );

				expect( labels ).toEqual( expectedLabels );
			}

			function backToLinksProviders() {
				linkUIFeature.linkProviderItemsView.backButtonView.fire( 'execute' );
			}

			function clickNthLinksProvider( nth, linkUI = linkUIFeature ) {
				const providersList = linkUI.formView
					.template.children[ 0 ]
					.find( child => child.template.attributes.class.includes( 'ck-link-form__providers-list' ) );

				expect( providersList ).not.toBeUndefined();

				const button = providersList
					.template.children[ 0 ]
					.get( nth ) // li
					.template.children[ 0 ]
					.get( 0 ); // button

				button.fire( 'execute' );
			}
		} );
	} );
} );
