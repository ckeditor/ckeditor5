/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, expect, it } from 'vitest';
import {
	hasDescription,
	isMultiLineComment,
	matchTagNames,
	matchTokenTags,
	parseDocComment,
	parseThemeFile
} from '../../../scripts/docs/theme-tokens/theme-token-doc-comments.mjs';

// The license header uses the doc comment form, so the indexes of `docComments` below hold only when it is skipped.
const SOURCE = [
	'/**',
	' * @license The license header.',
	' */',
	'',
	'/**',
	' * The file description.',
	' */',
	':root,',
	':host {',
	'	/**',
	'	 * The background.',
	'	 * @pair --ck-text',
	'	 */',
	'	/* A plain note. */',
	'	--ck-background: red;',
	'	--ck-undescribed: blue;',
	'',
	'	@media (forced-colors: active) {',
	'		--ck-background: Canvas;',
	'	}',
	'}',
	'',
	'.ck-example {',
	'	--ck-scoped: green;',
	'	color: var(--ck-background);',
	'}',
	'',
	'/**',
	' * Describes nothing.',
	' */',
	''
].join( '\n' );

describe( 'parseThemeFile()', () => {
	const { docComments, declarations, rootTokens, rootRule } = parseThemeFile( SOURCE );

	it( 'reads the declarations with their values and tells the tokens of the root rules', () => {
		expect( declarations.map( ( { property, value, isToken, isInRootRule } ) => [ property, value, isToken, isInRootRule ] ) )
			.toEqual( [
				[ '--ck-background', ' red', true, true ],
				[ '--ck-undescribed', ' blue', true, true ],
				// A declaration in an at-rule nested in a root rule is a conditional override.
				[ '--ck-background', ' Canvas', true, false ],
				[ '--ck-scoped', ' green', true, false ],
				[ 'color', 'var(--ck-background)', false, false ]
			] );
	} );

	it( 'links a doc comment to the rule or the declaration below it, across plain comments', () => {
		const [ file, background ] = docComments;

		expect( file.target ).toBe( rootRule.start );
		expect( background.target ).toBe( declarations[ 0 ].start );
		expect( docComments.some( comment => comment.target === declarations[ 1 ].start ) ).toBe( false );
	} );

	it( 'gives no target to a doc comment that describes nothing', () => {
		expect( docComments.at( -1 ).target ).toBe( null );
		expect( docComments.at( -1 ).targetDeclaration ).toBe( null );
	} );

	it( 'gives each doc comment the declaration that it describes, but not the rule', () => {
		const [ file, background ] = docComments;

		expect( file.targetDeclaration ).toBe( null );
		expect( background.targetDeclaration ).toBe( declarations[ 0 ] );
	} );

	it( 'returns the tokens of the root rules and the root rule with their doc comments', () => {
		const [ file, background ] = docComments;

		expect( rootTokens.map( ( { property, docComment } ) => [ property, docComment ] ) ).toEqual( [
			[ '--ck-background', background ],
			[ '--ck-undescribed', null ]
		] );
		expect( rootRule.docComment ).toBe( file );
	} );

	it( 'skips only a doc comment that starts with `@license`', () => {
		const { docComments: comments } = parseThemeFile( [
			'/**',
			' * @license A license header in the doc comment form.',
			' */',
			'',
			':root {',
			'	/**',
			'	 * A description that mentions @license in its text.',
			'	 */',
			'	--ck-example: red;',
			'}'
		].join( '\n' ) );

		expect( comments ).toHaveLength( 1 );
		expect( comments[ 0 ].value ).toContain( 'mentions @license' );
	} );

	it( 'skips a license header in the one-line form', () => {
		expect( parseThemeFile( '/** @license The license header. */\n:root {\n\t--ck-example: red;\n}' ).docComments )
			.toHaveLength( 0 );
	} );

	it( 'takes a doc comment that starts with a longer tag, such as `@licensed` or `@license-x`, as a doc comment', () => {
		for ( const tag of [ '@licensed', '@license-x' ] ) {
			expect( parseThemeFile( `:root {\n\t/**\n\t * ${ tag } A tag.\n\t */\n\t--ck-example: red;\n}` ).docComments )
				.toHaveLength( 1 );
		}
	} );

	it( 'links a doc comment to the declaration below it across an empty `/**/`, which is not a doc comment', () => {
		const { docComments: comments, declarations: declared } = parseThemeFile(
			':root {\n\t/**\n\t * A token.\n\t */\n\t/**/\n\t--ck-example: red;\n}'
		);

		expect( comments ).toHaveLength( 1 );
		expect( comments[ 0 ].target ).toBe( declared[ 0 ].start );
	} );

	it( 'finds the target of a doc comment followed by very many declarations', () => {
		const source = ':root {\n\t/**\n\t * A token.\n\t */\n' + '\t--ck-example: red;\n'.repeat( 200000 ) + '}';
		const { docComments: comments, declarations: declared } = parseThemeFile( source );

		expect( comments[ 0 ].target ).toBe( declared[ 0 ].start );
	} );

	it( 'returns no root rule for a file without one', () => {
		expect( parseThemeFile( '.ck-example { color: red; }' ).rootRule ).toBe( null );
	} );
} );

