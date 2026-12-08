/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module find-and-replace/watchnewfindresults
 */

import type { Model, ModelDocumentChangeEvent, ModelRange, _ModelAfterChangesEvent } from '@ckeditor/ckeditor5-engine';
import { EmitterMixin, priorities, type Collection, type CollectionChangeEvent } from '@ckeditor/ckeditor5-utils';
import type { FindResultType } from './findandreplace.js';

/**
 * Replacing must never add search results. However, the search re-run after the replacement removes the results
 * from the changed content and finds them again as new objects, together with new matches inside the inserted text
 * (for example, "Hello" -> "HelloHello").
 *
 * Starts watching the changes of the results. The results added in the meantime are removed, except for those
 * that took the place of a removed result (i.e. have the same range). This happens right after the search re-runs,
 * which is at the end of the outermost change block. Call the returned callback when the replacement is done.
 *
 * When the replacement runs inside an outer change block, the matches added by other changes in that block are discarded too.
 *
 * @internal
 * @param model The editor model.
 * @param results The results of the active search.
 */
export function watchNewFindResults( model: Model, results: Collection<FindResultType> ): () => void {
	const { document } = model;
	const removedRanges: Array<ModelRange> = [];
	const addedResults: Array<FindResultType> = [];

	// Holds all listeners of this watch, so that a single `stopListening()` removes them.
	const watcher = new ( EmitterMixin() )();

	// Use the high priority to read the ranges of the removed results before the state removes their markers.
	watcher.listenTo<CollectionChangeEvent<FindResultType>>( results, 'change', ( evt, { added, removed } ) => {
		addedResults.push( ...added );

		for ( const { marker } of removed ) {
			// The marker might have already been removed from the model (e.g. when the state is cleared).
			if ( model.markers.has( marker!.name ) ) {
				removedRanges.push( marker!.getRange() );
			}
		}
	}, { priority: 'high' } );

	// The search re-runs on `change:data` with the normal priority. Discard right after it, and before the editing
	// view converts the changes with the low priority, so that the discarded results are never rendered.
	watcher.listenTo<ModelDocumentChangeEvent>( document, 'change:data', () => {
		watcher.stopListening();

		// Each removal changes the model to remove the marker of the result. Do it in a single change block, so that
		// the editor does not re-render after each removal. "Replace all" may discard hundreds of results at once.
		model.change( () => {
			for ( const addedResult of addedResults ) {
				// The result might have already been removed in the meantime (e.g. when the state is cleared).
				if ( !results.has( addedResult ) ) {
					continue;
				}

				if ( !removedRanges.some( range => range.isEqual( addedResult.marker!.getRange() ) ) ) {
					results.remove( addedResult );
				}
			}
		} );
	}, { priority: priorities.normal - 1 } );

	// The outermost change block always ends with this event, also when it throws, or when the replacement runs
	// in a listener of its `change:data` event. The search does not re-run for the replacement then, so there is
	// nothing to discard. This way, the listeners never stay and never discard the results of later changes.
	watcher.listenTo<_ModelAfterChangesEvent>( model, '_afterChanges', () => watcher.stopListening() );

	return () => {
		// Inside an outer change block, the replacement is not applied yet. Then, keep watching until the block ends.
		// Otherwise, the search has already re-run, or there was nothing to replace and it will not re-run.
		if ( !document.differ.hasDataChanges() ) {
			watcher.stopListening();
		}
	};
}
