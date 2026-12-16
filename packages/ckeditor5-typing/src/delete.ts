/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module typing/delete
 */

import {
	_tryFixingModelRange,
	BubblingEventInfo,
	ModelLiveRange,
	ViewDocumentDomEventData,
	type Mapper,
	type ModelElement,
	type ModelRange,
	type ViewDocumentCompositionEndEvent,
	type ViewDocumentFragment,
	type ViewDocumentInputEvent,
	type ViewDocumentKeyDownEvent,
	type ViewDocumentMutationsEvent,
	type ViewElement,
	type ViewNode
} from '@ckeditor/ckeditor5-engine';
import { Plugin, type Editor } from '@ckeditor/ckeditor5-core';
import { env, keyCodes } from '@ckeditor/ckeditor5-utils';
import { debounce } from 'es-toolkit/compat';
import { DeleteCommand } from './deletecommand.js';
import { DeleteObserver, type DeleteEventData, type ViewDocumentDeleteEvent } from './deleteobserver.js';

/**
 * The delete and backspace feature. Handles keys such as <kbd>Delete</kbd> and <kbd>Backspace</kbd>, other
 * keystrokes and user actions that result in deleting content in the editor.
 */
export class Delete extends Plugin {
	/**
	 * Whether pressing backspace should trigger undo action
	 */
	private _undoOnBackspace!: boolean;

	/**
	 * The queue of `delete` command executions that are waiting for the DOM to get updated after `beforeinput`
	 * when the browser modifies the DOM itself on Android.
	 */
	private _deleteQueue!: DeleteQueue;