describe( 'parseDocComment()', () => {
	it( 'reads a tag followed by a tab', () => {
		expect( parseDocComment( '*\n * A token.\n * @pair\t--ck-a\n * @deprecated\t--ck-b\n ' ) )
			.toEqual( { text: 'A token.', pairs: [ '--ck-a' ], deprecated: '--ck-b' } );
	} );

	it( 'returns the text without the tags, the pairs, and the replacement', () => {
		expect( parseDocComment( '*\n * An alias.\n * Use the other one.\n * @pair --ck-a\n * @pair --ck-b\n * @deprecated --ck-c\n ' ) )
			.toEqual( { text: 'An alias. Use the other one.', pairs: [ '--ck-a', '--ck-b' ], deprecated: '--ck-c' } );
	} );

	it( 'reads a tag on the first line of a doc comment that opens with `/***`', () => {
		expect( parseDocComment( '** @pair --ck-a\n * A token.\n ' ) )
			.toEqual( { text: 'A token.', pairs: [ '--ck-a' ], deprecated: null } );
	} );

	it( 'reads the lines of a doc comment with any line break of CSS', () => {
		const expected = { text: 'A token. More text.', pairs: [ '--ck-a' ], deprecated: null };

		expect( parseDocComment( '*\r\n * A token.\r\n * More text.\r\n * @pair --ck-a\r\n ' ) ).toEqual( expected );
		expect( parseDocComment( '*\r * A token.\r * More text.\r * @pair --ck-a\r ' ) ).toEqual( expected );
		expect( parseDocComment( '*\n * A token.\f * More text.\n * @pair --ck-a\n ' ) ).toEqual( expected );
		expect( parseDocComment( '*\n * A token.\n * More text.\f * @pair --ck-a\n ' ) ).toEqual( expected );
	} );

	it( 'does not take a line separator, which is not a line break of CSS, as the end of a line', () => {
		expect( parseDocComment( '*\n * A token.\u2028 * @pair --ck-a\n ' ) )
			.toEqual( { text: 'A token.\u2028 * @pair --ck-a', pairs: [], deprecated: null } );
	} );

	it( 'keeps a line that starts with `@` but no tag name in the text', () => {
		expect( parseDocComment( '*\n * A token.\n * @ 2x scale.\n ' ).text ).toBe( 'A token. @ 2x scale.' );
	} );

	it( 'gives nothing for a tag without a name', () => {
		expect( parseDocComment( '*\n * A token.\n * @pair\n * @deprecated\n ' ) )
			.toEqual( { text: 'A token.', pairs: [], deprecated: null } );
	} );
} );

describe( 'hasDescription()', () => {
	it( 'takes a doc comment with text as a description', () => {
		expect( hasDescription( { value: '*\n * A token.\n * @pair --ck-a\n ' } ) ).toBe( true );
	} );

	it( 'does not take a missing, empty, or tags-only doc comment as a description', () => {
		expect( hasDescription( null ) ).toBe( false );
		expect( hasDescription( { value: '*\n ' } ) ).toBe( false );
		expect( hasDescription( { value: '*\n *\n *\n ' } ) ).toBe( false );
		expect( hasDescription( { value: '*\n * @pair --ck-a\n * @deprecated --ck-b\n ' } ) ).toBe( false );
	} );
} );

describe( 'isMultiLineComment()', () => {
	it( 'takes a doc comment with any line break of CSS as multi-line', () => {
		for ( const lineBreak of [ '\n', '\r\n', '\r', '\f' ] ) {
			expect( isMultiLineComment( `*${ lineBreak } * A token.${ lineBreak } ` ) ).toBe( true );
		}
	} );

	it( 'takes a doc comment without a line break of CSS as one-line', () => {
		expect( isMultiLineComment( '* A token. ' ) ).toBe( false );
		expect( isMultiLineComment( '*\u2028 * A token.\u2028 ' ) ).toBe( false );
	} );
} );

describe( 'matchTokenTags() and matchTagNames()', () => {
	const COMMENT = '*\n * A token.\n * @pair --ck-a\n * @pairing --ck-b\n * @deprecated --ck-c\n ';

	it( 'return the tags with a token name and the names of all tags', () => {
		expect( matchTokenTags( COMMENT ) ).toEqual( [
			{ tag: 'pair', value: '--ck-a' },
			{ tag: 'deprecated', value: '--ck-c' }
		] );
		expect( matchTagNames( COMMENT ) ).toEqual( [ 'pair', 'pairing', 'deprecated' ] );
	} );

	it( 'read a tag after any indentation that the text of the comment skips, such as a no-break space', () => {
		const comment = '*\n * A token.\n \u00a0@pair --ck-a\n *\u000b@foo\n ';

		expect( matchTokenTags( comment ) ).toEqual( [ { tag: 'pair', value: '--ck-a' } ] );
		expect( matchTagNames( comment ) ).toEqual( [ 'pair', 'foo' ] );
		expect( parseDocComment( comment ) ).toEqual( { text: 'A token.', pairs: [ '--ck-a' ], deprecated: null } );
	} );

	it( 'return quickly for a line with a long indentation and no tag', () => {
		const comment = '*\n' + ' '.repeat( 300000 ) + 'x';

		expect( matchTokenTags( comment ) ).toEqual( [] );
		expect( matchTagNames( comment ) ).toEqual( [] );
	} );

	it( 'return quickly for a doc comment with many blank lines', () => {
		const comment = '*' + ' \n'.repeat( 20000 );

		expect( matchTokenTags( comment ) ).toEqual( [] );
		expect( matchTagNames( comment ) ).toEqual( [] );
	} );
} );
