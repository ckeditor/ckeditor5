/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * Validates the doc comments that describe the theme tokens (CSS custom properties). The format is described in
 * the "Describing tokens" section of `packages/ckeditor5-ui/docs/framework/theme-token-naming.md`:
 *
 * 1. A doc comment (`/** … *\/`) describes the declaration or the rule that follows it. Only whitespace and plain
 *    comments can be between them, so a doc comment followed by anything else, such as `;`, `}`, or another doc
 *    comment, describes nothing and is an error. The same association decides which token or file has a description.
 *    A license header in the doc comment form, whose first line starts with the `@license` tag, is not a doc comment.
 * 2. A doc comment must not be placed inside a value, because comments inside values are kept in the built styles.
 * 3. A doc comment must use the multi-line form, also for a single sentence.
 * 4. A doc comment above a token is read only in the top-level `:root, :host` rules (direct children of the
 *    stylesheet), outside the at-rules nested in them, such as `@media`. It must not describe a token declared
 *    anywhere else.
 * 5. A doc comment can use only the `@pair` and `@deprecated` tags. Every tag must name a declared token and must not
 *    end with a dot. A doc comment can have many `@pair` tags, but only one `@deprecated` tag.
 * 6. The tags belong to a token, so they can only be used in a doc comment that describes a token declaration.
 * 7. Every file in `ckeditor5-ui/theme/globals/` with a top-level `:root, :host` rule, except the files in
 *    `FILES_WITHOUT_DOC_COMMENTS`, must have a description: a doc comment above its first top-level `:root, :host` rule
 *    with text besides its tags. A component file needs no file description, because the tokens of a component are
 *    described one by one.
 * 8. Every token in the top-level `:root, :host` rules of the files in `ckeditor5-ui/theme/globals/` and
 *    `ckeditor5-ui/theme/components/` must have a description: a doc comment with text besides its tags. The exceptions
 *    are the files in `FILES_WITHOUT_DOC_COMMENTS` and the steps of a scale listed in `FILES_WITHOUT_TOKEN_DESCRIPTIONS`,
 *    which the file description explains.
 * 9. Every file in `FILES_WITHOUT_DOC_COMMENTS` must be in a directory of `DESCRIBED_DIRECTORIES`, and every file in
 *    `FILES_WITHOUT_TOKEN_DESCRIPTIONS` in `ckeditor5-ui/theme/globals/`, because only a file description explains
 *    the steps of a scale. A listed file must exist and have a top-level `:root, :host` rule, so that a moved or renamed
 *    file is not skipped without a warning.
 * 10. A file must not be listed in both maps.
 * 11. The `steps` pattern of a file in `FILES_WITHOUT_TOKEN_DESCRIPTIONS`, matched against the whole token name, must
 *     match at least one token in the top-level `:root, :host` rules of the file, and at least one of the matched
 *     tokens must have no description, so that a stale pattern or an exception that is no longer needed is removed.
 *
 * Rules 7 to 11 apply to the files of `ckeditor5-ui`, so they are checked only when the validated packages include it.
 *
 * The doc comments are read with `scripts/docs/theme-tokens/theme-token-doc-comments.mjs`, which the extractor of the
 * theme token reference also uses, so the reference shows the descriptions that this check validates.
 *
 * Options:
 *   --base-packages <path>  Path to another packages directory, absolute or relative to the working directory, whose
 *                           tokens can be named by tags, while its own files are not validated by this run. Used by
 *                           repositories that build on top of the open-source packages.
 */

import { globSync, readFileSync } from 'node:fs';
import { styleText } from 'node:util';
import upath from 'upath';
import minimist from 'minimist';
import { PACKAGES_DIRECTORY } from './release/utils/constants.mjs';
import {
	TOKEN_TAG_EXAMPLES,
	hasDescription,
	isMultiLineComment,
	matchTagNames,
	matchTokenTags,
	parseThemeFile
} from './docs/theme-tokens/theme-token-doc-comments.mjs';

