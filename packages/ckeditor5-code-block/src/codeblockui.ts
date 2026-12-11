/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module code-block/codeblockui
 */

import { Plugin } from '@ckeditor/ckeditor5-core';
import { Collection, keyCodes } from '@ckeditor/ckeditor5-utils';
import type {
	DowncastAttributeEvent,
	DowncastConversionApi,
	DowncastInsertEvent,
	ModelElement,
	ViewDowncastWriter,
	ViewUIElement
} from '@ckeditor/ckeditor5-engine';
import {
	UIModel,
	ButtonView,
	SplitButtonView,
	createDropdown,
	addListToDropdown,
	MenuBarMenuListItemButtonView,
	MenuBarMenuListView,
	MenuBarMenuView,
	MenuBarMenuListItemView,
	type ListDropdownButtonDefinition
} from '@ckeditor/ckeditor5-ui';
import { IconCheck, IconCodeBlock, IconCopy } from '@ckeditor/ckeditor5-icons';

import { getNormalizedAndLocalizedLanguageDefinitions, highlightSelectedCodeBlocks } from './utils.js';

import type { CodeBlockLanguageDefinition } from './codeblockconfig.js';
import { type CodeBlockCommand } from './codeblockcommand.js';

/**
 * How long the copy button shows that the copying succeeded or failed, in milliseconds.
 */
const COPY_FEEDBACK_DURATION = 2000;

/**
 * The code block UI plugin.
 *
 * Introduces the `'codeBlock'` dropdown and the copy button displayed in code blocks
 * (see {@link module:code-block/codeblockconfig~CodeBlockConfig#copyButton}). It also shows the language label and
 * the copy button only on hover (see {@link module:code-block/codeblockconfig~CodeBlockConfig#labelVisibility}).
 */
export class CodeBlockUI extends Plugin {
	/**
	 * The copy buttons rendered in the editing view. The buttons removed from the DOM are destroyed
	 * after the next render of the editing view.
	 */
	private _copyButtonViews = new Set<ButtonView>();

	/**
	 * The copy button that currently shows whether the copying succeeded, with the timeout that restores it.
	 * Only one button shows the feedback at a time.
	 */
	private _copyFeedback: { buttonView: ButtonView; timeoutId: ReturnType<typeof setTimeout> } | null = null;

	/**
	 * @inheritDoc
	 */
	public static get pluginName() {
		return 'CodeBlockUI' as const;
	}

	/**
	 * @inheritDoc
	 */
	public static override get isOfficialPlugin(): true {
		return true;
	}

	/**
	 * @inheritDoc
	 */
	public init(): void {
		const editor = this.editor;
		const t = editor.t;
		const componentFactory = editor.ui.componentFactory;
		const normalizedLanguageDefs = getNormalizedAndLocalizedLanguageDefinitions( editor );
		const itemDefinitions = this._getLanguageListItemDefinitions( normalizedLanguageDefs );
		const command: CodeBlockCommand = editor.commands.get( 'codeBlock' )!;

		componentFactory.add( 'codeBlock', locale => {
			const dropdownView = createDropdown( locale, SplitButtonView );
			const splitButtonView = dropdownView.buttonView;
			const accessibleLabel = t( 'Insert code block' );

			splitButtonView.set( {
				label: accessibleLabel,
				tooltip: true,
				icon: IconCodeBlock,
				isToggleable: true
			} );

			splitButtonView.bind( 'isOn' ).to( command, 'value', value => !!value );

			splitButtonView.on( 'execute', () => {
				editor.execute( 'codeBlock', {
					usePreviousLanguageChoice: true
				} );

				editor.editing.view.focus();
			} );

			dropdownView.on( 'execute', evt => {
				editor.execute( 'codeBlock', {
					language: ( evt.source as any )._codeBlockLanguage,
					forceValue: true
				} );

				editor.editing.view.focus();
			} );

			dropdownView.class = 'ck-code-block-dropdown';
			dropdownView.bind( 'isEnabled' ).to( command );

			addListToDropdown( dropdownView, itemDefinitions, {
				role: 'menu',
				ariaLabel: accessibleLabel
			} );

			return dropdownView;
		} );

		componentFactory.add( 'menuBar:codeBlock', locale => {
			const menuView = new MenuBarMenuView( locale );

			menuView.buttonView.set( {
				role: 'menuitem',
				label: t( 'Code block' ),
				icon: IconCodeBlock
			} );

			menuView.bind( 'isEnabled' ).to( command );

			const listView = new MenuBarMenuListView( locale );

			listView.set( {
				ariaLabel: t( 'Insert code block' )
			} );

			for ( const definition of itemDefinitions ) {
				const listItemView = new MenuBarMenuListItemView( locale, menuView );
				const buttonView = new MenuBarMenuListItemButtonView( locale );

				buttonView.bind( ...Object.keys( definition.model ) as Array<keyof MenuBarMenuListItemButtonView> ).to( definition.model );
				buttonView.set( {
					isToggleable: true,
					role: 'menuitemcheckbox'
				} );

				buttonView.delegate( 'execute' ).to( menuView );

				buttonView.on( 'execute', () => {
					editor.execute( 'codeBlock', {
						language: definition.model._codeBlockLanguage as string,
						forceValue: command.value == definition.model._codeBlockLanguage ? false : true
					} );

					editor.editing.view.focus();
				} );

				listItemView.children.add( buttonView );
				listView.items.add( listItemView );
			}

			menuView.panelView.children.add( listView );

			return menuView;
		} );

		this._initCopyButton();
		this._initLabelVisibility();
	}

