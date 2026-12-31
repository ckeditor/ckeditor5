/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module ui/editorui/editorui
 */

import { ComponentFactory } from '../componentfactory.js';
import { OverlayHost } from '../overlayhost.js';
import { TooltipManager } from '../tooltipmanager.js';
import { PoweredBy } from './poweredby.js';
import { EvaluationBadge } from './evaluationbadge.js';
import { AriaLiveAnnouncer } from '../arialiveannouncer.js';

import { type EditorUIView } from './editoruiview.js';
import { type ToolbarView } from '../toolbar/toolbarview.js';
import type { View, UIViewRenderEvent } from '../view.js';

import {
	ObservableMixin,
	DomEmitterMixin,
	global,
	isVisible,
	getOverlayMountRoot,
	logWarning,
	FocusTracker,
	ShadowRootRegistry,
	getVisualViewportOffset,
	getWindow,
	isHtmlElement,
	type EventInfo,
	type CollectionAddEvent,
	type CollectionRemoveEvent,
	type ObservableSetEvent,
	type ShadowRootRegistryAddEvent,
	type ShadowRootRegistryChangeEventRootsEvent,
	type DomEmitter,
	type ObservableMixinConstructor
} from '@ckeditor/ckeditor5-utils';

import type { Editor, ElementApi, ViewportOffsetConfig } from '@ckeditor/ckeditor5-core';
import type { ViewDocumentLayoutChangedEvent, ViewScrollToTheSelectionEvent } from '@ckeditor/ckeditor5-engine';
import type {
	MenuBarView,
	MenuBarConfigAddedGroup,
	MenuBarConfigAddedItem,
	MenuBarConfigAddedMenu
} from '../menubar/menubarview.js';
import { normalizeMenuBarConfig } from '../menubar/utils.js';

const EditorUIBase: ObservableMixinConstructor = /* #__PURE__ */ ObservableMixin();

/**
 * A class providing the minimal interface that is required to successfully bootstrap any editor UI.
 */
export abstract class EditorUI extends EditorUIBase {
	/**
	 * The editor that the UI belongs to.
	 */
	public readonly editor: Editor;

	/**
	 * An instance of the {@link module:ui/componentfactory~ComponentFactory}, a registry used by plugins
	 * to register factories of specific UI components.
	 */
	public readonly componentFactory: ComponentFactory;

	/**
	 * Stores the information about the editor UI focus and propagates it so various plugins and components
	 * are unified as a focus group.
	 */
	public readonly focusTracker: FocusTracker;

	/**
	 * Manages the tooltips displayed on mouseover and focus across the UI.
	 */
	public readonly tooltipManager: TooltipManager;

	/**
	 * A helper that enables the "powered by" feature in the editor and renders a link to the project's webpage.
	 */
	public readonly poweredBy: PoweredBy;

	/**
	 * A helper that enables the "evaluation badge" feature in the editor.
	 */
	public readonly evaluationBadge: EvaluationBadge;

	/**
	 * A helper that manages the content of an `aria-live` regions used by editor features to announce status changes
	 * to screen readers.
	 */
	public readonly ariaLiveAnnouncer: AriaLiveAnnouncer;

	/**
	 * Indicates the UI is ready. Set `true` after {@link #event:ready} event is fired.
	 *
	 * @readonly
	 * @default false
	 */
	public isReady: boolean = false;

	public abstract get view(): EditorUIView;

	/**
	 * Stores viewport offsets from every direction.
	 *
	 * Viewport offset can be used to constrain balloons or other UI elements into an element smaller than the viewport.
	 * This can be useful if there are any other absolutely positioned elements that may interfere with editor UI.
	 *
	 * Example `editor.ui.viewportOffset` returns:
	 *
	 * ```js
	 * {
	 * 	top: 50,
	 * 	right: 50,
	 * 	bottom: 50,
	 * 	left: 50,
	 * 	visualTop: 50
	 * }
	 * ```
	 *
	 * This property can be overriden after editor already being initialized:
	 *
	 * ```js
	 * editor.ui.viewportOffset = {
	 * 	top: 100,
	 * 	right: 0,
	 * 	bottom: 0,
	 * 	left: 0
	 * };
	 * ```
	 *
	 * @observable
	 */
	public declare viewportOffset: ViewportOffset;

	/**
	 * Tracks the event roots of the DOM elements used by the editor UI (editables, toolbars, menu bar): the shadow
	 * roots hosting them and the documents they are connected to.
	 *
	 * Features that need the DOM events which do not cross a shadow boundary – `scroll`, `mouseenter`,
	 * `mouseleave` – attach them to `document` and every tracked root with
	 * {@link module:utils/dom/shadowrootregistry~listenToEventRoots `listenToEventRoots()`}, or to the shadow roots
	 * only with {@link module:utils/dom/shadowrootregistry~listenToShadowRoots `listenToShadowRoots()`}. A feature
	 * that has a node in hand wants a shadow-aware helper instead, such as
	 * {@link module:utils/dom/geteventroots~getEventRoots `getEventRoots()`} or
	 * {@link module:utils/dom/getshadowroots~getShadowRoots `getShadowRoots()`}.
	 */
	public readonly shadowRootRegistry: ShadowRootRegistry = new ShadowRootRegistry();