// The directories, relative to the packages directory, whose files with tokens must have doc comments, and whether
// a file there also needs a file description. Foundation and semantic files describe their scales and groups in the file
// description, while the tokens of a component are described one by one.
const DESCRIBED_DIRECTORIES = [
	{ path: 'ckeditor5-ui/theme/globals/', requiresFileDescription: true },
	{ path: 'ckeditor5-ui/theme/components/', requiresFileDescription: false }
];

/**
 * Files in `DESCRIBED_DIRECTORIES`, relative to the packages directory, that declare tokens on `:root, :host` but need no
 * doc comments, with the reason for each.
 */
const FILES_WITHOUT_DOC_COMMENTS = new Map( [
	[ 'ckeditor5-ui/theme/globals/colors/_legacy-misc.css', 'Legacy color tokens kept for backward compatibility.' ],
	[ 'ckeditor5-ui/theme/globals/_evaluationbadge.css', 'Component tokens of the evaluation badge.' ],
	[ 'ckeditor5-ui/theme/globals/_legacy-foundation-aliases.css', 'Aliases of renamed tokens, listed in the migration guide.' ],
	[ 'ckeditor5-ui/theme/globals/_poweredby.css', 'Component tokens of the "Powered by" badge.' ],
	[ 'ckeditor5-ui/theme/globals/_reset.css', 'The reset styles, with one size token explained by a plain comment.' ],
	[ 'ckeditor5-ui/theme/globals/_scrollbars.css', 'Component tokens of the scrollbars.' ]
] );

/**
 * Files, relative to the packages directory, in a directory of `DESCRIBED_DIRECTORIES` that requires a file description
 * (currently only `ckeditor5-ui/theme/globals/`). They must have a file description, but their scale steps do not need one.
 * A component file has no file description to explain the steps, so it cannot be listed here.
 *
 * Unlike `FILES_WITHOUT_DOC_COMMENTS`, an entry does not exempt the whole file: `steps` is a pattern that lists
 * the exempted steps, so every other token of the file still needs a doc comment. The check matches the whole token name
 * against it (see `ANCHORED_STEPS`), so a top-level alternation cannot exempt a token that only starts or ends with
 * a step.
 */
const FILES_WITHOUT_TOKEN_DESCRIPTIONS = new Map( [
	[ 'ckeditor5-ui/theme/globals/_border.css', {
		reason: 'The steps of the border width scale, described by the file description.',
		steps: /--ck-border-width-(thin|thick)/
	} ],
	[ 'ckeditor5-ui/theme/globals/_fonts.css', {
		reason: 'The steps of the font size and weight scales, described by the file description.',
		steps: /--ck-font-(size-(base|xs|sm|md|lg|xl|2xl)|weight-(normal|medium|semibold|bold))/
	} ],
	[ 'ckeditor5-ui/theme/globals/_rounded.css', {
		reason: 'The steps of the radius scale, described by the file description.',
		steps: /--ck-radius-(base|xs|sm|md|lg|xl)/
	} ],
	[ 'ckeditor5-ui/theme/globals/_semantic-spacing.css', {
		reason: 'The padding and gap tiers, described by the file description.',
		steps: /--ck-spacing-(padding|gap)(-(tight|compact|snug|comfortable|spacious))?/
	} ],
	[ 'ckeditor5-ui/theme/globals/_shadow.css', {
		reason: 'The steps of the shadow scale, described by the file description.',
		steps: /--ck-shadow-(md|lg|xl)/
	} ],
	[ 'ckeditor5-ui/theme/globals/_spacing.css', {
		reason: 'The steps of the spacing scale, described by the file description.',
		steps: /--ck-spacing-(base|2xs|xs|sm|md|lg|xl)/
	} ],
	[ 'ckeditor5-ui/theme/globals/_transition.css', {
		reason: 'The steps of the duration scale, described by the file description.',
		steps: /--ck-duration-(fast|base|slow|slower)/
	} ],
	[ 'ckeditor5-ui/theme/globals/_width.css', {
		reason: 'The steps of the width scale, described by the file description.',
		steps: /--ck-width-(xs|sm|md|lg|xl|2xl)/
	} ],
	[ 'ckeditor5-ui/theme/globals/_zindex.css', {
		reason: 'The steps of the z-index scale, described by the file description.',
		steps: /--ck-z-(base|overlay|modal)/
	} ]
] );