	/**
	 * @inheritDoc
	 */
	public override destroy(): void {
		super.destroy();

		this._restoreCopyButton();

		for ( const buttonView of this._copyButtonViews ) {
			buttonView.destroy();
		}

		this._copyButtonViews.clear();
	}

	/**
	 * Renders the copy button in the code blocks of the editing view, unless disabled by the configuration.
	 */
	private _initCopyButton(): void {
		const { editing, config } = this.editor;
		const { downcastDispatcher, view } = editing;

		const updateCopyButton = ( codeBlock: ModelElement, { writer, mapper }: DowncastConversionApi ) => {
			const viewPreElement = mapper.toViewElement( codeBlock )?.parent;
			const isVisible = codeBlock.getAttribute( 'copyable' ) !== false;

			if ( !viewPreElement || !viewPreElement.is( 'element', 'pre' ) ) {
				return;
			}

			const viewCopyButtonElement = Array.from( viewPreElement.getChildren() ).find( child => {
				return child.is( 'uiElement' ) && child.hasClass( 'ck-code-block-copy-button' );
			} );

			if ( viewCopyButtonElement && !isVisible ) {
				writer.remove( viewCopyButtonElement );
			} else if ( !viewCopyButtonElement && isVisible ) {
				// The button goes before the `<code>` element. After it, it would keep the mapper from mapping the position after
				// the code block outside of the `<pre>` element, and removing the code block would throw.
				writer.insert( writer.createPositionAt( viewPreElement, 0 ), this._createViewCopyButton( writer, codeBlock ) );
			}
		};

		if ( !config.get( 'codeBlock.copyButton' ) ) {
			return;
		}

		downcastDispatcher.on<DowncastInsertEvent<ModelElement>>( 'insert:codeBlock', ( evt, { item }, conversionApi ) => {
			updateCopyButton( item, conversionApi );
		}, { priority: 'low' } );

		downcastDispatcher.on<DowncastAttributeEvent<ModelElement>>(
			'attribute:copyable:codeBlock',
			( evt, { item }, conversionApi ) => {
				if ( conversionApi.consumable.consume( item, evt.name ) ) {
					updateCopyButton( item, conversionApi );
				}
			}
		);

		// Destroy the buttons that are no longer in the editing roots, for example, because their code block was removed.
		// The roots themselves do not need to be in the document: an editable may be added to the page after it was rendered.
		this.listenTo( view, 'render', () => {
			const domRoots = Array.from( view.domRoots.values() );

			for ( const buttonView of this._copyButtonViews ) {
				if ( domRoots.some( domRoot => domRoot.contains( buttonView.element ) ) ) {
					continue;
				}

				if ( this._copyFeedback?.buttonView === buttonView ) {
					this._restoreCopyButton();
				}

				buttonView.destroy();
				this._copyButtonViews.delete( buttonView );
			}
		}, { priority: 'lowest' } );
	}

	/**
	 * Marks the code blocks of the editing view whose language label and copy button show only on hover,
	 * unless the configuration makes them show all the time.
	 */
	private _initLabelVisibility(): void {
		const { editing, config } = this.editor;

		if ( config.get( 'codeBlock.labelVisibility' ) !== 'hover' ) {
			return;
		}

		editing.downcastDispatcher.on<DowncastInsertEvent<ModelElement>>( 'insert:codeBlock', ( evt, { item }, { writer, mapper } ) => {
			const viewPreElement = mapper.toViewElement( item )?.parent;

			if ( viewPreElement && viewPreElement.is( 'element', 'pre' ) ) {
				writer.addClass( 'ck-code-block_label-on-hover', viewPreElement );
			}
		}, { priority: 'low' } );

		// Without the class, a user who types in a code block with the keyboard would not see its label.
		highlightSelectedCodeBlocks( this.editor, 'ck-code-block_selected' );
	}

	/**
	 * Creates the editing view UI element with the button that copies a code block.
	 */
	private _createViewCopyButton( writer: ViewDowncastWriter, codeBlock: ModelElement ): ViewUIElement {
		const createButtonView = () => this._createCopyButtonView( codeBlock );

		return writer.createUIElement( 'div', {
			class: 'ck ck-reset_all ck-code-block-copy-button',
			contenteditable: 'false',
			// The editing view must not handle the events of the button, for example, move the selection on click.
			'data-cke-ignore-events': 'true'
		}, function( domDocument ) {
			const domElement = this.toDomElement( domDocument );

			domElement.appendChild( createButtonView().element! );

			return domElement;
		} );
	}

