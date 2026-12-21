/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module list/listproperties/listpropertiesediting
 */

import { Plugin, type Editor, type PluginDependenciesOf } from '@ckeditor/ckeditor5-core';
import { priorities } from '@ckeditor/ckeditor5-utils';

import type {
	Batch,
	Consumables,
	Model,
	ViewDowncastWriter,
	ModelElement,
	ModelItem,
	UpcastElementEvent,
	ViewElement
} from '@ckeditor/ckeditor5-engine';

import {
	ListEditing,
	type ListType,
	type ListEditingCheckAttributesEvent,
	type ListEditingPostFixerEvent,
	type ListItemAttributesMap
} from '../list/listediting.js';

import { ListStartCommand } from './liststartcommand.js';
import { ListStyleCommand } from './liststylecommand.js';
import { ListReversedCommand } from './listreversedcommand.js';
import { ListContinueCommand } from './listcontinuecommand.js';
import { listPropertiesUpcastConverter } from './converters.js';
import {
	getAllSupportedStyleTypes,
	getListTypeFromListStyleType,
	getListStyleTypeFromTypeAttribute,
	getTypeAttributeFromListStyleType,
	normalizeListStyle
} from './utils/style.js';
import { ListPropertiesUtils } from './listpropertiesutils.js';
import {
	getListItems,
	isListItemBlock,
	isNumberedListType,
	type ListElement
} from '../list/utils/model.js';
import { fixContinuedListsStart } from './utils/continuation.js';
import { isContinuedList } from './utils/skippedlevellists.js';
import { getAutomaticallyContinuedListAttributes } from './utils/automaticcontinuation.js';

import type { ListIndentCommandAfterExecuteEvent } from '../list/listindentcommand.js';
import { ListCommand, type ListCommandAfterExecuteEvent } from '../list/listcommand.js';
import type { ListPropertiesConfig } from '../listconfig.js';
import { getNormalizedConfig } from './utils/config.js';

const DEFAULT_LIST_TYPE = 'default';

/**
 * The view attribute of a list that continues the numbering of the previous list.
 */
const CONTINUE_LIST_VIEW_ATTRIBUTE = 'data-list-continue';

/**
 * The document list properties engine feature.
 *
 * It registers the `'listStyle'`, `'listReversed'`, `'listStart'` and `'listContinue'` commands if they are enabled in the configuration.
 * Read more in {@link module:list/listconfig~ListPropertiesConfig}.
 */
export class ListPropertiesEditing extends Plugin {
	/**
	 * @inheritDoc
	 */
	public static get requires(): PluginDependenciesOf<[ ListEditing, ListPropertiesUtils ]> {
		return [ ListEditing, ListPropertiesUtils ];
	}

	/**
	 * @inheritDoc
	 */
	public static get pluginName() {
		return 'ListPropertiesEditing' as const;
	}