// The `steps` patterns of `FILES_WITHOUT_TOKEN_DESCRIPTIONS`, wrapped in anchors, by the file. They are built once from the
// hardcoded map, so no input of the script, such as a command line argument, takes part in a pattern. Each pattern is
// reused, so the `g` and `y` flags are dropped: they would make `test()` continue from the previous match.
const ANCHORED_STEPS = new Map( [ ...FILES_WITHOUT_TOKEN_DESCRIPTIONS ].map( ( [ id, { steps } ] ) => [
	id,
	new RegExp( `^(?:${ steps.source })$`, steps.flags.replace( /[gy]/g, '' ) )
] ) );

const { 'base-packages': basePackages } = minimist( process.argv.slice( 2 ), {
	string: [ 'base-packages' ]
} );

const errors = [];
const declaredTokens = new Set();
const tokenTags = [];
// The tokens of the top-level `:root, :host` rules of the validated files, by the file path relative to the packages
// directory, each with the information whether it has a description.
const rootTokensByFile = new Map();
const files = collectFiles( upath.join( process.cwd(), PACKAGES_DIRECTORY ) );

// A wrong path would otherwise pass the check without validating anything.
if ( !files.length ) {
	errors.push( `No theme style sheets were found in "${ PACKAGES_DIRECTORY }". Run the check from the repository root.` );
}

for ( const file of files ) {
	analyzeFile( file, { validate: true } );
}

if ( basePackages ) {
	const baseFiles = collectFiles( upath.resolve( process.cwd(), basePackages ) );

	if ( !baseFiles.length ) {
		errors.push( `No theme style sheets were found in the base packages "${ basePackages }". Check the --base-packages path.` );
	}

	// The base packages only extend the tokens that tags can name. Their files are validated by their
	// own repository.
	for ( const file of baseFiles ) {
		analyzeFile( file, { validate: false } );
	}
}

validateTokenTags();
validateExceptionMaps();

if ( errors.length ) {
	console.log( styleText( [ 'red', 'bold' ], 'Found problems with the theme token doc comments:' ) );
	errors.forEach( error => console.log( styleText( 'red', ` - ${ error }` ) ) );
	process.exit( 1 );
} else {
	console.log( styleText( 'green', 'The theme token doc comments follow the format.' ) );
}

function collectFiles( packagesDir ) {
	return globSync( upath.join( packagesDir, '*', 'theme', '**', '*.css' ) )
		.map( filePath => ( {
			path: upath.normalize( filePath ),
			id: upath.relative( packagesDir, upath.normalize( filePath ) )
		} ) )
		.sort( ( a, b ) => a.path.localeCompare( b.path ) );
}