	/**
	 * @inheritDoc
	 */
	public static get pluginName() {
		return 'Delete' as const;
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
		const view = editor.editing.view;
		const viewDocument = view.document;
		const modelDocument = editor.model.document;

		view.addObserver( DeleteObserver );

		this._undoOnBackspace = false;
		this._deleteQueue = new DeleteQueue( editor );

		const deleteForwardCommand = new DeleteCommand( editor, 'forward' );

		// Register `deleteForward` command and add `forwardDelete` command as an alias for backward compatibility.
		editor.commands.add( 'deleteForward', deleteForwardCommand );
		editor.commands.add( 'forwardDelete', deleteForwardCommand );

		editor.commands.add( 'delete', new DeleteCommand( editor, 'backward' ) );

		this.listenTo<ViewDocumentInputEvent>( viewDocument, 'beforeinput', () => {
			// Flush any pending delete from a previous beforeinput before processing the next input event.
			this._deleteQueue.flush();
		}, { priority: 'high' } );

		this.listenTo<ViewDocumentDeleteEvent>( viewDocument, 'delete', ( evt, data ) => {
			// When not in composition, we handle the action, so prevent the default one.
			// When in composition, it's the browser who modify the DOM (renderer is disabled).
			if ( !viewDocument.isComposing ) {
				data.preventDefault();
			}

			const { direction, sequence, selectionToRemove, unit } = data;
			const commandName = direction === 'forward' ? 'deleteForward' : 'delete';
			const commandData: Parameters<DeleteCommand[ 'execute' ]>[ 0 ] = { sequence };

			if ( unit == 'selection' ) {
				const modelRanges = Array.from( selectionToRemove!.getRanges() )
					.map( viewRange => editor.editing.mapper.toModelRange( viewRange ) )
					.map( modelRange => _tryFixingModelRange( modelRange, editor.model.schema ) || modelRange );

				commandData.selection = editor.model.createSelection( modelRanges );
			} else {
				commandData.unit = unit;
			}

			// On Android, the Renderer is not disabled during composition. When the browser is going to
			// modify the DOM itself (during composition or on a non-cancelable beforeinput event),
			// defer the model deletion until the DOM mutation is observed so the Renderer does not
			// mutate the DOM before the browser applies its own deletion.
			if ( env.isAndroid && ( viewDocument.isComposing || data.domEvent?.cancelable === false ) ) {
				// Preserve the current model selection when none was explicitly provided so that
				// intervening selection changes before flush cannot shift the deletion target.
				if ( !commandData.selection ) {
					commandData.selection = editor.model.createSelection( modelDocument.selection );
				}

				this._deleteQueue.push( commandName, commandData );

				return;
			}

			editor.execute( commandName, commandData );

			view.scrollToTheSelection();
		}, { priority: 'low' } );

		// Apply queued deletions after the browser updates the DOM in an affected element.
		this.listenTo<ViewDocumentMutationsEvent>( viewDocument, 'mutations', ( evt, { mutations } ) => {
			if ( !this._deleteQueue.hasAffectedElements() ) {
				return;
			}

			const mapper = editor.editing.mapper;

			for ( const { node } of mutations ) {
				const viewElement = findMappedViewAncestor( node, mapper );
				const modelElement = viewElement ? mapper.toModelElement( viewElement ) : undefined;

				if ( modelElement && this._deleteQueue.isElementAffected( modelElement ) ) {
					this._deleteQueue.flush();

					return;
				}
			}
		} );

		// Ensure any pending deletion is applied before composition ends.
		this.listenTo<ViewDocumentCompositionEndEvent>( viewDocument, 'compositionend', () => {
			this._deleteQueue.flush();
		}, { priority: 'high' } );

		// Handle the Backspace key while at the beginning of a nested editable. See https://github.com/ckeditor/ckeditor5/issues/17383.
		this.listenTo<ViewDocumentKeyDownEvent>( viewDocument, 'keydown', ( evt, data ) => {
			if (
				viewDocument.isComposing ||
				data.keyCode != keyCodes.backspace ||
				!modelDocument.selection.isCollapsed
			) {
				return;
			}

			const ancestorLimit = editor.model.schema.getLimitElement( modelDocument.selection );
			const limitStartPosition = editor.model.createPositionAt( ancestorLimit, 0 );

			if ( limitStartPosition.isTouching( modelDocument.selection.getFirstPosition()! ) ) {
				// Stop the beforeinput event as it could be invalid.
				data.preventDefault();

				// Create a fake delete event so all features can act on it and the target range is proper.
				const modelRange = editor.model.schema.getNearestSelectionRange( limitStartPosition, 'forward' );

				if ( !modelRange ) {
					return;
				}

				const viewSelection = view.createSelection( editor.editing.mapper.toViewRange( modelRange ) );
				const targetRange = viewSelection.getFirstRange()!;

				const eventInfo = new BubblingEventInfo( viewDocument, 'delete', targetRange );
				const deleteData: Partial<DeleteEventData> = {
					unit: 'selection',
					direction: 'backward',
					selectionToRemove: viewSelection
				};

				viewDocument.fire( eventInfo, new ViewDocumentDomEventData( view, data.domEvent, deleteData ) );
			}
		} );

		if ( this.editor.plugins.has( 'UndoEditing' ) ) {
			this.listenTo<ViewDocumentDeleteEvent>( viewDocument, 'delete', ( evt, data ) => {
				if ( this._undoOnBackspace && data.direction == 'backward' && data.sequence == 1 && data.unit == 'codePoint' ) {
					this._undoOnBackspace = false;

					editor.execute( 'undo' );

					data.preventDefault();
					evt.stop();
				}
			}, { context: '$capture' } );

			this.listenTo( modelDocument, 'change', () => {
				this._undoOnBackspace = false;
			} );
		}
	}

	/**
	 * If the next user action after calling this method is pressing backspace, it would undo the last change.
	 *
	 * Requires {@link module:undo/undoediting~UndoEditing} plugin. If not loaded, does nothing.
	 */
	public requestUndoOnBackspace(): void {
		if ( this.editor.plugins.has( 'UndoEditing' ) ) {
			this._undoOnBackspace = true;
		}
	}

	/**
	 * @inheritDoc
	 */
	public override destroy(): void {
		super.destroy();

		this._deleteQueue.destroy();
	}
}

