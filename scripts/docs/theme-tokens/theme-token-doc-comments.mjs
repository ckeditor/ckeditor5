/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * Reads the doc comments of a theme file by the rules of the "Describing tokens" section of
 * `packages/ckeditor5-ui/docs/framework/theme-token-naming.md`. The theme token doc comment check
 * (`scripts/check-css-token-docs.mjs`) and the extractor of the theme token reference
 * (`scripts/docs/theme-tokens/extract-theme-tokens.mjs`) both use it, so a description that the check accepts is the
 * one that the reference shows.
 */

import { generate, parse, walk } from '@eslint/css-tree';

// The tags whose value is the name of a token, with an example of each.
export const TOKEN_TAG_EXAMPLES = {
	pair: '@pair --ck-color-text-primary',
	deprecated: '@deprecated --ck-spacing-md'
};

// The tags are read from the lines of `getCommentLines()`, the lines that the text of the comment is made of, so a tag
// line is never dropped from the text without being read as a tag. Each pattern runs on a single line, without flags.
// Built from the examples, so that a tag added there is also read. A tag such as `@pair-foo` does not match.
const TOKEN_TAG_PATTERN = new RegExp( `^@(${ Object.keys( TOKEN_TAG_EXAMPLES ).join( '|' ) })(?![\\w-])(.*)$` );

// Any tag at the start of a line, so that a misspelled tag is reported instead of skipped.
const TAG_PATTERN = /^@([\w-]+)/;

// The line breaks of CSS: `\r\n`, `\r`, `\n`, and the form feed, as the CSS input preprocessing defines them
// (https://www.w3.org/TR/css-syntax-3/#input-preprocessing). The CSS parser counts the lines of a file with the same ones.
const LINE_BREAK_PATTERN = /\r\n|[\r\n\f]/;

// What can be between a doc comment and the declaration or the rule it describes: whitespace and plain comments,
// including the empty `/**\/`, which is not a doc comment. The body of a plain comment cannot contain `*\/`, so the
// pattern does not join two comments with code between them.
const GAP_PATTERN = /^(\s|\/\*\*\/|\/\*(?!\*)([^*]|\*(?!\/))*\*\/)*$/;

/**
 * Parses a theme file and returns:
 *
 * * `docComments`: the doc comments (`/** … *\/`), each with its `value`, `start`, `end`, `line`, `target`, the start
 *   offset of the declaration or the rule that it describes, or `null` when it describes nothing, and `targetDeclaration`,
 *   the declaration that it describes, or `null` when it describes a rule or nothing;
 * * `declarations`: every declaration, with its `property`, `start`, `end`, `line`, and `value`, and the flags `isToken`
 *   and `isInRootRule`;
 * * `rootTokens`: the declarations of the tokens in the top-level `:root, :host` rules, each with its `docComment`,
 *   or `null`;
 * * `rootRule`: the `start` offset, the `line`, and the `docComment` (the file description, or `null`) of the first
 *   top-level `:root, :host` rule, or `null` when the file has no such rule.
 *
 * A token is declared in the top-level `:root, :host` rules (direct children of the stylesheet), outside the at-rules
 * nested in them, such as `@media`, which hold conditional overrides. A license header in the doc comment form, which
 * starts with `@license`, is not a doc comment, because it never describes a file or a token.
 */
export function parseThemeFile( source ) {
	const comments = [];
	const declarations = [];
	// The start offsets of the declarations and the rules that a doc comment can describe.
	const targets = [];
	const topLevelRootRules = new Set();
	let rootRule = null;

	const ast = parse( source, {
		positions: true,
		parseCustomProperty: true,
		onComment: ( value, loc ) => comments.push( { value, start: loc.start.offset, end: loc.end.offset, line: loc.start.line } )
	} );

	// The walker visits a rule before its children, and `this.rule` is the closest rule that contains the visited node.
	walk( ast, function( node ) {
		if ( node.type === 'Declaration' ) {
			declarations.push( {
				property: node.property,
				start: node.loc.start.offset,
				end: node.loc.end.offset,
				line: node.loc.start.line,
				value: source.slice( node.value.loc.start.offset, node.value.loc.end.offset ),
				isToken: node.property.startsWith( '--' ),
				isInRootRule: !this.atrule && !!this.rule && topLevelRootRules.has( this.rule )
			} );
			targets.push( node.loc.start.offset );
		}

		if ( node.type === 'Rule' || node.type === 'Atrule' ) {
			targets.push( node.loc.start.offset );

			const isTopLevel = !!this.stylesheet && !this.rule && !this.atrule;

			if ( isTopLevel && node.type === 'Rule' && isRootSelectorList( node.prelude ) ) {
				topLevelRootRules.add( node );
				rootRule ??= { start: node.loc.start.offset, line: node.loc.start.line };
			}
		}
	} );

	const declarationsByOffset = new Map( declarations.map( declaration => [ declaration.start, declaration ] ) );
	const docComments = comments
		.filter( comment => comment.value.startsWith( '*' ) && !isLicenseHeader( comment.value ) )
		.map( comment => {
			const target = findCommentTarget( comment, targets, source );

			return { ...comment, target, targetDeclaration: declarationsByOffset.get( target ) || null };
		} );
	// The doc comments by the start offset of the declaration or the rule that they describe.
	const docCommentsByTarget = new Map( docComments
		.filter( comment => comment.target !== null )
		.map( comment => [ comment.target, comment ] ) );
	const rootTokens = declarations
		.filter( declaration => declaration.isToken && declaration.isInRootRule )
		.map( declaration => ( { ...declaration, docComment: docCommentsByTarget.get( declaration.start ) || null } ) );

	if ( rootRule ) {
		rootRule.docComment = docCommentsByTarget.get( rootRule.start ) || null;
	}

	return { docComments, declarations, rootTokens, rootRule };
}