function analyzeFile( file, { validate } ) {
	const source = readFileSync( file.path, 'utf-8' );
	const { docComments, declarations, rootTokens, rootRule } = parseThemeFile( source );
	// The tags with a token name of each doc comment, read once for both loops below.
	const tagsByComment = new Map( docComments.map( comment => [ comment, matchTokenTags( comment.value ) ] ) );

	for ( const declaration of declarations ) {
		if ( declaration.isToken ) {
			declaredTokens.add( declaration.property );
		}
	}

	for ( const comment of docComments ) {
		const location = formatLocation( file.path, comment.line );
		const matches = tagsByComment.get( comment );

		for ( const { tag, value } of matches ) {
			tokenTags.push( { tag, value, location, validate } );
		}

		if ( !validate ) {
			continue;
		}

		// A token has a single replacement.
		if ( matches.filter( ( { tag } ) => tag === 'deprecated' ).length > 1 ) {
			errors.push( `The doc comment in ${ location } has more than one @deprecated tag.` );
		}

		for ( const tag of matchTagNames( comment.value ) ) {
			if ( !Object.hasOwn( TOKEN_TAG_EXAMPLES, tag ) ) {
				const knownTags = Object.keys( TOKEN_TAG_EXAMPLES ).map( name => `@${ name }` ).join( ', ' );

				errors.push( `The doc comment in ${ location } has an unknown @${ tag } tag. Use one of: ${ knownTags }.` );
			}
		}
	}

	if ( !validate ) {
		return;
	}

	for ( const comment of docComments ) {
		const location = formatLocation( file.path, comment.line );

		if ( declarations.some( declaration => comment.start > declaration.start && comment.start < declaration.end ) ) {
			errors.push( `The doc comment in ${ location } is placed inside a value. Move it above the declaration.` );
			continue;
		}

		if ( !isMultiLineComment( comment.value ) ) {
			errors.push( `The doc comment in ${ location } must use the multi-line form.` );
		}

		if ( comment.target === null ) {
			errors.push( `The doc comment in ${ location } does not describe anything. Put a declaration or a rule below it.` );
			continue;
		}

		// A doc comment of a rule has no target declaration, so it describes something, but not a token. It must not have
		// token tags, which is checked below.
		const declaration = comment.targetDeclaration;
		const isTokenDeclaration = !!declaration?.isToken;

		if ( isTokenDeclaration && !declaration.isInRootRule ) {
			errors.push(
				`The doc comment in ${ location } describes "${ declaration.property }" outside the top-level ` +
				'":root, :host" rules, where tools do not read it. Describe the token where it is declared on ":root, :host".'
			);
		}

		const tags = new Set( tagsByComment.get( comment ).map( ( { tag } ) => `@${ tag }` ) );

		if ( tags.size && !isTokenDeclaration ) {
			errors.push(
				`The doc comment in ${ location } has the ${ [ ...tags ].join( ' and ' ) } ${ tags.size > 1 ? 'tags' : 'tag' }, ` +
				'but it does not describe a token. Move the tags to the doc comment of the token that they belong to.'
			);
		}
	}

	if ( !rootRule ) {
		return;
	}

	rootTokensByFile.set( file.id, rootTokens.map( token => ( { ...token, isDescribed: hasDescription( token.docComment ) } ) ) );

	const describedDirectory = getDescribedDirectory( file.id );

	if ( !describedDirectory || FILES_WITHOUT_DOC_COMMENTS.has( file.id ) ) {
		return;
	}

	if ( describedDirectory.requiresFileDescription && !hasDescription( rootRule.docComment ) ) {
		errors.push(
			`${ formatLocation( file.path, rootRule.line ) }: the file has no description. ` +
			( rootRule.docComment ?
				'Write the description in the doc comment above its first ":root, :host" rule, which has no text.' :
				'Add a doc comment above its first ":root, :host" rule, or list the file in FILES_WITHOUT_DOC_COMMENTS ' +
				'with the reason.' )
		);
	}

	const steps = ANCHORED_STEPS.get( file.id );

	for ( const token of rootTokensByFile.get( file.id ) ) {
		if ( token.isDescribed || ( steps && steps.test( token.property ) ) ) {
			continue;
		}

		if ( token.docComment ) {
			errors.push(
				`"${ token.property }" has no description (${ formatLocation( file.path, token.line ) }). ` +
				`Its doc comment has no text${ matchTagNames( token.docComment.value ).length ? ' besides the tags' : '' }. ` +
				'Write the description in it.'
			);

			continue;
		}

		// Only a file with a file description can explain the steps of a scale, so only there the hint names them.
		errors.push(
			`"${ token.property }" has no description (${ formatLocation( file.path, token.line ) }). ` +
			( describedDirectory.requiresFileDescription ?
				'Add a doc comment above it, or, if it is a step of the scale that the file description explains, ' +
				'add it to the `steps` of the file in FILES_WITHOUT_TOKEN_DESCRIPTIONS.' :
				'Add a doc comment above it.' )
		);
	}
}

/**
 * Checks that every `@pair` and `@deprecated` tag names a single declared token and does not end with a dot.
 */
