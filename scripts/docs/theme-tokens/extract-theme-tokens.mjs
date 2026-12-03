/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * Extracts the tokens declared in the top-level `:root, :host` rules of a theme file, with their doc comments. It reads
 * them with `theme-token-doc-comments.mjs`, which the theme token doc comment check (`scripts/check-css-token-docs.mjs`)
 * also uses, so the reference shows the descriptions that the check validates.
 */

import { readFileSync } from 'node:fs';
import { parseDocComment, parseThemeFile } from './theme-token-doc-comments.mjs';

/**
 * Returns the file description and the tokens of the given CSS file.
 */
export function extractThemeTokens( filePath ) {
	const { docComments, declarations, rootRule } = parseThemeFile( readFileSync( filePath, 'utf-8' ) );
	// The doc comments by the start offset of the declaration or the rule that they describe.
	const descriptions = new Map( docComments
		.filter( comment => comment.target !== null )
		.map( comment => [ comment.target, comment ] ) );
	const fileDescription = rootRule && descriptions.get( rootRule.start );

	return {
		description: fileDescription ? parseDocComment( fileDescription.value ).text : null,
		tokens: declarations
			.filter( declaration => declaration.isToken && declaration.isInRootRule )
			.map( declaration => {
				const docComment = descriptions.get( declaration.start );
				const { text, pairs, deprecated } = docComment ?
					parseDocComment( docComment.value ) :
					{ text: null, pairs: [], deprecated: null };

				return {
					name: declaration.property,
					// Multi-line values are joined into one line, because indented lines would become code blocks in Markdown.
					value: declaration.value.replace( /\s+/g, ' ' ).trim(),
					line: declaration.line,
					description: text,
					pairs,
					deprecated
				};
			} )
	};
}
