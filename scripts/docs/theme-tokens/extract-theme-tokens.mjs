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
import { hasDescription, parseDocComment, parseThemeFile } from './theme-token-doc-comments.mjs';

/**
 * Returns the file description and the tokens of the given CSS file. A description is `null` when there is no doc comment
 * or when the doc comment has no text, as the check counts it.
 */
export function extractThemeTokens( filePath ) {
	const { rootTokens, rootRule } = parseThemeFile( readFileSync( filePath, 'utf-8' ) );

	return {
		description: rootRule && hasDescription( rootRule.docComment ) ? parseDocComment( rootRule.docComment.value ).text : null,
		tokens: rootTokens.map( token => {
			const { text, pairs, deprecated } = token.docComment ?
				parseDocComment( token.docComment.value ) :
				{ text: null, pairs: [], deprecated: null };

			return {
				name: token.property,
				// Multi-line values are joined into one line, because indented lines would become code blocks in Markdown.
				value: token.value.replace( /\s+/g, ' ' ).trim(),
				line: token.line,
				description: hasDescription( token.docComment ) ? text : null,
				pairs,
				deprecated
			};
		} )
	};
}