	/**
	 * @inheritDoc
	 * @internal
	 */
	public static get licenseFeatureCode(): string {
		return 'LP';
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
	public static override get isPremiumPlugin(): true {
		return true;
	}

	/**
	 * @inheritDoc
	 */
	constructor( editor: Editor ) {
		super( editor );

		editor.config.define( 'list.properties', {
			styles: true,
			startIndex: false,
			reversed: false,
			continueNumbering: false
		} );
	}

	/**
	 * @inheritDoc
	 */
	public init(): void {
		const editor = this.editor;
		const model = editor.model;
		const listEditing = editor.plugins.get( ListEditing );

		const enabledProperties = editor.config.get( 'list.properties' )!;
		const strategies = createAttributeStrategies( enabledProperties );
		const { continueNumbering } = getNormalizedConfig( enabledProperties );

		for ( const strategy of strategies ) {
			strategy.addCommand( editor );

			model.schema.extend( '$listItem', { allowAttributes: strategy.attributeName } );
			model.schema.setAttributeProperties( strategy.attributeName, { copyOnReplace: true } );

			// Register downcast strategy.
			listEditing.registerDowncastStrategy( {
				scope: 'list',
				attributeName: strategy.attributeName,

				setAttributeOnDowncast( writer, attributeValue, viewElement, options, modelElement ) {
					strategy.setAttributeOnDowncast( writer, attributeValue, viewElement, modelElement );
				}
			} );
		}

		// Set up conversion.
		editor.conversion.for( 'upcast' ).add( dispatcher => {
			for ( const strategy of strategies ) {
				dispatcher.on<UpcastElementEvent>( 'element:ol', listPropertiesUpcastConverter( strategy ) );
				dispatcher.on<UpcastElementEvent>( 'element:ul', listPropertiesUpcastConverter( strategy ) );
			}
		} );

		// Verify if the list view element (ul or ol) requires refreshing.
		listEditing.on<ListEditingCheckAttributesEvent>(
			'checkAttributes:list',
			( evt, { viewElement, modelAttributes, modelReferenceElement } ) => {
				for ( const strategy of strategies ) {
					if ( !strategy.appliesToListItem( modelReferenceElement ) ) {
						continue;
					}

					if (
						strategy.getAttributeOnUpcast( viewElement ) != modelAttributes[ strategy.attributeName ] ||
						strategy.hasOutdatedView?.( viewElement, modelReferenceElement )
					) {
						evt.return = true;
						evt.stop();
					}
				}
			}
		);

		// Reset list properties after indenting list items.
		this.listenTo<ListIndentCommandAfterExecuteEvent>(
			editor.commands.get( 'indentList' )!,
			'afterExecute',
			( evt, changedBlocks ) => {
				model.change( writer => {
					for ( const node of changedBlocks ) {
						// The first item of a list that continues the previous list keeps the link (and the direction of the numbering)
						// when it is indented after other content (skip-level lists). This way, a list after a table can continue
						// a nested list of the previous list.
						const keepsContinuation = !!node.getAttribute( 'listContinue' ) && !isListItemBlock( node.previousSibling );
						const keptAttributes = keepsContinuation ? [ 'listContinue', 'listStart', 'listReversed' ] : [];

						for ( const strategy of strategies ) {
							if ( keptAttributes.includes( strategy.attributeName ) ) {
								continue;
							}

							if ( strategy.appliesToListItem( node ) ) {
								// Just reset the attribute.
								// If there is a previous indented list that this node should be merged into,
								// the postfixer will unify all the attributes of both sub-lists.
								writer.setAttribute( strategy.attributeName, strategy.defaultValue, node );
							}
						}
					}
				} );
			}
		);

		// Add or remove list properties attributes depending on the list type.
		listEditing.on<ListEditingPostFixerEvent>( 'postFixer', ( evt, { listNodes, writer } ) => {
			for ( const { node } of listNodes ) {
				for ( const strategy of strategies ) {
					// Check if attribute is valid.
					if ( strategy.hasValidAttribute( node ) ) {
						continue;
					}

					// Add missing default property attributes...
					if ( strategy.appliesToListItem( node ) ) {
						writer.setAttribute( strategy.attributeName, strategy.defaultValue, node );
					}
					// ...or remove invalid property attributes.
					else {
						writer.removeAttribute( strategy.attributeName, node );
					}

					evt.return = true;
				}
			}
		} );

		// Make sure that all items in a single list (items at the same level & listType) have the same properties.
		listEditing.on<ListEditingPostFixerEvent>( 'postFixer', ( evt, { listNodes, writer } ) => {
			for ( const { node, previousNodeInList } of listNodes ) {
				// This is a first item of a nested list.
				if ( !previousNodeInList ) {
					continue;
				}

				// This is a first block of a list of a different type.
				if ( previousNodeInList.getAttribute( 'listType' ) != node.getAttribute( 'listType' ) ) {
					continue;
				}

				// Copy properties from the previous one.
				for ( const strategy of strategies ) {
					const { attributeName } = strategy;

					if ( !strategy.appliesToListItem( node ) ) {
						continue;
					}

					const value = previousNodeInList.getAttribute( attributeName );

					if ( node.getAttribute( attributeName ) != value ) {
						writer.setAttribute( attributeName, value, node );
						evt.return = true;
					}
				}
			}
		} );

		if ( continueNumbering ) {
			// A paragraph that continues the previous list gets these attributes of that list (see `ListContinueCommand`).
			for ( const attributeName of [ 'listType', 'listStyle', 'listReversed' ] ) {
				model.schema.setAttributeProperties( attributeName, { copyOnListContinue: true } );
			}

			this._setupListCommandsIntegration();

			// Keep the start index of continued lists in sync with the lists they continue.
			model.document.registerPostFixer( writer => fixContinuedListsStart( {
				model,
				writer,
				listAttributeNames: listEditing.getListAttributeNames()
			} ) );
		}
	}

	/**
	 * Makes a new numbered list, created with a list command (for example, from the toolbar), continue the numbering of
	 * the previous list if only objects separate them, for example, when the user goes on with the list below a table
	 * (see `getAutomaticallyContinuedListAttributes()`). The new list also gets the attributes of the list it continues
	 * that it does not set itself, for example the list style. It happens in the same batch, so one undo step reverts both.
	 *
	 * It also drops the link of a continued list whose type the command changes to another numbered type (numbered and
	 * multi-level lists), so the list starts a new numbering, as after the change to a bulleted list. This includes a list
	 * that continues the numbering through the nested list in its hidden first item (skip-level lists).
	 *
	 * The list commands are local, so this runs only for the changes of this editor, not for undo or remote changes.
	 * The numbered list commands come from `ListEditing`, a dependency, so they exist here.
	 */
	private _setupListCommandsIntegration(): void {
		const { model, commands, plugins } = this.editor;
		const listEditing = plugins.get( ListEditing );

		// The blocks that list commands turned into list items, for each batch. A list command does not report which of
		// the changed blocks were outside lists before, so the selected blocks are checked before it runs.
		const newListBlocksByBatch = new WeakMap<Batch, Set<ModelElement>>();
		let blocksOutsideLists: Array<ModelElement> = [];

		const numberedListCommands = Array.from( commands.commands() ).filter( ( command ): command is ListCommand => (
			command instanceof ListCommand && isNumberedListType( command.type )
		) );

		for ( const listCommand of numberedListCommands ) {
			this.listenTo( listCommand, 'execute', () => {
				const selectedBlocks = Array.from( model.document.selection.getSelectedBlocks() );

				blocksOutsideLists = selectedBlocks.filter( block => !isListItemBlock( block ) );
			}, { priority: 'high' } );

			this.listenTo<ListCommandAfterExecuteEvent>( listCommand, 'afterExecute', ( evt, changedBlocks ) => {
				const newListBlocks = changedBlocks.filter( block => blocksOutsideLists.includes( block ) );

				blocksOutsideLists = [];

				// The command runs inside a change, so this gives its batch.
				model.change( writer => {
					for ( const block of getContinuedBlocksChangedToOtherNumberedType( model ) ) {
						writer.setAttributes( { listContinue: false, listStart: 1 }, block );
					}

					if ( newListBlocks.length ) {
						const batchBlocks = newListBlocksByBatch.get( writer.batch ) || new Set();

						newListBlocks.forEach( block => batchBlocks.add( block ) );
						newListBlocksByBatch.set( writer.batch, batchBlocks );
					}
				} );
			} );
		}

		// The new list gets its final attributes (for example, the list style set by the list style command) only at the end
		// of the change, so it is checked in the list post-fixer. Its priority is higher than the priority of the listener
		// that sets the default values of the list attributes (see `init()`): the attributes that the new list does not set
		// itself (for example, the start index) are still unset here.
		listEditing.on<ListEditingPostFixerEvent>( 'postFixer', ( evt, { listNodes, writer } ) => {
			const newListBlocks = newListBlocksByBatch.get( writer.batch );

			if ( !newListBlocks ) {
				return;
			}

			const blocks = Array.from( listNodes, ( { node } ) => node );

			// Only a list that consists of new blocks can continue another list. A block that joins an existing list,
			// before or after its items, does not make it continue another list.
			const listHeads = blocks.filter( block => {
				const listBlocks = newListBlocks.has( block ) ? getListItems( block ) : [];

				return listBlocks[ 0 ] === block && listBlocks.every( listBlock => newListBlocks.has( listBlock ) );
			} );

			blocks.forEach( block => newListBlocks.delete( block ) );

			for ( const listHead of listHeads ) {
				const copiedAttributes = getAutomaticallyContinuedListAttributes( { listHead, schema: model.schema } );

				if ( !copiedAttributes ) {
					continue;
				}

				for ( const listBlock of getListItems( listHead ) ) {
					writer.setAttributes( { ...copiedAttributes, listContinue: true }, listBlock );
				}

				evt.return = true;
			}
		}, { priority: priorities.normal + 1 } );
	}
}

/**
 * Returns the blocks of the continued lists whose type was changed from one numbered type to another (numbered and
 * multi-level lists) in the current change. The lists are checked with the types from before the change. This way, it includes
 * a list that continued the numbering through the nested list in its hidden first item (skip-level lists), also if the type
 * of that nested list was changed too (for example, by the multi-level list command, which changes the whole list structure).
 */
function getContinuedBlocksChangedToOtherNumberedType( model: Model ): Array<ListElement> {
	const oldListTypes = new Map<ListElement, ListType>();

	for ( const change of model.document.differ.getChanges() ) {
		if (
			change.type == 'attribute' && change.attributeKey == 'listType' &&
			isNumberedListType( change.attributeOldValue as ListType ) && isNumberedListType( change.attributeNewValue as ListType )
		) {
			for ( const block of change.range.getItems( { shallow: true } ) ) {
				oldListTypes.set( block as ListElement, change.attributeOldValue as ListType );
			}
		}
	}

	const getListType = ( block: ListElement ) => oldListTypes.get( block ) || block.getAttribute( 'listType' );

	return Array.from( oldListTypes.keys() ).filter( block => isContinuedList( block, { getListType } ) );
}

/**
 * Strategy for dealing with `listItem` attributes supported by this plugin.
 *
 * @internal
 */
export interface AttributeStrategy {