	/**
	 * Hosts the editor's floating UI: keeps the {@link module:ui/editorui/editoruiview~EditorUIView#body body
	 * collection} mounted in the target resolved by {@link #_getBodyCollectionMountTarget} and registers it
	 * with the shared tooltip manager. Created once the editor is {@link #isReady ready} – the view does not
	 * exist earlier.
	 */
	private _overlayHost: OverlayHost | null = null;

	/**
	 * Stores all editable elements used by the editor instance.
	 */
	private _editableElementsMap = new Map<string, HTMLElement>();

	/**
	 * All available & focusable toolbars.
	 */
	private _focusableToolbarDefinitions: Array<FocusableToolbarDefinition> = [];

	/**
	 * All additional menu bar items, groups or menus that have their default location defined.
	 */
	private _extraMenuBarElements: Array<MenuBarConfigAddedItem | MenuBarConfigAddedGroup | MenuBarConfigAddedMenu> = [];

	/**
	 * The last focused element to which focus should return on `Esc` press.
	 */
	private _lastFocusedForeignElement: HTMLElement | null = null;

	/**
	 * The DOM emitter instance used for visual viewport watching.
	 */
	private _domEmitter?: DomEmitter;

	/**
	 * The window of the first element the editor was created on, returned by {@link #domWindow}. `undefined` when
	 * the editor was created without an element.
	 */
	private declare readonly _domWindow: ( Window & typeof globalThis ) | undefined;

	/**
	 * Creates an instance of the editor UI class.
	 *
	 * @param editor The editor instance.
	 */
	constructor( editor: Editor ) {
		super();

		const editingView = editor.editing.view;

		this.editor = editor;

		// Not enumerable, like `Rect#_source`: code that walks the properties of an object, for example a deep equality
		// check in tests, must not reach a whole window object through `editor.ui`.
		Object.defineProperty( this, '_domWindow', { value: getEditorWindow( editor ), enumerable: false } );

		this.componentFactory = new ComponentFactory( editor );
		this.focusTracker = new FocusTracker();

		this.tooltipManager = TooltipManager.for( editor.locale );
		this.poweredBy = new PoweredBy( editor );
		this.evaluationBadge = new EvaluationBadge( editor );
		this.ariaLiveAnnouncer = new AriaLiveAnnouncer( editor );

		this._initViewportOffset( this._readViewportOffsetFromConfig() );

		warnIfShadowRootUsedWithoutOverlayContainer( this );
		warnIfEditableInAnotherWindow( this );

		this.once<EditorUIReadyEvent>( 'ready', () => {
			warnIfConfiguredOverlayContainerDetached( editor );

			// Delegate hosting of the floating UI to the overlay host: it keeps the body collection mounted in
			// the target resolved by #_getBodyCollectionMountTarget (re-syncing on every #update and whenever a
			// view is added to the collection) and lets the shared tooltip manager host tooltips there, pinned
			// into the tree the hovered UI (editables, toolbar, menu bar) lives in.
			this._overlayHost = new OverlayHost( editor.locale, {
				bodyCollection: this.view.body,
				shadowRootRegistry: this.shadowRootRegistry,
				tooltipManager: this.tooltipManager,
				resolveMountTarget: () => this._getBodyCollectionMountTarget(),
				updateEmitter: this
			} );

			this._bindBodyCollectionWatchers();
			this._overlayHost.sync();

			this.isReady = true;
		} );

		// Informs UI components that should be refreshed after layout change.
		this.listenTo<ViewDocumentLayoutChangedEvent>( editingView.document, 'layoutChanged', this.update.bind( this ) );
		this.listenTo<ViewScrollToTheSelectionEvent>( editingView, 'scrollToTheSelection', this._handleScrollToTheSelection.bind( this ) );

		this._initFocusTracking();
		this._initVisualViewportSupport();
	}

	/**
	 * The main (outermost) DOM element of the editor UI.
	 *
	 * For example, in {@link module:editor-classic/classiceditor~ClassicEditor} it is a `<div>` which
	 * wraps the editable element and the toolbar. In {@link module:editor-inline/inlineeditor~InlineEditor}
	 * it is the editable element itself (as there is no other wrapper). However, in
	 * {@link module:editor-decoupled/decouplededitor~DecoupledEditor} it is set to `null` because this editor does not
	 * come with a single "main" HTML element (its editable element and toolbar are separate).
	 *
	 * This property can be understood as a shorthand for retrieving the element that a specific editor integration
	 * considers to be its main DOM element.
	 */
	public get element(): HTMLElement | null {
		return null;
	}

	/**
	 * The window the editor UI and its editing roots are rendered in. It is not the global `window` when the editor is
	 * rendered in an iframe or in another window, while the editor code runs in the main window.
	 *
	 * Use it instead of the global `window` to read the viewport of the editor, to scroll it, or to listen to
	 * its `resize` events.
	 *
	 * It is the window of the first element the editor was created on: its
	 * {@link module:core/editor/utils/elementapimixin~ElementApi#sourceElement source element} (for example, the
	 * {@link module:core/editor/editorconfig~EditorConfig#attachTo `config.attachTo`} element), or else the first DOM
	 * element in {@link module:core/editor/editorconfig~EditorConfig#roots `config.roots`}. When the editor was created
	 * without an element, it is the global `window`.
	 *
	 * The window is resolved once, when the editor UI is created, and it does not change, even after the iframe is
	 * removed or the window is closed. So, to render an editor in another window, create it on an element that is
	 * already in that window. An editor created from data, whose UI is inserted into another window afterwards, still
	 * uses the global `window`, and it logs the `ui-editable-in-another-window` warning.
	 *
	 * An editor created without an element, but rendered in another window, overrides this getter in its editor UI
	 * class. The `EditorUI` constructor reads it already, before the fields of the subclass are set, so the override
	 * must resolve the window through {@link #editor}, for example from an element in the editor configuration.
	 * The configuration keeps DOM elements by reference, but not a window object.
	 *
	 * ```ts
	 * class MyEditorUI extends EditorUI {
	 * 	public override get domWindow(): Window & typeof globalThis {
	 * 		return getWindow( this.editor.config.get( 'myEditor.container' ) as HTMLElement );
	 * 	}
	 * }
	 * ```
	 */
	public get domWindow(): Window & typeof globalThis {
		return this._domWindow || global.window;
	}

