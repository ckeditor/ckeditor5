/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module find-and-replace/findandreplace
 */

import { Plugin, type PluginDependenciesOf } from '@ckeditor/ckeditor5-core';
import { FindAndReplaceUI, type FindResetedEvent } from './findandreplaceui.js';
import { FindAndReplaceEditing } from './findandreplaceediting.js';
import { sortSearchResultsByMarkerPositions, type FindAndReplaceState } from './findandreplacestate.js';
import type { Marker, Model } from '@ckeditor/ckeditor5-engine';
import type { FindNextEvent, FindPreviousEvent, ReplaceAllEvent, ReplaceEvent, ReplaceEventData } from './ui/findandreplaceformview.js';

export type FindResultType = {
	id?: string;
	label?: string;
	start?: number;
	end?: number;
	marker?: Marker;
};

/**
 * The find and replace plugin.
 *
 * For a detailed overview, check the {@glink features/find-and-replace Find and replace feature documentation}.
 *
 * This is a "glue" plugin which loads the following plugins:
 *
 * * The {@link module:find-and-replace/findandreplaceediting~FindAndReplaceEditing find and replace editing feature},
 * * The {@link module:find-and-replace/findandreplaceui~FindAndReplaceUI find and replace UI feature}
 */
export class FindAndReplace extends Plugin {
	/**
	 * @inheritDoc
	 */
	public static get requires(): PluginDependenciesOf<[ FindAndReplaceEditing, FindAndReplaceUI ]> {
		return [ FindAndReplaceEditing, FindAndReplaceUI ];
	}

	/**
	 * @inheritDoc
	 */
	public static get pluginName() {
		return 'FindAndReplace' as const;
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
		const ui = this.editor.plugins.get( 'FindAndReplaceUI' );
		const findAndReplaceEditing = this.editor.plugins.get( 'FindAndReplaceEditing' );
		const state = findAndReplaceEditing.state!;

		ui.on<FindNextEvent>( 'findNext', ( event, data ) => {
			// Data is contained only for the "find" button.
			if ( data ) {
				state.searchText = data.searchText;

				if ( !findAndReplaceEditing.find( data.searchText, data ).length ) {
					ui.formView?.showNoMatchesFound();
				}
			} else {
				// Find next arrow button press.
				this.editor.execute( 'findNext' );
			}
		} );

		ui.on<FindPreviousEvent>( 'findPrevious', ( event, data ) => {
			if ( data && state.searchText !== data.searchText ) {
				findAndReplaceEditing.find( data.searchText );
			} else {
				// Subsequent calls.
				this.editor.execute( 'findPrevious' );
			}
		} );

		ui.on<ReplaceEvent>( 'replace', ( event, data ) => this._replace( data ) );

		ui.on<ReplaceAllEvent>( 'replaceAll', ( event, data ) => this._replaceAll( data ) );

		// Reset the state when the user invalidated last search results, for instance,
		// by starting typing another search query or changing options.
		ui.on<FindResetedEvent>( 'searchReseted', () => {
			state.clear( this.editor.model );
			findAndReplaceEditing.stop();
		} );
	}

