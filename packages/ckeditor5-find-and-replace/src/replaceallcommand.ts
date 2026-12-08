/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module find-and-replace/replaceallcommand
 */

import { Collection } from '@ckeditor/ckeditor5-utils';
import type { FindResultType } from './findandreplace.js';
import { type FindAndReplaceUtils } from './findandreplaceutils.js';
import { FindReplaceCommandBase } from './replacecommandbase.js';
import { watchNewFindResults } from './watchnewfindresults.js';

/**
 * The replace all command. It is used by the {@link module:find-and-replace/findandreplace~FindAndReplace find and replace feature}.
 */
export class ReplaceAllCommand extends FindReplaceCommandBase {
	/**
	 * Replaces all the occurrences of `textToReplace` with a given `newText` string.
	 *
	 * ```ts
	 *	replaceAllCommand.execute( 'replaceAll', 'new text replacement', 'text to replace' );
	 * ```
	 *
	 * Alternatively you can call it from editor instance:
	 *
	 * ```ts
	 *	editor.execute( 'replaceAll', 'new text', 'old text' );
	 * ```
	 *
	 * @param newText Text that will be inserted to the editor for each match.
	 * @param textToReplace Text to be replaced or a collection of matches
	 * as returned by the find command.
	 * @returns The number of replaced matches. Matches in places that cannot be edited are not replaced.
	 *
	 * @fires module:core/command~Command#event:execute
	 */
	public override execute( newText: string, textToReplace: string | Collection<FindResultType> ): number {
		const { editor } = this;
		const { model } = editor;
		const findAndReplaceUtils: FindAndReplaceUtils = editor.plugins.get( 'FindAndReplaceUtils' );

		const results = textToReplace instanceof Collection ?
			textToReplace : model.document.getRootNames()
				.reduce( ( ( currentResults: Collection<FindResultType> | null, rootName ) => findAndReplaceUtils.updateFindResultFromRange(
					model.createRangeIn( model.document.getRoot( rootName )! ),
					model,
					findAndReplaceUtils.findByTextCallback( textToReplace, this._state ),
					currentResults
				) ), null as Collection<FindResultType> | null )!;

		let replacedCount = 0;

		if ( results.length ) {
			// Replacing the matches of the active search must not add new ones to it, for example, "cat" -> "cats".
			// Other replacements, for example, of a text given as a string, can create real matches of the active search.
			const isActiveSearch = [ ...results ].some( result => this._state.results.has( result ) );
			const discardNewSearchResults = isActiveSearch ? watchNewFindResults( model, this._state.results ) : null;

			// Apply every replacement in a single undo step.
			model.change( () => {
				for ( const result of [ ...results ] ) {
					if ( this._replace( newText, result ) ) {
						replacedCount++;
					}
				}
			} );

			discardNewSearchResults?.();
		}

		return replacedCount;
	}
}
