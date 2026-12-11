/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { CodeBlockEditing } from '../src/codeblockediting.js';
import { CodeBlockUI } from '../src/codeblockui.js';

import { IconCheck, IconCodeBlock, IconCopy } from '@ckeditor/ckeditor5-icons';
import { ButtonView } from '@ckeditor/ckeditor5-ui';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { _getModelData, _getViewData, _setModelData } from '@ckeditor/ckeditor5-engine';

import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { _clearTranslations, add as addTranslations, keyCodes } from '@ckeditor/ckeditor5-utils';

describe( 'CodeBlockUI', () => {
	let editor, command, element, languagesListView;

	beforeAll( () => {
		addTranslations( 'en', {
			'Plain text': 'Plain text'
		} );

		addTranslations( 'pl', {
			'Plain text': 'Zwykły tekst'
		} );
	} );

	afterAll( () => {
		_clearTranslations();
	} );

	beforeEach( () => {
		element = document.createElement( 'div' );
		document.body.appendChild( element );

		return ClassicTestEditor
			.create( element, {
				plugins: [ CodeBlockEditing, CodeBlockUI, Paragraph ]
			} )
			.then( newEditor => {
				editor = newEditor;
				command = editor.commands.get( 'codeBlock' );
			} );
	} );

	afterEach( () => {
		element.remove();

		return editor.destroy();
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( CodeBlockUI.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( CodeBlockUI.isPremiumPlugin ).toBe( false );
	} );

	describe( 'toolbar', () => {
		let button;

		beforeEach( () => {
			const dropdown = editor.ui.componentFactory.create( 'codeBlock' );
			button = dropdown.buttonView;
			dropdown.isOpen = true;
			languagesListView = dropdown.listView;
		} );

		it( 'should execute the command with the "usePreviousLanguageChoice" option set to "true"', () => {
			const executeSpy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );
			const focusSpy = vi.spyOn( editor.editing.view, 'focus' ).mockImplementation( () => {} );

			button.fire( 'execute' );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( focusSpy ).toHaveBeenCalledOnce();
			expect( executeSpy ).toHaveBeenCalledWith( 'codeBlock', {
				usePreviousLanguageChoice: true
			} );
		} );

		it( 'has the base properties', () => {
			expect( button ).toHaveProperty( 'label', 'Insert code block' );
			expect( button ).toHaveProperty( 'icon', IconCodeBlock );
			expect( button ).toHaveProperty( 'tooltip', true );
			expect( button ).toHaveProperty( 'isToggleable', true );
		} );

		it( 'has #isOn bound to command\'s value', () => {
			command.value = false;
			expect( button ).toHaveProperty( 'isOn', false );

			command.value = true;
			expect( button ).toHaveProperty( 'isOn', true );
		} );

		describe( 'language list', () => {
			testLanguagesList();

			it( 'uses localized "Plain text" label', async () => {
				await editor.destroy();

				return ClassicTestEditor
					.create( element, {
						language: 'pl',
						plugins: [ CodeBlockEditing, CodeBlockUI ]
					} )
					.then( newEditor => {
						const editor = newEditor;
						const dropdown = editor.ui.componentFactory.create( 'codeBlock' );

						// Make sure that list view is not created before first dropdown open.
						expect( dropdown.listView ).toBeUndefined();

						// Trigger list view creation (lazy init).
						dropdown.isOpen = true;

						const listView = dropdown.listView;

						expect( listView.items.first.children.first.label ).toBe( 'Zwykły tekst' );

						return editor.destroy();
					} );
			} );
		} );
	} );

	describe( 'menu bar', () => {
		let subMenu;

		beforeEach( () => {
			subMenu = editor.ui.componentFactory.create( 'menuBar:codeBlock' );
			languagesListView = subMenu.panelView.children.first;
		} );

		it( 'has proper menu item role on button', () => {
			expect( subMenu.buttonView.role ).toBe( 'menuitem' );
		} );

		it( 'sets item\'s aria-checked attribute depending on the value of the CodeBlockCommand', () => {
			const { element } = languagesListView.items.get( 2 ).children.first;

			expect( element.getAttribute( 'aria-checked' ) ).toBe( 'false' );

			command.value = 'cs';

			expect( element.getAttribute( 'aria-checked' ) ).toBe( 'true' );
		} );

		it( 'has isEnabled bound to command\'s isEnabled', () => {
			command.isEnabled = true;
			expect( subMenu ).toHaveProperty( 'isEnabled', true );

			command.isEnabled = false;
			expect( subMenu ).toHaveProperty( 'isEnabled', false );
		} );

		describe( 'language list', () => {
			testLanguagesList();

			it( 'uses localized "Plain text" label', async () => {
				await editor.destroy();

				return ClassicTestEditor
					.create( element, {
						language: 'pl',
						plugins: [ CodeBlockEditing, CodeBlockUI ]
					} )
					.then( newEditor => {
						const editor = newEditor;
						const subMenu = editor.ui.componentFactory.create( 'menuBar:codeBlock' );
						const listView = subMenu.panelView.children.first;

						expect( listView.items.first.children.first.label ).toBe( 'Zwykły tekst' );

						return editor.destroy();
					} );
			} );

			it( 'executes the command with forceValue=false when codeblock already has selected language set', () => {
				const executeSpy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );
				const focusSpy = vi.spyOn( editor.editing.view, 'focus' ).mockImplementation( () => {} );
				const cSharpButton = languagesListView.items.get( 2 ).children.first;

				command.value = 'cs';

				expect( cSharpButton.label ).toBe( 'C#' );
				cSharpButton.fire( 'execute' );

				expect( executeSpy ).toHaveBeenCalledOnce();
				expect( focusSpy ).toHaveBeenCalledOnce();
				expect( executeSpy ).toHaveBeenCalledWith( 'codeBlock', {
					language: 'cs',
					forceValue: false
				} );
			} );
		} );
	} );

	describe( 'codeBlock dropdown', () => {
		it( 'has #class set', () => {
			const dropdown = editor.ui.componentFactory.create( 'codeBlock' );

			expect( dropdown.class ).toBe( 'ck-code-block-dropdown' );
		} );

		it( 'has isEnabled bound to command\'s isEnabled', () => {
			const dropdown = editor.ui.componentFactory.create( 'codeBlock' );

			command.isEnabled = true;
			expect( dropdown ).toHaveProperty( 'isEnabled', true );

			command.isEnabled = false;
			expect( dropdown ).toHaveProperty( 'isEnabled', false );
		} );
	} );

	describe( 'copy button', () => {
		let model, root, writeTextStub;

		beforeEach( () => {
			model = editor.model;
			root = model.document.getRoot();

			writeTextStub = vi.fn( () => Promise.resolve() );
			vi.spyOn( navigator, 'clipboard', 'get' ).mockReturnValue( { writeText: writeTextStub } );
		} );

		it( 'should be rendered in a code block in the editing view', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
				'<pre class="ck-code-block_label-on-hover" data-language="Plain text" spellcheck="false">' +
					'<div class="ck ck-code-block-copy-button ck-reset_all" contenteditable="false" data-cke-ignore-events="true"></div>' +
					'<code class="language-plaintext">foo</code>' +
				'</pre>'
			);
		} );

		it( 'should show the whole focus border of a focused button above the language label', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			const [ buttonView ] = getCopyButtons();
			const wrapper = buttonView.element.parentElement;

			expect( window.getComputedStyle( buttonView.element ).borderLeftWidth ).toBe( '0px' );

			// The button animates its border.
			buttonView.element.style.transition = 'none';
			buttonView.focus();

			expect( window.getComputedStyle( buttonView.element ).borderLeftWidth ).toBe( '1px' );
			expect( window.getComputedStyle( wrapper, '::before' ).content ).toBe( 'none' );
			expect( window.getComputedStyle( wrapper ).zIndex ).toBe( '1' );
		} );

		it( 'should mark the code block with the selection, so its language label and copy button show', () => {
			editor.editing.view.document.isFocused = true;

			_setModelData( model,
				'<codeBlock language="plaintext">foo</codeBlock><codeBlock language="plaintext">b[]ar</codeBlock>'
			);

			const [ first, second ] = editor.editing.view.document.getRoot().getChildren();

			expect( first.hasClass( 'ck-code-block_selected' ) ).toBe( false );
			expect( second.hasClass( 'ck-code-block_selected' ) ).toBe( true );
		} );

		it( 'should not break removing code blocks', () => {
			editor.setData(
				'<p>foo</p>' +
				'<pre><code class="language-plaintext">bar</code></pre>' +
				'<pre><code class="language-plaintext">baz</code></pre>' +
				'<p>qux</p>'
			);

			// The second removal uses the positions that the mapper cached during the first one.
			model.change( writer => writer.remove( root.getChild( 1 ) ) );
			editor.setData( '<p>abc</p>' );

			expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe( '<p>abc</p>' );
		} );

		it( 'should not be added to the data', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			expect( editor.getData() ).toBe( '<pre><code class="language-plaintext">foo</code></pre>' );
		} );

		it( 'should render a button with a label, an icon, and a tooltip', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			const [ buttonView ] = getCopyButtons();

			expect( buttonView ).toBeInstanceOf( ButtonView );
			expect( buttonView.label ).toBe( 'Copy code' );
			expect( buttonView.icon ).toBe( IconCopy );
			expect( buttonView.tooltip ).toBe( true );
			expect( getDomCopyButtonWrapper( 0 ).firstChild ).toBe( buttonView.element );
		} );

		it( 'should render a button in each code block', () => {
			_setModelData( model,
				'<codeBlock language="plaintext">foo</codeBlock><paragraph>bar</paragraph><codeBlock language="plaintext">baz</codeBlock>'
			);

			expect( getCopyButtons() ).toHaveLength( 2 );
		} );

		it( 'should not be rendered in a code block with copyable="false"', () => {
			_setModelData( model, '<codeBlock copyable="false" language="plaintext">foo</codeBlock>' );

			expect( getCopyButtons() ).toHaveLength( 0 );
			expect( getDomCopyButtonWrapper( 0 ) ).toBeNull();
		} );

		it( 'should be removed and added back when the copyable attribute changes', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			const codeBlock = root.getChild( 0 );

			model.change( writer => writer.setAttribute( 'copyable', false, codeBlock ) );
			expect( getDomCopyButtonWrapper( 0 ) ).toBeNull();

			model.change( writer => writer.removeAttribute( 'copyable', codeBlock ) );
			expect( getDomCopyButtonWrapper( 0 ) ).not.toBeNull();
			expect( getCopyButtons() ).toHaveLength( 1 );
		} );

		it( 'should not be rendered when the copyable attribute was consumed by another converter', () => {
			editor.editing.downcastDispatcher.on( 'attribute:copyable:codeBlock', ( evt, data, conversionApi ) => {
				conversionApi.consumable.consume( data.item, evt.name );
			}, { priority: 'high' } );

			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );
			model.change( writer => writer.setAttribute( 'copyable', false, root.getChild( 0 ) ) );

			// Not updated.
			expect( getDomCopyButtonWrapper( 0 ) ).not.toBeNull();
		} );

		it( 'should not be rendered when the code block was converted to a different view structure', () => {
			editor.editing.downcastDispatcher.on( 'insert:codeBlock', ( evt, data, conversionApi ) => {
				if ( !conversionApi.consumable.consume( data.item, 'insert' ) ) {
					return;
				}

				const div = conversionApi.writer.createContainerElement( 'div' );

				conversionApi.writer.insert( conversionApi.mapper.toViewPosition( model.createPositionBefore( data.item ) ), div );
				conversionApi.mapper.bindElements( data.item, div );
			}, { priority: 'high' } );

			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			expect( getCopyButtons() ).toHaveLength( 0 );
		} );

		it( 'should be enabled when the selection is not in its code block', () => {
			_setModelData( model, '<paragraph>f[]oo</paragraph><codeBlock language="plaintext">bar</codeBlock>' );

			expect( editor.commands.get( 'copyCodeBlock' ).isEnabled ).toBe( false );
			expect( getCopyButtons()[ 0 ].isEnabled ).toBe( true );
		} );

		it( 'should be enabled in the read-only mode', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			editor.enableReadOnlyMode( 'test' );

			expect( getCopyButtons()[ 0 ].isEnabled ).toBe( true );
		} );

		it( 'should not be focusable with the Tab key in the editing mode', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			expect( getCopyButtons()[ 0 ].element.tabIndex ).toBe( -1 );
		} );

		it( 'should be focusable with the Tab key in the read-only mode', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			const [ buttonView ] = getCopyButtons();

			editor.enableReadOnlyMode( 'test' );
			expect( buttonView.element.tabIndex ).toBe( 0 );

			editor.disableReadOnlyMode( 'test' );
			expect( buttonView.element.tabIndex ).toBe( -1 );
		} );

		it( 'should not take the focus from the editable when clicked', () => {
			_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

			const mousedownEvent = new MouseEvent( 'mousedown', { bubbles: true, cancelable: true } );

			getCopyButtons()[ 0 ].element.dispatchEvent( mousedownEvent );

			expect( mousedownEvent.defaultPrevented ).toBe( true );
		} );

		it( 'should not change the selection when clicked', () => {
			_setModelData( model, '<paragraph>f[]oo</paragraph><codeBlock language="plaintext">bar</codeBlock>' );

			getCopyButtons()[ 0 ].element.dispatchEvent( new MouseEvent( 'mousedown', { bubbles: true } ) );

			expect( _getModelData( model ) ).toBe( '<paragraph>f[]oo</paragraph><codeBlock language="plaintext">bar</codeBlock>' );
		} );

		describe( 'on execute', () => {
			let copySpy, announceSpy;

			beforeEach( () => {
				vi.useFakeTimers();

				_setModelData( model,
					'<paragraph>[]foo</paragraph>' +
					'<codeBlock language="plaintext">bar</codeBlock>' +
					'<codeBlock language="plaintext">baz</codeBlock>'
				);

				copySpy = vi.spyOn( editor.plugins.get( 'CodeBlockEditing' ), 'copyCodeBlock' );
				announceSpy = vi.spyOn( editor.ui.ariaLiveAnnouncer, 'announce' );
			} );

			afterEach( () => {
				vi.useRealTimers();
			} );

			it( 'should copy its code block with CodeBlockEditing#copyCodeBlock(), wherever the selection is', async () => {
				const [ , buttonView ] = getCopyButtons();

				buttonView.fire( 'execute' );
				await copySpy.mock.results[ 0 ].value;

				expect( copySpy ).toHaveBeenCalledExactlyOnceWith( root.getChild( 2 ) );
				expect( writeTextStub ).toHaveBeenCalledWith( 'baz' );
			} );

			it( 'should show and announce that the code was copied, and restore the button after a while', async () => {
				const [ buttonView ] = getCopyButtons();

				buttonView.fire( 'execute' );
				await copySpy.mock.results[ 0 ].value;

				expect( buttonView.label ).toBe( 'Copied' );
				expect( buttonView.icon ).toBe( IconCheck );
				expect( buttonView.element.classList.contains( 'ck-code-block-copy-button__button_copied' ) ).toBe( true );
				expect( announceSpy ).toHaveBeenCalledExactlyOnceWith( 'Copied' );

				vi.advanceTimersByTime( 1999 );
				expect( buttonView.label ).toBe( 'Copied' );

				vi.advanceTimersByTime( 1 );
				expect( buttonView.label ).toBe( 'Copy code' );
				expect( buttonView.icon ).toBe( IconCopy );
				expect( buttonView.element.classList.contains( 'ck-code-block-copy-button__button_copied' ) ).toBe( false );
			} );

			it( 'should show and announce that copying failed', async () => {
				writeTextStub.mockReturnValue( Promise.reject( new Error( 'Denied.' ) ) );

				const [ buttonView ] = getCopyButtons();

				buttonView.fire( 'execute' );
				await copySpy.mock.results[ 0 ].value.catch( () => {} );

				expect( buttonView.label ).toBe( 'Could not copy code' );
				expect( buttonView.icon ).toBe( IconCopy );
				expect( buttonView.element.classList.contains( 'ck-code-block-copy-button__button_copied' ) ).toBe( false );
				expect( announceSpy ).toHaveBeenCalledExactlyOnceWith( 'Could not copy code' );

				vi.advanceTimersByTime( 2000 );
				expect( buttonView.label ).toBe( 'Copy code' );
			} );

			it( 'should restart the feedback time when clicked again', async () => {
				const [ buttonView ] = getCopyButtons();

				buttonView.fire( 'execute' );
				await copySpy.mock.results[ 0 ].value;

				vi.advanceTimersByTime( 1500 );

				buttonView.fire( 'execute' );
				await copySpy.mock.results[ 1 ].value;

				vi.advanceTimersByTime( 1500 );
				expect( buttonView.label ).toBe( 'Copied' );

				vi.advanceTimersByTime( 500 );
				expect( buttonView.label ).toBe( 'Copy code' );
			} );

			it( 'should restore the previous button at once when another button shows the feedback', async () => {
				const [ firstButtonView, secondButtonView ] = getCopyButtons();

				firstButtonView.fire( 'execute' );
				await copySpy.mock.results[ 0 ].value;

				secondButtonView.fire( 'execute' );
				await copySpy.mock.results[ 1 ].value;

				expect( firstButtonView.label ).toBe( 'Copy code' );
				expect( firstButtonView.icon ).toBe( IconCopy );
				expect( secondButtonView.label ).toBe( 'Copied' );

				vi.advanceTimersByTime( 2000 );
				expect( secondButtonView.label ).toBe( 'Copy code' );
			} );

			it( 'should clear the feedback timeout when the button that shows the feedback is removed', async () => {
				const [ buttonView ] = getCopyButtons();
				const plugin = editor.plugins.get( CodeBlockUI );

				buttonView.fire( 'execute' );
				await copySpy.mock.results[ 0 ].value;

				const { timeoutId } = plugin._copyFeedback;
				const clearTimeoutSpy = vi.spyOn( globalThis, 'clearTimeout' );

				model.change( writer => writer.remove( root.getChild( 1 ) ) );

				expect( plugin._copyFeedback ).toBeNull();
				expect( clearTimeoutSpy ).toHaveBeenCalledWith( timeoutId );
			} );

			it( 'should keep the feedback when a button that does not show it is removed', async () => {
				const [ firstButtonView ] = getCopyButtons();

				firstButtonView.fire( 'execute' );
				await copySpy.mock.results[ 0 ].value;

				model.change( writer => writer.remove( root.getChild( 2 ) ) );

				expect( firstButtonView.label ).toBe( 'Copied' );

				vi.advanceTimersByTime( 2000 );
				expect( firstButtonView.label ).toBe( 'Copy code' );
			} );

			it( 'should show no feedback when a copy event listener handled the copying without a promise', () => {
				editor.plugins.get( 'CodeBlockEditing' ).on( 'copyCodeBlock', evt => evt.stop() );

				const [ buttonView ] = getCopyButtons();

				buttonView.fire( 'execute' );

				expect( copySpy.mock.results[ 0 ].value ).toBeUndefined();
				expect( buttonView.label ).toBe( 'Copy code' );
				expect( announceSpy ).not.toHaveBeenCalled();
			} );

			it( 'should show no feedback when the copying finished after the button was destroyed', async () => {
				let resolveCopying;

				writeTextStub.mockReturnValue( new Promise( resolve => {
					resolveCopying = resolve;
				} ) );

				const [ buttonView ] = getCopyButtons();

				buttonView.fire( 'execute' );

				model.change( writer => writer.remove( root.getChild( 1 ) ) );
				expect( getCopyButtons() ).not.toContain( buttonView );

				resolveCopying();
				await copySpy.mock.results[ 0 ].value;

				expect( buttonView.label ).toBe( 'Copy code' );
				expect( announceSpy ).not.toHaveBeenCalled();
			} );
		} );

		describe( 'destroying', () => {
			afterEach( () => {
				vi.useRealTimers();
			} );

			it( 'should not destroy the buttons rendered while the editable is not in the document', async () => {
				const domRoot = editor.editing.view.getDomRoot();
				const { parentNode, nextSibling } = domRoot;
				const copySpy = vi.spyOn( editor.plugins.get( 'CodeBlockEditing' ), 'copyCodeBlock' ).mockReturnValue( Promise.resolve() );

				// For example, a decoupled editor's editable, which the integrator adds to the page after the editor is created.
				domRoot.remove();
				_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );
				parentNode.insertBefore( domRoot, nextSibling );

				const [ buttonView ] = getCopyButtons();

				buttonView.element.click();

				expect( copySpy ).toHaveBeenCalledExactlyOnceWith( root.getChild( 0 ) );
				expect( domRoot.contains( buttonView.element ) ).toBe( true );
			} );

			it( 'should destroy the buttons removed from the editing view', () => {
				_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock><codeBlock language="plaintext">bar</codeBlock>' );

				const [ firstButtonView, secondButtonView ] = getCopyButtons();
				const firstDestroySpy = vi.spyOn( firstButtonView, 'destroy' );
				const secondDestroySpy = vi.spyOn( secondButtonView, 'destroy' );

				model.change( writer => writer.remove( root.getChild( 0 ) ) );

				expect( firstDestroySpy ).toHaveBeenCalledOnce();
				expect( secondDestroySpy ).not.toHaveBeenCalled();
				expect( getCopyButtons() ).toEqual( [ secondButtonView ] );
			} );

			it( 'should pass the keystrokes pressed on a button to the editor keystrokes', () => {
				const keystrokeSpy = vi.fn();

				editor.keystrokes.set( 'Alt+F10', keystrokeSpy, { priority: 'highest' } );
				_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

				const [ buttonView ] = getCopyButtons();

				buttonView.element.dispatchEvent( createAltF10KeydownEvent() );

				expect( keystrokeSpy ).toHaveBeenCalledOnce();
			} );

			it( 'should not pass the Tab key pressed on a button to the editor keystrokes, so it moves the focus on', () => {
				const keystrokeSpy = vi.fn();

				editor.keystrokes.set( 'Tab', keystrokeSpy, { priority: 'highest' } );
				editor.keystrokes.set( 'Shift+Tab', keystrokeSpy, { priority: 'highest' } );
				_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

				const [ buttonView ] = getCopyButtons();

				buttonView.element.dispatchEvent( createKeydownEvent( keyCodes.tab ) );
				buttonView.element.dispatchEvent( createKeydownEvent( keyCodes.tab, { shiftKey: true } ) );

				expect( keystrokeSpy ).not.toHaveBeenCalled();
			} );

			it( 'should stop passing the keystrokes of a button to the editor keystrokes when the button is destroyed', () => {
				const keystrokeSpy = vi.fn();

				editor.keystrokes.set( 'Alt+F10', keystrokeSpy, { priority: 'highest' } );
				_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

				const [ buttonView ] = getCopyButtons();
				const { element } = buttonView;

				model.change( writer => writer.remove( root.getChild( 0 ) ) );
				element.dispatchEvent( createAltF10KeydownEvent() );

				expect( keystrokeSpy ).not.toHaveBeenCalled();
			} );

			it( 'should destroy all buttons and clear the feedback timeout when the plugin is destroyed', async () => {
				vi.useFakeTimers();

				_setModelData( model, '<codeBlock language="plaintext">foo</codeBlock>' );

				const copySpy = vi.spyOn( editor.plugins.get( 'CodeBlockEditing' ), 'copyCodeBlock' );
				const [ buttonView ] = getCopyButtons();
				const destroySpy = vi.spyOn( buttonView, 'destroy' );

				buttonView.fire( 'execute' );
				await copySpy.mock.results[ 0 ].value;

				const plugin = editor.plugins.get( CodeBlockUI );
				const { timeoutId } = plugin._copyFeedback;
				const clearTimeoutSpy = vi.spyOn( globalThis, 'clearTimeout' );

				plugin.destroy();

				expect( destroySpy ).toHaveBeenCalledOnce();
				expect( getCopyButtons() ).toHaveLength( 0 );
				expect( plugin._copyFeedback ).toBeNull();
				expect( clearTimeoutSpy ).toHaveBeenCalledWith( timeoutId );
			} );
		} );

		describe( 'config.codeBlock.copyButton', () => {
			let customEditor, customElement;

			async function createEditor( codeBlockConfig ) {
				customElement = document.createElement( 'div' );
				document.body.appendChild( customElement );

				customEditor = await ClassicTestEditor.create( customElement, {
					plugins: [ CodeBlockEditing, CodeBlockUI, Paragraph ],
					codeBlock: codeBlockConfig
				} );
			}

			function getCustomDomCopyButtonWrappers() {
				return customEditor.editing.view.getDomRoot().querySelectorAll( 'pre > .ck-code-block-copy-button' );
			}

			afterEach( async () => {
				customElement.remove();
				await customEditor.destroy();
			} );

			it( 'should not render the button when copyButton is false, and keep data-copyable in the data', async () => {
				await createEditor( { copyButton: false } );

				_setModelData( customEditor.model,
					'<codeBlock language="plaintext">foo</codeBlock><codeBlock copyable="false" language="plaintext">bar</codeBlock>'
				);

				expect( getCustomDomCopyButtonWrappers() ).toHaveLength( 0 );
				expect( customEditor.getData() ).toBe(
					'<pre><code class="language-plaintext">foo</code></pre>' +
					'<pre data-copyable="false"><code class="language-plaintext">bar</code></pre>'
				);
			} );
		} );

		describe( 'labelVisibility', () => {
			let customElement, customEditor;

			async function createEditor( codeBlockConfig ) {
				customElement = document.createElement( 'div' );
				document.body.appendChild( customElement );

				customEditor = await ClassicTestEditor.create( customElement, {
					plugins: [ CodeBlockEditing, CodeBlockUI, Paragraph ],
					codeBlock: codeBlockConfig
				} );

				customEditor.editing.view.document.isFocused = true;
			}

			function getViewPreElements() {
				return Array.from( customEditor.editing.view.document.getRoot().getChildren() );
			}

			function getLabelOpacity( viewPreElement ) {
				const domPreElement = customEditor.editing.view.domConverter.mapViewToDom( viewPreElement );

				return window.getComputedStyle( domPreElement, '::after' ).opacity;
			}

			afterEach( async () => {
				customElement.remove();
				await customEditor.destroy();
			} );

			it( 'should mark all code blocks to show their labels on hover by default, also without the copy button', async () => {
				await createEditor( {} );

				_setModelData( customEditor.model,
					'<codeBlock language="plaintext">foo</codeBlock><codeBlock copyable="false" language="plaintext">bar</codeBlock>'
				);

				expect( getViewPreElements().map( viewPreElement => viewPreElement.hasClass( 'ck-code-block_label-on-hover' ) ) )
					.toEqual( [ true, true ] );
			} );

			it( 'should mark the code blocks to show their labels on hover when copyButton is false', async () => {
				await createEditor( { copyButton: false } );

				_setModelData( customEditor.model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

				const [ viewPreElement ] = getViewPreElements();

				expect( viewPreElement.hasClass( 'ck-code-block_label-on-hover' ) ).toBe( true );
				expect( viewPreElement.hasClass( 'ck-code-block_selected' ) ).toBe( true );
			} );

			it( 'should keep the mark when the language changes', async () => {
				await createEditor( {} );

				_setModelData( customEditor.model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );
				customEditor.execute( 'codeBlock', { language: 'css', forceValue: true } );

				expect( customEditor.getData() ).toBe( '<pre><code class="language-css">foo</code></pre>' );
				expect( getViewPreElements()[ 0 ].hasClass( 'ck-code-block_label-on-hover' ) ).toBe( true );
			} );

			it( 'should not change the editing view of the code blocks when set to "always" and copyButton is false', async () => {
				await createEditor( { labelVisibility: 'always', copyButton: false } );

				_setModelData( customEditor.model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

				expect( _getViewData( customEditor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre data-language="Plain text" spellcheck="false"><code class="language-plaintext">foo</code></pre>'
				);
			} );

			it( 'should hide the label of a code block that is not hovered and has no selection, only when set to "hover"', async () => {
				await createEditor( {} );

				_setModelData( customEditor.model,
					'<paragraph>[]foo</paragraph>' +
					'<codeBlock language="plaintext">bar</codeBlock>' +
					'<codeBlock language="plaintext">baz</codeBlock>'
				);

				const [ , notSelected ] = getViewPreElements();

				customEditor.model.change( writer => writer.setSelection( customEditor.model.document.getRoot().getChild( 2 ), 0 ) );

				const selected = getViewPreElements()[ 2 ];

				expect( getLabelOpacity( notSelected ) ).toBe( '0' );
				expect( getLabelOpacity( selected ) ).toBe( '1' );
			} );

			it( 'should show the label of a code block that is not hovered and has no selection when set to "always"', async () => {
				await createEditor( { labelVisibility: 'always' } );

				_setModelData( customEditor.model, '<paragraph>[]foo</paragraph><codeBlock language="plaintext">bar</codeBlock>' );

				expect( getLabelOpacity( getViewPreElements()[ 1 ] ) ).toBe( '1' );
			} );
		} );

		function createAltF10KeydownEvent() {
			return createKeydownEvent( keyCodes.f10, { altKey: true } );
		}

		function createKeydownEvent( keyCode, options = {} ) {
			const domEvent = new KeyboardEvent( 'keydown', options );

			// The browsers ignore the `keyCode` passed to the constructor.
			Object.defineProperty( domEvent, 'keyCode', { value: keyCode } );

			return domEvent;
		}

		function getCopyButtons() {
			return Array.from( editor.plugins.get( CodeBlockUI )._copyButtonViews );
		}

		function getDomCopyButtonWrapper( index ) {
			const domPre = editor.editing.view.getDomRoot().querySelectorAll( 'pre' )[ index ];

			return domPre.querySelector( '.ck-code-block-copy-button' );
		}
	} );

	function testLanguagesList() {
		it( 'corresponds to the config', () => {
			expect( languagesListView.items
				.map( item => {
					const { label, withText } = item.children.first;

					return { label, withText };
				} ) )
				.toEqual( [
					{
						label: 'Plain text',
						withText: true
					},
					{
						label: 'C',
						withText: true
					},
					{
						label: 'C#',
						withText: true
					},
					{
						label: 'C++',
						withText: true
					},
					{
						label: 'CSS',
						withText: true
					},
					{
						label: 'Diff',
						withText: true
					},
					{
						label: 'Go',
						withText: true
					},
					{
						label: 'HTML',
						withText: true
					},
					{
						label: 'Java',
						withText: true
					},
					{
						label: 'JavaScript',
						withText: true
					},
					{
						label: 'PHP',
						withText: true
					},
					{
						label: 'Python',
						withText: true
					},
					{
						label: 'Ruby',
						withText: true
					},
					{
						label: 'TypeScript',
						withText: true
					},
					{
						label: 'XML',
						withText: true
					}
				] );
		} );

		it( 'sets item\'s #isOn depending on the value of the CodeBlockCommand', () => {
			expect( languagesListView.items.get( 2 ).children.first.isOn ).toBe( false );

			command.value = 'cs';
			expect( languagesListView.items.get( 2 ).children.first.isOn ).toBe( true );
		} );

		it( 'should have properties set', () => {
			expect( languagesListView.element.role ).toBe( 'menu' );
			expect( languagesListView.element.ariaLabel ).toBe( 'Insert code block' );
		} );

		it( 'executes the command when executed one of the available language buttons from the list', () => {
			const executeSpy = vi.spyOn( editor, 'execute' ).mockImplementation( () => {} );
			const focusSpy = vi.spyOn( editor.editing.view, 'focus' ).mockImplementation( () => {} );
			const cSharpButton = languagesListView.items.get( 2 ).children.first;

			expect( cSharpButton.label ).toBe( 'C#' );
			cSharpButton.fire( 'execute' );

			expect( executeSpy ).toHaveBeenCalledOnce();
			expect( focusSpy ).toHaveBeenCalledOnce();
			expect( executeSpy ).toHaveBeenCalledWith( 'codeBlock', {
				language: 'cs',
				forceValue: true
			} );
		} );
	}
} );