/**
 * Checks whether a doc comment describes something: it exists and has text besides its tags. An empty doc comment, or one
 * with tags only, is not a description. The check requires a description and the reference shows it, so both use this rule.
 */
export function hasDescription( docComment ) {
	return !!docComment && !!parseDocComment( docComment.value ).text;
}

/**
 * Checks whether a doc comment spans more than one line, with the line breaks that its text and tags are read with.
 */
export function isMultiLineComment( value ) {
	return LINE_BREAK_PATTERN.test( value );
}

/**
 * Returns the parts of a doc comment: the text of its lines without the tags, the names of its `@pair` tags, and the name
 * of its `@deprecated` tag, or `null`. A tag without a name gives nothing, and a tag ends at a character that cannot be
 * part of its name, so any separator, such as a tab, can follow it.
 */
export function parseDocComment( value ) {
	const tags = matchTokenTags( value );

	return {
		text: getCommentLines( value ).filter( line => line && !TAG_PATTERN.test( line ) ).join( ' ' ),
		pairs: tags.filter( ( { tag } ) => tag === 'pair' ).map( ( { value: name } ) => name ).filter( Boolean ),
		deprecated: tags.find( ( { tag } ) => tag === 'deprecated' )?.value || null
	};
}

/**
 * Returns the tags of a doc comment whose value is the name of a token, such as `@pair`, in their order, each with its
 * `tag` and its `value`, the trimmed text after the tag.
 */
export function matchTokenTags( value ) {
	return getCommentLines( value )
		.map( line => TOKEN_TAG_PATTERN.exec( line ) )
		.filter( Boolean )
		.map( ( [ , tag, tagValue ] ) => ( { tag, value: tagValue.trim() } ) );
}

/**
 * Returns the names of all tags at the start of a line of a doc comment, also the unknown ones, so that a misspelled tag
 * can be reported.
 */
export function matchTagNames( value ) {
	return getCommentLines( value )
		.map( line => TAG_PATTERN.exec( line ) )
		.filter( Boolean )
		.map( ( [ , tag ] ) => tag );
}

/**
 * Checks whether the given selector list declares the root scope, which either `:root` or `:host` does.
 * The stylesheets pair the two (`:root,\n:host { … }`), so either selector on its own marks the root scope.
 */
function isRootSelectorList( prelude ) {
	return prelude.type === 'SelectorList' && prelude.children.some( selector => {
		const text = generate( selector ).toLowerCase();

		return text === ':root' || text === ':host';
	} );
}

/**
 * Checks whether a doc comment is a license header: its first line of text starts with the `@license` tag. A description that
 * only mentions `@license` later, or starts with another tag such as `@licensed`, is still a doc comment.
 */
function isLicenseHeader( value ) {
	return /^@license(?![\w-])/.test( getCommentLines( value ).find( Boolean ) || '' );
}

/**
 * Returns the lines of text of a doc comment, without the leading `*` of each line and trimmed. The description, the
 * tags, and the license header rule read the same lines, so they cannot disagree on where a line starts.
 */
function getCommentLines( value ) {
	return value.slice( 1 ).split( LINE_BREAK_PATTERN ).map( line => line.replace( /^\s*\*?/, '' ).trim() );
}

/**
 * Finds the start offset of the declaration or the rule that the given doc comment describes: the first one that
 * starts at the end of the comment or after it, with only whitespace and plain comments between them. Returns `null`
 * when the comment is followed by anything else, such as `;`, the end of a block, another doc comment, or the end of
 * the file.
 */
function findCommentTarget( comment, targetOffsets, source ) {
	// A loop, not `Math.min( ...offsets )`, which runs out of stack for a very long list.
	let offset = Infinity;

	for ( const start of targetOffsets ) {
		if ( start >= comment.end && start < offset ) {
			offset = start;
		}
	}

	if ( offset === Infinity || !GAP_PATTERN.test( source.slice( comment.end, offset ) ) ) {
		return null;
	}

	return offset;
}