	/**
	 * Handles the "Replace" action of the form.
	 *
	 * When no match of the given search is highlighted, it only highlights a match, so the user sees the match before
	 * it changes. It is the first match, like for the "Find next" button. When the highlighted match cannot be edited,
	 * it only moves the highlight to the next match that can. Otherwise, it replaces the highlighted match and moves
	 * to the next one.
	 *
	 * Like "Replace all", it reuses the results of the active search, so it does not find the text inserted by an earlier
	 * "Replace" again. When no match of the active search is left, it searches again, like the "Find" button. Then, it
	 * also finds the search text inside the replacement text, for example, "cat" in "cats", but it only highlights it.
	 */
	private _replace( { searchText, replaceText, ...options }: ReplaceEventData ): void {
		const { model, plugins } = this.editor;
		const ui = plugins.get( 'FindAndReplaceUI' );
		const findAndReplaceEditing = plugins.get( 'FindAndReplaceEditing' );
		const state = findAndReplaceEditing.state!;
		const { highlightedResult } = state;

		// Changing the search text or the options in the form clears the state, so a new search starts then.
		if ( !canReuseSearchResults( state, searchText ) ) {
			if ( !findAndReplaceEditing.find( searchText, options ).length ) {
				ui.formView?.showNoMatchesFound();
			} else if ( !highlightEditableResult( model, state ) ) {
				// Report it right away, so the user does not have to click again to learn that nothing can be replaced.
				ui.formView?.showReplaceResult( { replacedCount: 0, hadMatches: true } );
			}

			return;
		}

		// Nothing is highlighted (for example, the user edited the highlighted match), or the highlighted match cannot
		// be changed. Highlight a match that can be changed, without replacing anything.
		if ( !highlightedResult || !canReplaceResult( model, highlightedResult ) ) {
			if ( !highlightEditableResult( model, state ) ) {
				ui.formView?.showReplaceResult( { replacedCount: 0, hadMatches: true } );
			}

			return;
		}

		this.editor.execute( 'replace', replaceText, highlightedResult );
		highlightEditableResult( model, state );
	}

	/**
	 * Handles the "Replace all" action of the form.
	 *
	 * It reuses the results of the active search, so it does not replace the matches in text inserted by an earlier
	 * "Replace" again. Changing the search text or the options in the form clears the state, so a new search starts then.
	 * A new search also starts when no match of the active search is left, like for the "Find" button, so the report
	 * does not say that nothing was found while the search text is still in the content. Then, it reports how many
	 * matches were replaced.
	 */
	private _replaceAll( { searchText, replaceText, ...options }: ReplaceEventData ): void {
		const { plugins } = this.editor;
		const findAndReplaceEditing = plugins.get( 'FindAndReplaceEditing' );
		const state = findAndReplaceEditing.state!;
		const results = canReuseSearchResults( state, searchText ) ? state.results : findAndReplaceEditing.find( searchText, options );
		const hadMatches = results.length > 0;
		const replacedCount = this.editor.execute( 'replaceAll', replaceText, results );

		plugins.get( 'FindAndReplaceUI' ).formView?.showReplaceResult( { replacedCount, hadMatches } );
	}
}

/**
 * Checks whether the form action can reuse the results of the active search: the search text is the same, and some
 * of its matches are left.
 */
function canReuseSearchResults( { searchText, results }: FindAndReplaceState, formSearchText: string ): boolean {
	return searchText === formSearchText && results.length > 0;
}

/**
 * Moves the highlight to the first editable match, starting from the highlighted one and wrapping around
 * the end of the document. When nothing is highlighted, it starts from the first match.
 *
 * When no match can be edited, for example, because all of them are in a read-only root, it removes the highlight,
 * so a match that the next "Replace" would not change does not look as if it would.
 *
 * @returns `false` when no match can be edited.
 */
function highlightEditableResult( model: Model, state: FindAndReplaceState ): boolean {
	const { results, highlightedResult } = state;
	const sortedResults = sortSearchResultsByMarkerPositions( model, [ ...results ] );
	const startIndex = highlightedResult ? Math.max( sortedResults.indexOf( highlightedResult ), 0 ) : 0;
	const editableResult = [ ...sortedResults.slice( startIndex ), ...sortedResults.slice( 0, startIndex ) ]
		.find( result => canReplaceResult( model, result ) );

	state.highlightedResult = editableResult || null;

	return !!editableResult;
}

/**
 * Checks whether the match can be replaced, that is, whether it is in a place that can be edited.
 */
function canReplaceResult( model: Model, { marker }: FindResultType ): boolean {
	return model.canEditAt( marker!.getRange() );
}