	/**
	 * Fires the {@link module:ui/editorui/editorui~EditorUI#event:update `update`} event.
	 *
	 * This method should be called when the editor UI (e.g. positions of its balloons) needs to be updated due to
	 * some environmental change which CKEditor 5 is not aware of (e.g. resize of a container in which it is used).
	 */
	public update(): void {
		this.fire<EditorUIUpdateEvent>( 'update' );
	}

	/**
	 * Destroys the UI.
	 */
	public destroy(): void {
		this.stopListening();

		this.focusTracker.destroy();

		// Stop hosting the shared tooltip balloon in this editor's body collection (which also pulls the balloon
		// out before the view is destroyed).
		if ( this._overlayHost ) {
			this._overlayHost.destroy();
			this._overlayHost = null;
		}

		// Release the editor's single reference to the shared tooltip manager (the host borrowed it), so the
		// singleton is destroyed with the last editor.
		this.tooltipManager.release();
		this.poweredBy.destroy();
		this.evaluationBadge.destroy();

		// Clean–up the references to the CKEditor instance stored in the native editable DOM elements.
		for ( const domElement of this._editableElementsMap.values() ) {
			( domElement as any ).ckeditorInstance = null;
			this.editor.keystrokes.stopListening( domElement );
		}

		this.shadowRootRegistry.destroy();

		this._editableElementsMap = new Map();
		this._focusableToolbarDefinitions = [];

		if ( this._domEmitter ) {
			this._domEmitter.stopListening();
		}
	}

	/**
	 * Stores the native DOM editable element used by the editor under a unique name.
	 *
	 * Also, registers the element in the editor to maintain the accessibility of the UI. When the user is editing text in a focusable
	 * editable area, they can use the <kbd>Alt</kbd> + <kbd>F10</kbd> keystroke to navigate over editor toolbars. See {@link #addToolbar}.
	 *
	 * @param rootName The unique name of the editable element.
	 * @param domElement The native DOM editable element.
	 */
	public setEditableElement( rootName: string, domElement: HTMLElement ): void {
		this._editableElementsMap.set( rootName, domElement );

		// Put a reference to the CKEditor instance in the editable native DOM element.
		// It helps 3rd–party software (browser extensions, other libraries) access and recognize
		// CKEditor 5 instances (editing roots) and use their API (there is no global editor
		// instance registry).
		if ( !( domElement as any ).ckeditorInstance ) {
			( domElement as any ).ckeditorInstance = this.editor;
		}

		// Register the element, so it becomes available for Alt+F10 and Esc navigation.
		this.focusTracker.add( domElement );

		// Register editable in the shadow root registry.
		this.shadowRootRegistry.registerNode( domElement );

		const setUpKeystrokeHandler = () => {
			// The editing view of the editor is already listening to keystrokes from DOM roots (see: KeyObserver).
			// Do not duplicate listeners.
			if ( this.editor.editing.view.getDomRoot( rootName ) ) {
				return;
			}

			this.editor.keystrokes.listenTo( domElement );
		};

		// For editable elements set by features after EditorUI is ready (e.g. source editing).
		if ( this.isReady ) {
			setUpKeystrokeHandler();
		}
		// For editable elements set while the editor is being created (e.g. DOM roots).
		else {
			this.once<EditorUIReadyEvent>( 'ready', setUpKeystrokeHandler );
		}
	}

	/**
	 * Removes the editable from the editor UI. Removes all handlers added by {@link #setEditableElement}.
	 *
	 * @param rootName The name of the editable element to remove.
	 */
	public removeEditableElement( rootName: string ): void {
		const domElement = this._editableElementsMap.get( rootName );

		if ( !domElement ) {
			return;
		}

		this._editableElementsMap.delete( rootName );

		this.editor.keystrokes.stopListening( domElement );
		this.focusTracker.remove( domElement );
		this.shadowRootRegistry.unregisterNode( domElement );

		( domElement as any ).ckeditorInstance = null;
	}

	/**
	 * Returns the editable editor element with the given name or null if editable does not exist.
	 *
	 * @param rootName The editable name.
	 */
	public getEditableElement( rootName: string = 'main' ): HTMLElement | undefined {
		return this._editableElementsMap.get( rootName );
	}

	/**
	 * Returns array of names of all editor editable elements.
	 */
	public getEditableElementsNames(): IterableIterator<string> {
		return this._editableElementsMap.keys();
	}