	/**
	 * Creates the button that copies a code block.
	 */
	private _createCopyButtonView( codeBlock: ModelElement ): ButtonView {
		const { editor } = this;
		const { locale, plugins } = editor;
		const { t } = locale;
		const codeBlockEditing = plugins.get( 'CodeBlockEditing' );
		const buttonView = new ButtonView( locale );

		buttonView.set( {
			label: t( 'Copy code' ),
			icon: IconCopy,
			tooltip: true
		} );

		// In the read-only mode, the content cannot be edited, so the Tab key moves the focus to the copy buttons. Otherwise,
		// the buttons would be focused between the content, and the Tab key indents the code in code blocks.
		buttonView.bind( 'tabindex' ).to( editor, 'isReadOnly', isReadOnly => isReadOnly ? 0 : -1 );

		// The button does not use the `'copyCodeBlock'` command, because the command copies the code block with the selection,
		// and the button copies its own code block wherever the selection is.
		buttonView.on( 'execute', () => {
			const copying = codeBlockEditing.copyCodeBlock( codeBlock );

			if ( copying ) {
				copying.then(
					() => this._showCopyFeedback( buttonView, {
						label: t( 'Copied' ),
						icon: IconCheck,
						className: 'ck-code-block-copy-button__button_copied'
					} ),
					() => this._showCopyFeedback( buttonView, { label: t( 'Could not copy code' ), icon: IconCopy } )
				);
			}
		} );

		buttonView.render();

		// Clicking the button must not move the focus out of the editable, so the user can keep typing. Pressing the button
		// with the keyboard in the read-only mode keeps the focus on it.
		buttonView.element!.addEventListener( 'mousedown', domEvent => domEvent.preventDefault() );

		// The editing view ignores the events of the button, so pass its keystrokes, for example, the one that moves the focus
		// to the toolbar, to the editor keystrokes. Except for Tab, which moves the focus between the buttons in the read-only mode,
		// and which editor keystrokes, for example, the one that focuses the link toolbar, would take over.
		buttonView.listenTo( buttonView.element!, 'keydown', ( evt, domEvent ) => {
			if ( domEvent.keyCode != keyCodes.tab ) {
				editor.keystrokes.press( domEvent );
			}
		} );

		this._copyButtonViews.add( buttonView );

		return buttonView;
	}

	/**
	 * Shows on a copy button, and announces, whether the copying succeeded. Restores the button after a while.
	 * The button that showed the previous feedback is restored at once.
	 *
	 * @param buttonView The copy button.
	 * @param options.label The label, shown in the tooltip and announced.
	 * @param options.icon The icon.
	 * @param options.className An optional CSS class of the button, for example, to color the icon.
	 */
	private _showCopyFeedback(
		buttonView: ButtonView,
		{ label, icon, className }: { label: string; icon: string; className?: string }
	): void {
		const { ariaLiveAnnouncer } = this.editor.ui;

		// The copying may finish after the button was destroyed.
		if ( !this._copyButtonViews.has( buttonView ) ) {
			return;
		}

		this._restoreCopyButton();

		buttonView.set( { label, icon, class: className } );
		ariaLiveAnnouncer.announce( label );

		this._copyFeedback = {
			buttonView,
			timeoutId: setTimeout( () => this._restoreCopyButton(), COPY_FEEDBACK_DURATION )
		};
	}

	/**
	 * Restores the label and the icon of the copy button that shows the feedback, if any.
	 */
	private _restoreCopyButton(): void {
		const { t } = this.editor.locale;

		if ( !this._copyFeedback ) {
			return;
		}

		const { buttonView, timeoutId } = this._copyFeedback;

		clearTimeout( timeoutId );
		buttonView.set( { label: t( 'Copy code' ), icon: IconCopy, class: undefined } );

		this._copyFeedback = null;
	}

	/**
	 * A helper returning a collection of the `codeBlock` dropdown items representing languages
	 * available for the user to choose from.
	 */
	private _getLanguageListItemDefinitions(
		normalizedLanguageDefs: Array<CodeBlockLanguageDefinition>
	): Collection<ListDropdownButtonDefinition> {
		const editor = this.editor;
		const command: CodeBlockCommand = editor.commands.get( 'codeBlock' )!;
		const itemDefinitions = new Collection<ListDropdownButtonDefinition>();

		for ( const languageDef of normalizedLanguageDefs ) {
			const definition: ListDropdownButtonDefinition = {
				type: 'button',
				model: new UIModel( {
					_codeBlockLanguage: languageDef.language,
					label: languageDef.label,
					role: 'menuitemradio',
					withText: true
				} )
			};

			definition.model.bind( 'isOn' ).to( command, 'value', value => {
				return value === definition.model._codeBlockLanguage;
			} );

			itemDefinitions.add( definition );
		}

		return itemDefinitions;
	}
}