type DeleteCommandOptions = NonNullable<Parameters<DeleteCommand[ 'execute' ]>[ 0 ]>;

type DeleteQueueItem = {
	commandName: 'delete' | 'deleteForward';
	options: DeleteCommandOptions;
	selectionRanges?: Array<ModelLiveRange>;
};

/**
 * Queue of `delete` / `deleteForward` command executions waiting for the DOM to be updated by the browser on Android.
 */
class DeleteQueue {
	public readonly editor: Editor;
	public readonly flushDebounced = debounce( () => this.flush(), 50 );
	private readonly _queue: Array<DeleteQueueItem> = [];
	private readonly _affectedElements = new Set<ModelElement>();

	constructor( editor: Editor ) {
		this.editor = editor;
	}

	/**
	 * Cancels pending debounced flushes and detaches any live ranges in the queue.
	 */
	public destroy(): void {
		this.flushDebounced.cancel();
		this._affectedElements.clear();

		while ( this._queue.length ) {
			const item = this._queue.shift()!;

			if ( item.selectionRanges ) {
				for ( const liveRange of item.selectionRanges ) {
					liveRange.detach();
				}
			}
		}
	}

	/**
	 * Returns `true` if there are any affected elements associated with queued deletions.
	 */
	public hasAffectedElements(): boolean {
		return this._affectedElements.size > 0;
	}

	/**
	 * Returns `true` if the given model element is an affected element or an ancestor of one
	 * (e.g. `$root` when a block is merged or removed).
	 */
	public isElementAffected( element: ModelElement ): boolean {
		if ( this._affectedElements.has( element ) ) {
			return true;
		}

		for ( const affected of this._affectedElements ) {
			if ( affected.getAncestors().includes( element ) ) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Enqueues a delete command execution and schedules a debounced fallback flush.
	 */
	public push( commandName: 'delete' | 'deleteForward', commandData: DeleteCommandOptions ): void {
		const item: DeleteQueueItem = {
			commandName,
			options: {
				sequence: commandData.sequence,
				unit: commandData.unit
			}
		};

		if ( commandData.selection ) {
			item.selectionRanges = [];

			for ( const range of commandData.selection.getRanges() ) {
				item.selectionRanges.push( ModelLiveRange.fromRange( range ) );
				this._affectedElements.add( range.start.parent as ModelElement );
				this._affectedElements.add( range.end.parent as ModelElement );
			}
		}

		this._queue.push( item );
		this.flushDebounced();
	}

	/**
	 * Executes all queued delete commands in order.
	 */
	public flush(): void {
		this.flushDebounced.cancel();

		if ( !this._queue.length ) {
			return;
		}

		const editor = this.editor;

		try {
			while ( this._queue.length ) {
				const item = this._queue.shift()!;
				const options: DeleteCommandOptions = { ...item.options };

				if ( item.selectionRanges ) {
					const ranges = item.selectionRanges
						.map( liveRange => {
							const range = liveRange.toRange();

							liveRange.detach();

							return range.root.rootName == '$graveyard' ? null : range;
						} )
						.filter( ( range ): range is ModelRange => !!range );

					if ( ranges.length ) {
						options.selection = editor.model.createSelection( ranges );
					}
				}

				editor.execute( item.commandName, options );
			}
		} finally {
			this._affectedElements.clear();
		}
		editor.editing.view.scrollToTheSelection();
	}
}

/**
 * For the given `viewNode`, finds and returns the closest ancestor of this node that has a mapping to the model.
 */
function findMappedViewAncestor( viewNode: ViewNode, mapper: Mapper ): ViewElement | null {
	let node: ViewNode | ViewDocumentFragment | null = viewNode.is( '$text' ) ? viewNode.parent : viewNode;

	while ( node && !mapper.toModelElement( node as ViewElement ) ) {
		node = node.parent;
	}

	return node as ViewElement | null;
}