function validateTokenTags() {
	for ( const { tag, value, location, validate } of tokenTags ) {
		if ( !validate ) {
			continue;
		}

		if ( value.endsWith( '.' ) ) {
			errors.push( `The @${ tag } tag in ${ location } must not end with a dot.` );
		}

		const name = value.replace( /\.$/, '' );

		if ( !/^--[\w-]+$/.test( name ) ) {
			errors.push( `The @${ tag } tag in ${ location } must name a single token, as in "${ TOKEN_TAG_EXAMPLES[ tag ] }".` );
		} else if ( !declaredTokens.has( name ) ) {
			errors.push( `The @${ tag } tag in ${ location } names "${ name }", which is not declared.` );
		}
	}
}

/**
 * Checks the maps of exceptions (rules 9 to 11): every listed file was validated and has a top-level `:root, :host`
 * rule, no file is listed in both maps, and the `steps` pattern of every file in `FILES_WITHOUT_TOKEN_DESCRIPTIONS`
 * matches a token of the file and at least one token without a description. The maps name files
 * of `ckeditor5-ui`, so the check is skipped in repositories that validate other packages and pass `ckeditor5-ui` as
 * a base package.
 */
function validateExceptionMaps() {
	if ( !files.some( file => file.id.startsWith( 'ckeditor5-ui/' ) ) ) {
		return;
	}

	for ( const [ mapName, map ] of [
		[ 'FILES_WITHOUT_DOC_COMMENTS', FILES_WITHOUT_DOC_COMMENTS ],
		[ 'FILES_WITHOUT_TOKEN_DESCRIPTIONS', FILES_WITHOUT_TOKEN_DESCRIPTIONS ]
	] ) {
		// The steps of a scale are explained by a file description, so only a directory that requires one can list them.
		const allowedDirectories = DESCRIBED_DIRECTORIES
			.filter( directory => map === FILES_WITHOUT_DOC_COMMENTS || directory.requiresFileDescription );

		for ( const id of map.keys() ) {
			if ( !allowedDirectories.includes( getDescribedDirectory( id ) ) ) {
				const directories = allowedDirectories.map( ( { path } ) => `"${ path }"` ).join( ' or ' );

				errors.push( `"${ id }" is listed in ${ mapName }, but only the files in ${ directories } can be listed there.` );
			} else if ( !rootTokensByFile.has( id ) ) {
				errors.push( `"${ id }" is listed in ${ mapName }, but it does not exist or has no ":root, :host" rule.` );
			}
		}
	}

	for ( const [ id, steps ] of ANCHORED_STEPS ) {
		if ( FILES_WITHOUT_DOC_COMMENTS.has( id ) ) {
			errors.push( `"${ id }" is listed both in FILES_WITHOUT_DOC_COMMENTS and in FILES_WITHOUT_TOKEN_DESCRIPTIONS.` );
			continue;
		}

		// A file that does not exist or has no root rule is already reported above.
		if ( !rootTokensByFile.has( id ) ) {
			continue;
		}

		const steppedTokens = rootTokensByFile.get( id ).filter( token => steps.test( token.property ) );

		if ( !steppedTokens.length ) {
			errors.push(
				`The steps of "${ id }" in FILES_WITHOUT_TOKEN_DESCRIPTIONS match no token of the file. Update the pattern ` +
				'or remove the file from the map.'
			);
		} else if ( steppedTokens.every( token => token.isDescribed ) ) {
			errors.push(
				`Every step of "${ id }" in FILES_WITHOUT_TOKEN_DESCRIPTIONS has a description. Remove the file from ` +
				'FILES_WITHOUT_TOKEN_DESCRIPTIONS.'
			);
		}
	}
}

/**
 * Returns the entry of `DESCRIBED_DIRECTORIES` that holds the file with the given ID, or `undefined`.
 */
function getDescribedDirectory( id ) {
	return DESCRIBED_DIRECTORIES.find( ( { path } ) => id.startsWith( path ) );
}

function formatLocation( filePath, line ) {
	return `${ upath.relative( process.cwd(), filePath ) }:${ line }`;
}