	/**
	 * Adds a toolbar to the editor UI. Used primarily to maintain the accessibility of the UI.
	 *
	 * Focusable toolbars can be accessed (focused) by users by pressing the <kbd>Alt</kbd> + <kbd>F10</kbd> keystroke.
	 * Successive keystroke presses navigate over available toolbars.
	 *
	 * @param toolbarView A instance of the toolbar to be registered.
	 */
	public addToolbar( toolbarView: ToolbarView, options: FocusableToolbarOptions = {} ): void {
		const attach = () => {
			this.focusTracker.add( toolbarView );
			this.editor.keystrokes.listenTo( toolbarView.element! );
			this.shadowRootRegistry.registerNode( toolbarView.element! );
		};

		if ( toolbarView.isRendered ) {
			attach();
		} else {
			toolbarView.once<UIViewRenderEvent>( 'render', attach );
		}

		this._focusableToolbarDefinitions.push( { toolbarView, options } );
	}

	/**
	 * Registers an extra menu bar element, which could be a single item, a group of items, or a menu containing groups.
	 *
	 * ```ts
	 * // Register a new menu bar item.
	 * editor.ui.extendMenuBar( {
	 *   item: 'menuBar:customFunctionButton',
	 *   position: 'after:menuBar:bold'
	 * } );
	 *
	 * // Register a new menu bar group.
	 * editor.ui.extendMenuBar( {
	 *   group: {
	 *     groupId: 'customGroup',
	 *     items: [
	 *       'menuBar:customFunctionButton'
	 *     ]
	 *   },
	 *   position: 'start:help'
	 * } );
	 *
	 * // Register a new menu bar menu.
	 * editor.ui.extendMenuBar( {
	 *   menu: {
	 *     menuId: 'customMenu',
	 *     label: 'customMenu',
	 *     groups: [
	 *       {
	 *         groupId: 'customGroup',
	 *         items: [
	 *           'menuBar:customFunctionButton'
	 *         ]
	 *       }
	 *     ]
	 *   },
	 *   position: 'after:help'
	 * } );
	 * ```
	 */
	public extendMenuBar(
		config: MenuBarConfigAddedItem | MenuBarConfigAddedGroup | MenuBarConfigAddedMenu
	): void {
		this._extraMenuBarElements.push( config );
	}

	/**
	 * Initializes menu bar.
	 */
	public initMenuBar( menuBarView: MenuBarView ): void {
		const menuBarViewElement = menuBarView.element!;

		this.focusTracker.add( menuBarViewElement );
		this.editor.keystrokes.listenTo( menuBarViewElement );
		this.shadowRootRegistry.registerNode( menuBarViewElement );

		const normalizedMenuBarConfig = normalizeMenuBarConfig( this.editor.config.get( 'menuBar' ) || {} );

		menuBarView.fillFromConfig( normalizedMenuBarConfig, this.componentFactory, this._extraMenuBarElements );

		this.editor.keystrokes.set( 'Esc', ( data, cancel ) => {
			if ( !menuBarViewElement.contains( this.editor.ui.focusTracker.focusedElement ) ) {
				return;
			}

			// Bring focus back to where it came from before focusing the toolbar:
			// If it came from outside the engine view (e.g. source editing), move it there.
			if ( this._lastFocusedForeignElement ) {
				this._lastFocusedForeignElement.focus();
				this._lastFocusedForeignElement = null;
			}
			// Else just focus the view editing.
			else {
				this.editor.editing.view.focus();
			}

			cancel();
		} );

		this.editor.keystrokes.set( 'Alt+F9', ( data, cancel ) => {
			// If menu bar is already focused do nothing.
			if ( menuBarViewElement.contains( this.editor.ui.focusTracker.focusedElement ) ) {
				return;
			}

			this._saveLastFocusedForeignElement();

			menuBarView.isFocusBorderEnabled = true;
			menuBarView.focus();
			cancel();
		} );
	}

	/**
	 * Returns viewport offsets object:
	 *
	 * ```js
	 * {
	 * 	top: Number,
	 * 	right: Number,
	 * 	bottom: Number,
	 * 	left: Number
	 * }
	 * ```
	 *
	 * Only top property is currently supported.
	 */
	private _readViewportOffsetFromConfig() {
		const editor = this.editor;
		const viewportOffsetConfig = editor.config.get( 'ui.viewportOffset' );

		if ( viewportOffsetConfig ) {
			return viewportOffsetConfig;
		}

		// Not present in EditorConfig type, because it's legacy. Hence the `as` expression.
		const legacyOffsetConfig = editor.config.get( 'toolbar.viewportTopOffset' ) as number | undefined;

		// Fall back to deprecated toolbar config.
		if ( legacyOffsetConfig ) {
			/**
			 * The {@link module:core/editor/editorconfig~EditorConfig#toolbar `EditorConfig#toolbar.viewportTopOffset`}
			 * property has been deprecated and will be removed in the near future. Please use
			 * {@link module:core/editor/editorconfig~EditorConfig#ui `EditorConfig#ui.viewportOffset`} instead.
			 *
			 * @error editor-ui-deprecated-viewport-offset-config
			 */
			console.warn(
				'editor-ui-deprecated-viewport-offset-config: ' +
				'The `toolbar.vieportTopOffset` configuration option is deprecated. ' +
				'It will be removed from future CKEditor versions. Use `ui.viewportOffset.top` instead.'
			);

			return { top: legacyOffsetConfig };
		}

		// More keys to come in the future.
		return { top: 0 };
	}