	/**
	 * The model attribute name.
	 */
	attributeName: keyof ListItemAttributesMap;

	/**
	 * The model attribute default value.
	 */
	defaultValue: unknown;

	/**
	 * The view consumable as expected by {@link module:engine/conversion/viewconsumable~ViewConsumable#consume `ViewConsumable`}.
	 */
	viewConsumables: Consumables;

	/**
	 * Registers an editor command.
	 */
	addCommand( editor: Editor ): void;

	/**
	 * Verifies whether the strategy is applicable for the specified model element.
	 */
	appliesToListItem( element: ModelItem ): boolean;

	/**
	 * Verifies whether the model attribute value is valid.
	 */
	hasValidAttribute( element: ModelElement ): boolean;

	/**
	 * Sets the property on the view element.
	 *
	 * The `modelElement` is the list item that the view list element is created for.
	 */
	setAttributeOnDowncast( writer: ViewDowncastWriter, value: unknown, element: ViewElement, modelElement: ModelElement ): void;

	/**
	 * Retrieves the property value from the view element.
	 */
	getAttributeOnUpcast( element: ViewElement ): unknown;

	/**
	 * Checks whether the view element needs a refresh even though the model attribute value did not change, because the view
	 * also depends on other lists (for example, the `start` attribute of a continued list).
	 */
	hasOutdatedView?( element: ViewElement, modelElement: ModelElement ): boolean;
}

/**
 * Creates an array of strategies for dealing with enabled listItem attributes.
 */
function createAttributeStrategies( enabledProperties: ListPropertiesConfig ) {
	const strategies: Array<AttributeStrategy> = [];
	const normalizedConfig = getNormalizedConfig( enabledProperties );

	if ( enabledProperties.styles ) {
		const useAttribute = normalizedConfig.styles.useAttribute;

		strategies.push( {
			attributeName: 'listStyle',
			defaultValue: DEFAULT_LIST_TYPE,
			viewConsumables: { styles: 'list-style-type' },

			addCommand( editor ) {
				let supportedTypes = getAllSupportedStyleTypes();

				if ( useAttribute ) {
					supportedTypes = supportedTypes.filter( styleType => !!getTypeAttributeFromListStyleType( styleType ) );
				}

				editor.commands.add( 'listStyle', new ListStyleCommand( editor, DEFAULT_LIST_TYPE, supportedTypes ) );
			},

			appliesToListItem( item ) {
				return item.getAttribute( 'listType' ) == 'numbered' || item.getAttribute( 'listType' ) == 'bulleted';
			},

			hasValidAttribute( item ) {
				if ( !this.appliesToListItem( item ) ) {
					return !item.hasAttribute( 'listStyle' );
				}

				if ( !item.hasAttribute( 'listStyle' ) ) {
					return false;
				}

				const value = item.getAttribute( 'listStyle' );

				if ( value == DEFAULT_LIST_TYPE ) {
					return true;
				}

				return getListTypeFromListStyleType( value as string ) == item.getAttribute( 'listType' );
			},

			setAttributeOnDowncast( writer, listStyle, element ) {
				if ( listStyle && listStyle !== DEFAULT_LIST_TYPE ) {
					if ( useAttribute ) {
						const value = getTypeAttributeFromListStyleType( listStyle as string );

						if ( value ) {
							writer.setAttribute( 'type', value, element );

							return;
						}
					} else {
						writer.setStyle( 'list-style-type', listStyle as string, element );

						return;
					}
				}

				writer.removeStyle( 'list-style-type', element );
				writer.removeAttribute( 'type', element );
			},

			getAttributeOnUpcast( listParent ) {
				const style = listParent.getStyle( 'list-style-type' );

				if ( style ) {
					return normalizeListStyle( style );
				}

				const attribute = listParent.getAttribute( 'type' );

				if ( attribute ) {
					return getListStyleTypeFromTypeAttribute( attribute );
				}

				return DEFAULT_LIST_TYPE;
			}
		} );
	}

	if ( enabledProperties.reversed ) {
		strategies.push( {
			attributeName: 'listReversed',
			defaultValue: false,
			viewConsumables: { attributes: 'reversed' },

			addCommand( editor ) {
				editor.commands.add( 'listReversed', new ListReversedCommand( editor ) );
			},

			appliesToListItem( item ) {
				return item.getAttribute( 'listType' ) == 'numbered';
			},

			hasValidAttribute( item ) {
				return this.appliesToListItem( item ) == item.hasAttribute( 'listReversed' );
			},

			setAttributeOnDowncast( writer, listReversed, element ) {
				if ( listReversed ) {
					writer.setAttribute( 'reversed', 'reversed', element );
				} else {
					writer.removeAttribute( 'reversed', element );
				}
			},

			getAttributeOnUpcast( listParent ) {
				return listParent.hasAttribute( 'reversed' );
			}
		} );
	}

	if ( enabledProperties.startIndex ) {
		const isContinuedListBlock = normalizedConfig.continueNumbering ? createContinuedListBlockChecker() : () => false;

		strategies.push( {
			attributeName: 'listStart',
			defaultValue: 1,
			viewConsumables: { attributes: 'start' },

			addCommand( editor ) {
				editor.commands.add( 'listStart', new ListStartCommand( editor ) );
			},

			appliesToListItem( item ) {
				return isNumberedListType( item.getAttribute( 'listType' ) as ListType );
			},

			hasValidAttribute( item ) {
				return this.appliesToListItem( item ) == item.hasAttribute( 'listStart' );
			},

			setAttributeOnDowncast( writer, listStart, element, modelElement ) {
				if ( hasViewListStart( modelElement as ListElement, isContinuedListBlock ) ) {
					writer.setAttribute( 'start', listStart, element );
				} else {
					writer.removeAttribute( 'start', element );
				}
			},

			getAttributeOnUpcast( listParent ) {
				const startAttributeValue: any = listParent.getAttribute( 'start' );

				return startAttributeValue >= 0 ? startAttributeValue : 1;
			},

			// The `start` attribute of a reversed list with the default start index depends on whether the list continues
			// the numbering because of the nested list in its hidden first item, which can change with other lists.
			hasOutdatedView( listParent, modelElement ) {
				return listParent.hasAttribute( 'start' ) != hasViewListStart( modelElement as ListElement, isContinuedListBlock );
			}
		} );
	}

	if ( normalizedConfig.continueNumbering ) {
		strategies.push( {
			attributeName: 'listContinue',
			defaultValue: false,
			viewConsumables: { attributes: CONTINUE_LIST_VIEW_ATTRIBUTE },

			addCommand( editor ) {
				editor.commands.add( 'listContinue', new ListContinueCommand( editor ) );
			},

			appliesToListItem( item ) {
				return isNumberedListType( item.getAttribute( 'listType' ) as ListType );
			},

			hasValidAttribute( item ) {
				return this.appliesToListItem( item ) == item.hasAttribute( 'listContinue' );
			},

			// The continued list also gets the calculated `start` attribute, so its numbering is correct in other applications
			// that do not support linking lists.
			setAttributeOnDowncast( writer, listContinue, element ) {
				if ( listContinue ) {
					writer.setAttribute( CONTINUE_LIST_VIEW_ATTRIBUTE, 'true', element );
				} else {
					writer.removeAttribute( CONTINUE_LIST_VIEW_ATTRIBUTE, element );
				}
			},

			getAttributeOnUpcast( listParent ) {
				return isContinuedListView( listParent );
			}
		} );
	}

	return strategies;
}

/**
 * Checks whether the view list element of the given list block has the `start` attribute. It is omitted for the default
 * start index.
 *
 * The start index of a continued list is calculated, so it is always set explicitly. This way the numbering is correct also
 * outside the editor (for example, a reversed list does not start from the number of its items). It applies also to a reversed
 * list that continues the numbering because of the nested list in its hidden first item (skip-level lists). Other lists
 * with the start index of `1` have the same numbering without the attribute.
 *
 * @param listBlock The list block.
 * @param isContinuedListBlock Checks whether the list of the given block continues the numbering (see `isContinuedList()`).
 */
function hasViewListStart( listBlock: ListElement, isContinuedListBlock: ( listBlock: ListElement ) => boolean ): boolean {
	const listStart = listBlock.getAttribute( 'listStart' );

	if ( listStart == 0 || listStart > 1 || listBlock.getAttribute( 'listContinue' ) ) {
		return true;
	}

	return !!listBlock.getAttribute( 'listReversed' ) && isContinuedListBlock( listBlock );
}

/**
 * Creates a function that checks whether the list of the given block continues the numbering of the previous list
 * (see `isContinuedList()`). The downcast checks it for each block of a list, so the result is stored for all blocks of the list
 * until the next change of the document.
 */
function createContinuedListBlockChecker(): ( listBlock: ListElement ) => boolean {
	let continuedListBlocks = new WeakMap<ListElement, boolean>();
	let documentVersion: number | null = null;

	return listBlock => {
		const { root } = listBlock;
		const version = root.is( 'rootElement' ) ? root.document.version : null;

		if ( version === null || version !== documentVersion ) {
			continuedListBlocks = new WeakMap();
			documentVersion = version;
		}

		if ( !continuedListBlocks.has( listBlock ) ) {
			const listBlocks = getListItems( listBlock );
			const isContinued = isContinuedList( listBlocks[ 0 ] );

			listBlocks.forEach( block => continuedListBlocks.set( block, isContinued ) );
		}

		return continuedListBlocks.get( listBlock )!;
	};
}

/**
 * Checks whether the given view list element continues the numbering of the previous list.
 */
function isContinuedListView( listElement: ViewElement ): boolean {
	return listElement.hasAttribute( CONTINUE_LIST_VIEW_ATTRIBUTE ) && listElement.getAttribute( CONTINUE_LIST_VIEW_ATTRIBUTE ) != 'false';
}

declare module '@ckeditor/ckeditor5-engine' {
	interface ModelAttributeProperties {

		/**
		 * Indicates that the attribute of a list item block should be copied to a block that becomes a list continuing
		 * this list (see {@link module:list/listproperties/listcontinuecommand~ListContinueCommand}). Set it for
		 * the attributes that describe the whole list, for example its style.
		 *
		 * It is a whitelist on purpose: other list attributes, for example the HTML attributes kept by the General HTML Support
		 * feature, can hold values that must not be duplicated, like an `id`.
		 *
		 * @internal
		 */
		copyOnListContinue?: boolean;
	}
}

declare module '../list/listediting' {
	interface ListItemAttributesMap {
		listStyle?: string;
		listStart?: number;
		listReversed?: boolean;
		listContinue?: boolean;
	}
}

declare module '../list/utils/model' {
	interface ListElement {
		getAttribute( key: 'listStyle' ): string;
		getAttribute( key: 'listStart' ): number;
		getAttribute( key: 'listReversed' | 'listContinue' ): boolean;
	}
}