	/**
	 * Starts listening for <kbd>Alt</kbd> + <kbd>F10</kbd> and <kbd>Esc</kbd> keystrokes in the context of focusable
	 * {@link #setEditableElement editable elements} and {@link #addToolbar toolbars}
	 * to allow users navigate across the UI.
	 */
	private _initFocusTracking(): void {
		const editor = this.editor;

		let candidateDefinitions: Array<FocusableToolbarDefinition>;

		// Focus the next focusable toolbar on <kbd>Alt</kbd> + <kbd>F10</kbd>.
		editor.keystrokes.set( 'Alt+F10', ( data, cancel ) => {
			this._saveLastFocusedForeignElement();

			const currentFocusedToolbarDefinition = this._getCurrentFocusedToolbarDefinition();

			// * When focusing a toolbar for the first time, set the array of definitions for successive presses of Alt+F10.
			// This ensures, the navigation works always the same and no pair of toolbars takes over
			// (e.g. image and table toolbars when a selected image is inside a cell).
			// * It could be that the focus went to the toolbar by clicking a toolbar item (e.g. a dropdown). In this case,
			// there were no candidates so they must be obtained (https://github.com/ckeditor/ckeditor5/issues/12339).
			if ( !currentFocusedToolbarDefinition || !candidateDefinitions ) {
				candidateDefinitions = this._getFocusableCandidateToolbarDefinitions();
			}

			// In a single Alt+F10 press, check all candidates but if none were focused, don't go any further.
			// This prevents an infinite loop.
			for ( let i = 0; i < candidateDefinitions.length; i++ ) {
				const candidateDefinition = candidateDefinitions.shift()!;

				// Put the first definition to the back of the array. This allows circular navigation over all toolbars
				// on successive presses of Alt+F10.
				candidateDefinitions.push( candidateDefinition );

				// Don't focus the same toolbar again. If you did, this would move focus from the nth focused toolbar item back to the
				// first item as per ToolbarView#focus() if the user navigated inside the toolbar.
				if (
					candidateDefinition !== currentFocusedToolbarDefinition &&
					this._focusFocusableCandidateToolbar( candidateDefinition )
				) {
					// Clean up after a current visible toolbar when switching to the next one.
					if ( currentFocusedToolbarDefinition && currentFocusedToolbarDefinition.options.afterBlur ) {
						currentFocusedToolbarDefinition.options.afterBlur();
					}

					break;
				}
			}

			cancel();
		} );

		// Blur the focused toolbar on <kbd>Esc</kbd> and bring the focus back to its origin.
		editor.keystrokes.set( 'Esc', ( data, cancel ) => {
			const focusedToolbarDef = this._getCurrentFocusedToolbarDefinition();

			if ( !focusedToolbarDef ) {
				return;
			}

			// Bring focus back to where it came from before focusing the toolbar:
			// 1. If it came from outside the engine view (e.g. source editing), move it there.
			if ( this._lastFocusedForeignElement ) {
				this._lastFocusedForeignElement.focus();
				this._lastFocusedForeignElement = null;
			}
			// 2. There are two possibilities left:
			//   2.1. It could be that the focus went from an editable element in the view (root or nested).
			//   2.2. It could be the focus went straight to the toolbar before even focusing the editing area.
			// In either case, just focus the view editing. The focus will land where it belongs.
			else {
				editor.editing.view.focus();
			}

			// Clean up after the toolbar if there is anything to do there.
			if ( focusedToolbarDef.options.afterBlur ) {
				focusedToolbarDef.options.afterBlur();
			}

			cancel();
		} );
	}

	/**
	 * Saves last focused element that doen not belong to editing view to restore focus on `Esc`.
	 */
	private _saveLastFocusedForeignElement() {
		const focusedElement = this.focusTracker.focusedElement as HTMLElement;

		// Focus moved out of a DOM element that
		// * is not a toolbar,
		// * does not belong to the editing view (e.g. source editing).
		if (
			Array.from( this._editableElementsMap.values() ).includes( focusedElement ) &&
			!Array.from( this.editor.editing.view.domRoots.values() ).includes( focusedElement )
		) {
			this._lastFocusedForeignElement = focusedElement;
		}
	}

	/**
	 * Returns definitions of toolbars that could potentially be focused, sorted by their importance for the user.
	 *
	 * Focusable toolbars candidates are either:
	 * * already visible,
	 * * have `beforeFocus()` set in their {@link module:ui/editorui/editorui~FocusableToolbarDefinition definition} that suggests that
	 * they might show up when called. Keep in mind that determining whether a toolbar will show up (and become focusable) is impossible
	 * at this stage because it depends on its implementation, that in turn depends on the editing context (selection).
	 *
	 * **Note**: Contextual toolbars take precedence over regular toolbars.
	 */
	private _getFocusableCandidateToolbarDefinitions(): Array<FocusableToolbarDefinition> {
		const definitions: Array<FocusableToolbarDefinition> = [];

		for ( const toolbarDef of this._focusableToolbarDefinitions ) {
			const { toolbarView, options } = toolbarDef;

			if ( isVisible( toolbarView.element ) || options.beforeFocus ) {
				definitions.push( toolbarDef );
			}
		}

		// Contextual and already visible toolbars have higher priority. If both are true, the toolbar will always focus first.
		// For instance, a selected widget toolbar vs inline editor toolbar: both are visible but the widget toolbar is contextual.
		definitions.sort( ( defA, defB ) => getToolbarDefinitionWeight( defA ) - getToolbarDefinitionWeight( defB ) );

		return definitions;
	}

	/**
	 * Returns a definition of the toolbar that is currently visible and focused (one of its children has focus).
	 *
	 * `null` is returned when no toolbar is currently focused.
	 */
	private _getCurrentFocusedToolbarDefinition(): FocusableToolbarDefinition | null {
		for ( const definition of this._focusableToolbarDefinitions ) {
			if ( definition.toolbarView.element && definition.toolbarView.element.contains( this.focusTracker.focusedElement ) ) {
				return definition;
			}
		}

		return null;
	}

	/**
	 * Focuses a focusable toolbar candidate using its definition.
	 *
	 * @param candidateToolbarDefinition A definition of the toolbar to focus.
	 * @returns `true` when the toolbar candidate was focused. `false` otherwise.
	 */
	private _focusFocusableCandidateToolbar( candidateToolbarDefinition: FocusableToolbarDefinition ): boolean {
		const { toolbarView, options: { beforeFocus } } = candidateToolbarDefinition;

		if ( beforeFocus ) {
			beforeFocus();
		}

		// If it didn't show up after beforeFocus(), it's not focusable at all.
		if ( !isVisible( toolbarView.element ) ) {
			return false;
		}

		toolbarView.focus();

		return true;
	}

	/**
	 * Provides an integration between {@link #viewportOffset} and {@link module:utils/dom/scroll~scrollViewportToShowTarget}.
	 * It allows the UI-agnostic engine method to consider user-configured viewport offsets specific for the integration.
	 *
	 * @param evt The `scrollToTheSelection` event info.
	 * @param data The payload carried by the `scrollToTheSelection` event.
	 */
	private _handleScrollToTheSelection(
		evt: EventInfo<'scrollToTheSelection'>,
		data: ViewScrollToTheSelectionEvent[ 'args' ][ 0 ]
	): void {
		const configuredViewportOffset = {
			top: 0,
			bottom: 0,
			left: 0,
			right: 0,
			...this.viewportOffset
		};

		data.viewportOffset.top += configuredViewportOffset.top;
		data.viewportOffset.bottom += configuredViewportOffset.bottom;
		data.viewportOffset.left += configuredViewportOffset.left;
		data.viewportOffset.right += configuredViewportOffset.right;
	}

	/**
	 * Resolves where the {@link module:ui/editorui/editoruiview~EditorUIView#body body collection} should be
	 * mounted:
	 *
	 * * the {@link module:core/editor/editorconfig~UiConfig#overlayContainer `ui.overlayContainer`}
	 *   configuration, if set;
	 * * otherwise, resolved from the first editing root connected to a document (an editor may span several,
	 *   for example a multi-root editor): the shadow root that root lives in (open or closed) when there is
	 *   one, otherwise `document.body`;
	 * * otherwise `null` – no editing root is connected yet, so the body collection is not attached to the
	 *   DOM before the editor itself is.
	 *
	 * Resolving from the connected editing root on every sync also moves the body collection back out
	 * of a shadow root if the editing root ever leaves it.
	 */
	private _getBodyCollectionMountTarget(): HTMLElement | ShadowRoot | null {
		const configuredTarget = this.editor.config.get( 'ui.overlayContainer' );

		if ( configuredTarget ) {
			return configuredTarget;
		}

		for ( const domRoot of this.editor.editing.view.domRoots.values() ) {
			const mountRoot = getOverlayMountRoot( domRoot );

			if ( mountRoot ) {
				return mountRoot;
			}
		}

		return null;
	}

	/**
	 * Ensures that the focus tracker and the shadow root registry are aware of all views' DOM elements in the
	 * body collection.
	 */
	private _bindBodyCollectionWatchers() {
		const body = this.view.body;

		for ( const view of body ) {
			this.focusTracker.add( view.element! );
			this.shadowRootRegistry.registerNode( view.element! );
		}

		body.on<CollectionAddEvent<View>>( 'add', ( evt, view ) => {
			this.focusTracker.add( view.element! );
			this.shadowRootRegistry.registerNode( view.element! );
		} );

		body.on<CollectionRemoveEvent<View>>( 'remove', ( evt, view ) => {
			this.focusTracker.remove( view.element! );
			this.shadowRootRegistry.unregisterNode( view.element! );
		} );
	}

	/**
	 * Set initial viewport offset and setup visualTop augmentation.
	 */
	private _initViewportOffset( viewportOffsetConfig: ViewportOffsetConfig ) {
		// Augment the viewport offset set from outside the editor with the visualTop property.
		this.on<ObservableSetEvent<ViewportOffset>>( 'set:viewportOffset', ( evt, name, value ) => {
			const visualTop = this._getVisualViewportTopOffset( value );

			// Update only if there is a change in a value, so we do not trigger
			// listeners to the viewportOffset observable.
			if ( value.visualTop !== visualTop ) {
				evt.return = { ...value, visualTop };
			}
		} );

		// Set the initial value after augmenting the setter.
		this.set( 'viewportOffset', viewportOffsetConfig );
	}

	/**
	 * Listen to visual viewport changes and update the viewportOffset with the visualTop property
	 * according to the visible part of it (visual viewport) of the {@link #domWindow window of the editor}.
	 */
	private _initVisualViewportSupport() {
		const visualViewport = this.domWindow.visualViewport;

		if ( !visualViewport ) {
			return;
		}

		const updateViewport = () => {
			const visualTop = this._getVisualViewportTopOffset( this.viewportOffset );

			// Update only if there is a change in a value, so we do not trigger
			// listeners to the viewportOffset observable.
			if ( this.viewportOffset.visualTop !== visualTop ) {
				this.viewportOffset = { ...this.viewportOffset, visualTop };
			}
		};

		// Listen to the changes in the visual viewport to adjust the visualTop of viewport offset.
		this._domEmitter = new ( DomEmitterMixin() )();
		this._domEmitter.listenTo( visualViewport, 'scroll', updateViewport );
		this._domEmitter.listenTo( visualViewport, 'resize', updateViewport );
	}

	/**
	 * Calculate the viewport top offset according to the visible part of it (visual viewport).
	 */
	private _getVisualViewportTopOffset( viewportOffset: { top?: number } ): number {
		const visualViewportOffsetTop = getVisualViewportOffset( this.domWindow ).top;
		const viewportTopOffset = viewportOffset.top || 0;

		return visualViewportOffsetTop > viewportTopOffset ? 0 : viewportTopOffset - visualViewportOffsetTop;
	}
}

/**
 * Fired when the editor UI is ready.
 *
 * Fired before {@link module:engine/controller/datacontroller~DataController#event:ready}.
 *
 * @eventName ~EditorUI#ready
 */
export type EditorUIReadyEvent = {
	name: 'ready';
	args: [];
};

/**
 * Fired whenever the UI (all related components) should be refreshed.
 *
 * **Note:**: The event is fired after each {@link module:engine/view/document~ViewDocument#event:layoutChanged}.
 * It can also be fired manually via the {@link module:ui/editorui/editorui~EditorUI#update} method.
 *
 * @eventName ~EditorUI#update
 */
export type EditorUIUpdateEvent = {
	name: 'update';
	args: [];
};

/**
 * A definition of a focusable toolbar. Used by {@link module:ui/editorui/editorui~EditorUI#addToolbar}.
 */
export interface FocusableToolbarDefinition {

	/**
	 * An instance of a focusable toolbar view.
	 */
	toolbarView: ToolbarView;

	/**
	 * Options of a focusable toolbar view:
	 *
	 * * `isContextual`: Marks the higher priority toolbar. For example when there are 2 visible toolbars,
	 * it allows to distinguish which toolbar should be focused first after the `alt+f10` keystroke
	 * * `beforeFocus`: A callback executed before the `ToolbarView` gains focus upon the `Alt+F10` keystroke.
	 * * `afterBlur`: A callback executed after `ToolbarView` loses focus upon `Esc` keystroke but before
	 * the focus goes back to the `origin`.
	 */
	options: FocusableToolbarOptions;
}

export interface FocusableToolbarOptions {

	/**
	 * Set `true` if the toolbar is attached to the content of the editor. Such toolbar takes
	 * a precedence over other toolbars when a user pressed <kbd>Alt</kbd> + <kbd>F10</kbd>.
	 */
	isContextual?: boolean;

	/**
	 * Specify a callback executed before the toolbar instance DOM element gains focus
	 * upon the <kbd>Alt</kbd> + <kbd>F10</kbd> keystroke.
	 */
	beforeFocus?: () => void;

	/**
	 * Specify a callback executed after the toolbar instance DOM element loses focus upon
	 * <kbd>Esc</kbd> keystroke but before the focus goes back to the {@link ~EditorUI#setEditableElement editable element}.
	 */
	afterBlur?: () => void;
}

export interface ViewportOffset extends ViewportOffsetConfig {

	/**
	 * The top offset of the visual viewport.
	 *
	 * This value is calculated based on the visual viewport position.
	 */
	visualTop?: number;
}

/**
 * Returns a number (weight) for a toolbar definition. Visible toolbars have a higher priority and so do
 * contextual toolbars (displayed in the context of a content, for instance, an image toolbar).
 *
 * A standard invisible toolbar is the heaviest. A visible contextual toolbar is the lightest.
 *
 * @param toolbarDef A toolbar definition to be weighted.
 */
function getToolbarDefinitionWeight( toolbarDef: FocusableToolbarDefinition ): number {
	const { toolbarView, options } = toolbarDef;
	let weight = 10;

	// Prioritize already visible toolbars. They should get focused first.
	if ( isVisible( toolbarView.element ) ) {
		weight--;
	}

	// Prioritize contextual toolbars. They are displayed at the selection.
	if ( options.isContextual ) {
		weight -= 2;
	}

	return weight;
}

/**
 * Warns, when the editor is ready, if a {@link module:core/editor/editorconfig~UiConfig#overlayContainer
 * `ui.overlayContainer`} is configured but is not connected to the document. The overlay layer still mounts
 * into it, but its floating UI (balloons, dialogs, tooltips) will not be visible until the element is inserted
 * into the document.
 *
 * @param editor The editor to read the configuration from.
 */
function warnIfConfiguredOverlayContainerDetached( editor: Editor ): void {
	const configuredContainer = editor.config.get( 'ui.overlayContainer' );

	if ( configuredContainer && !configuredContainer.isConnected ) {
		/**
		 * The element passed as {@link module:core/editor/editorconfig~UiConfig#overlayContainer
		 * `config.ui.overlayContainer`} is not connected to the document. The overlay layer mounts into it
		 * anyway, but its floating UI (balloons, dialogs, tooltips) stays invisible until the element is
		 * inserted into the document.
		 *
		 * Make sure the configured container is attached to the document before creating the editor, or attach
		 * it afterwards.
		 *
		 * @error ui-overlay-container-not-connected
		 * @param {HTMLElement|ShadowRoot} overlayContainer The configured, not connected container.
		 */
		logWarning( 'ui-overlay-container-not-connected', { overlayContainer: configuredContainer } );
	}
}

/**
 * Returns the window of the first element the editor was created on (see {@link ~EditorUI#domWindow}): its source
 * element, or else the first DOM element in `config.roots`, in the configuration order. `undefined` when the editor
 * was created without an element.
 *
 * @param editor The editor to read the elements from.
 */
function getEditorWindow( editor: Editor ): ( Window & typeof globalThis ) | undefined {
	const rootElements = Object.values( editor.config.get( 'roots' ) || {} ).map( rootConfig => rootConfig.element );
	const element = [ ( editor as Partial<ElementApi> ).sourceElement, ...rootElements ].find( isHtmlElement );

	return element && getWindow( element );
}

/**
 * Warns once when an editable element of the editor gets rendered in a different window than
 * {@link ~EditorUI#domWindow}. The editable elements are checked each time the documents and the shadow roots that
 * the editor UI lives in change, for example when an editable element is inserted into an iframe and the editor
 * renders.
 *
 * @param ui The editor UI whose editable elements should be checked.
 */
function warnIfEditableInAnotherWindow( ui: EditorUI ): void {
	const checkEditables = () => {
		const elements = Array.from( ui.getEditableElementsNames(), rootName => ui.getEditableElement( rootName )! )
			.filter( element => {
				// A detached element still belongs to the document that created it, and a document of a removed iframe
				// has no window, so both are skipped. The `getWindow()` helper would return the global window for the latter.
				const elementWindow = element.isConnected && element.ownerDocument.defaultView;

				return elementWindow && elementWindow !== ui.domWindow;
			} );

		if ( elements.length ) {
			/**
			 * An editable element of the editor is rendered in a different window than the editor UI, for example
			 * in an iframe or in a window opened with `window.open()`, while the editor uses the window of the
			 * element it was created on (see {@link module:ui/editorui/editorui~EditorUI#domWindow `EditorUI#domWindow`}).
			 * This window is resolved once, when the editor is created, so the editable elements in other windows
			 * will not work correctly.
			 *
			 * Create the editor on an element that is already in the target window, for example with
			 * {@link module:core/editor/editorconfig~RootConfig#element `config.root.element`}, instead of moving
			 * the editable element of an editor created from data. For the
			 * {@link module:editor-multi-root/multirooteditor~MultiRootEditor multi-root editor}, also pass such
			 * an element when creating an editable for a root added later. All editable elements of an editor must be
			 * in the same window.
			 *
			 * @error ui-editable-in-another-window
			 * @param {Array.<HTMLElement>} elements The editable elements rendered in another window.
			 */
			logWarning( 'ui-editable-in-another-window', { elements } );

			ui.stopListening( ui.shadowRootRegistry, 'changeEventRoots', checkEditables );
		}
	};

	ui.listenTo<ShadowRootRegistryChangeEventRootsEvent>( ui.shadowRootRegistry, 'changeEventRoots', checkEditables );
}

/**
 * Warns as soon as the {@link ~EditorUI#shadowRootRegistry shadow root registry} starts tracking the first shadow
 * root (i.e. the editor UI turns out to live in shadow DOM) while no
 * {@link module:core/editor/editorconfig~UiConfig#overlayContainer `ui.overlayContainer`} is configured.
 *
 * @param ui The editor UI whose registry and configuration should be checked.
 */
function warnIfShadowRootUsedWithoutOverlayContainer( ui: EditorUI ): void {
	if ( ui.editor.config.get( 'ui.overlayContainer' ) ) {
		return;
	}

	ui.shadowRootRegistry.once<ShadowRootRegistryAddEvent>( 'add', ( evt, shadowRoot ) => {
		/**
		 * The editor UI is rendered inside a shadow root but
		 * {@link module:core/editor/editorconfig~UiConfig#overlayContainer `config.ui.overlayContainer`} is not
		 * configured. In this case the overlay layer (balloons, dialogs, tooltips) is mounted automatically into
		 * the shadow root hosting the editing root.
		 *
		 * Such an automatically chosen container inherits the layout of the shadow host and its ancestors. If any of
		 * them creates a containing block or a stacking context – for example it has `position: relative`,
		 * `overflow: hidden`, a `transform`, or a low `z-index` – the floating UI may be misplaced, clipped, or
		 * rendered underneath other content of the page.
		 *
		 * To make sure the floating UI behaves correctly, set the overlay container explicitly. See the
		 * {@link module:core/editor/editorconfig~UiConfig#overlayContainer `config.ui.overlayContainer`}
		 * documentation to learn where such a container should be located. Configuring it also silences
		 * this warning.
		 *
		 * @error ui-overlay-container-not-configured
		 * @param {ShadowRoot} shadowRoot The shadow root the editor UI was detected in.
		 */
		logWarning( 'ui-overlay-container-not-configured', { shadowRoot } );
	} );
}
