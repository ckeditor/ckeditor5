/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * Renders the theme token panels of the UI components guide: one collapsible panel per variant or state of a component,
 * with a row per token. The data of a component, in `component-tokens/`, lists its CSS files, the tokens of each panel
 * with the states that they style, the notes, and the footer. The renderer computes the rest from the theme files:
 *
 * * the description, from the doc comment of the token, which the theme token doc comment check validates;
 * * the default value, resolved through the `var()` chains, as in the theme token reference;
 * * the source of a value: "from" the tokens that the declared value reads;
 * * for a token declared `initial`, which has no value of its own, where it is read: it "follows" another token,
 *   "inherits" the property, or "falls back to" a plain value given at the point of use;
 * * for a deprecated token, the token to use instead.
 *
 * Values resolve against the `:root` tokens of the theme globals and of every component file, because components read
 * the tokens of other components.
 *
 * Umberto calls the module of an `{@exec …}` expression without arguments, so every panel has a one-line module in
 * `panels/`, and `panels/assets.cjs` adds the styles and the script of the panels to the page once.
 *
 * The documentation website also publishes the page as Markdown for AI agents. Its converter removes `button` elements,
 * elements with `aria-label`, and elements with `role="presentation"`, together with their content, as described in
 * `build-theme-token-reference.cjs`. The panels use them only on the parts that must not be in the Markdown: the copy
 * button, the anchor link, the column headers, the color dots, and the footer. The token names, the descriptions, and
 * the default values stay.
 */

const path = require( 'node:path' );
const { globSync, readFileSync, statSync } = require( 'node:fs' );
const { inspect } = require( 'node:util' );
const { parse, walk, generate } = require( '@eslint/css-tree' );
const { extractThemeTokens } = require( './extract-theme-tokens.mjs' );
const { parseThemeFile } = require( './theme-token-doc-comments.mjs' );
const {
	THEME_PATH,
	LAYERS,
	MAX_RESOLVE_DEPTH,
	COPY_ICON,
	isTokenSet,
	resolve,
	simplifyCalc,
	getPreviewType,
	getFollowedTokens,
	resolveAlias,
	getAliasTarget,
	addDeclarations,
	findClosingParenthesis,
	findTopLevelComma,
	getPageAsset,
	escape
} = require( './build-theme-token-reference.cjs' );

// The directory with `globals/` and `components/` of the `ckeditor5-ui` theme.
const UI_THEME_PATH = path.dirname( THEME_PATH );

// The directory with the data of the components, one `<componentId>.cjs` file per component.
const DATA_PATH = path.join( __dirname, 'component-tokens' );

const STATE_LABELS = {
	hover: 'Hover',
	active: 'Pressed',
	focus: 'Focus',
	disabled: 'Disabled',
	on: 'On',
	off: 'Off',
	open: 'Open',
	error: 'Error',
	selected: 'Selected'
};

// The keys of the data of a component, of a panel, and of a token entry. A key that the renderer does not know, such as
// a leftover `description` or a misspelled `note`, would be ignored without a word, so the renderer throws instead, and
// the script tests fail. The docs build only logs the error and leaves the `{@exec …}` text on the page.
//
// The `unset` key of a token entry describes in words what a token declared `initial` gives while it is not set, for
// a token with different defaults in the reads that the panel compares: the reads in the CSS files that the data file
// of the token lists in `files`, or the reads in all component files of the UI theme when those give no default. An
// example is a border color that keeps the resting border of each variant. The row shows it after "Not set", so it
// continues that phrase, as in `unset: 'keeps the resting border of the button'`. The popover of a link that
// leads to this token, directly or through other tokens, ends with the same text, so the text must hold for the token
// of that row too, unless the reads that lead to this token all have the same further fallback, and the panel can
// follow it to a value: then the popover follows that fallback (see `getFurtherFallback()`). A token with one default
// shows the default that the renderer finds, so `unset` throws for it (see `validateUnsetTexts()`).
const DATA_KEYS = {
	component: { required: [ 'id', 'files', 'panels' ], optional: [ 'footer' ] },
	panel: { required: [ 'id', 'label', 'tokens' ], optional: [ 'note' ] },
	token: { required: [ 'name' ], optional: [ 'state', 'unset' ] }
};

// What to do instead of a key of the old data format.
const REMOVED_KEY_HINTS = {
	file: 'List the CSS files in `files` instead.',
	description: 'The description comes from the doc comment of the token in its CSS file.'
};

const PALETTE_ICON =
	'<svg class="ck-token-panel__icon" viewBox="0 0 16 16" aria-hidden="true">' +
		'<path d="M8 1.75a6.25 6.25 0 1 0 0 12.5c.9 0 1.4-.6 1.4-1.3 0-.4-.2-.7-.4-1-.2-.3-.4-.6-.4-1 0-.8.6-1.3 1.4-1.3h1.6' +
			'a2.6 2.6 0 0 0 2.6-2.6C14.2 4.1 11.4 1.75 8 1.75Z" fill="none" stroke="currentColor" stroke-width="1.4" ' +
			'stroke-linejoin="round"/>' +
		'<circle cx="4.9" cy="7.4" r=".9" fill="currentColor"/>' +
		'<circle cx="6.9" cy="4.7" r=".9" fill="currentColor"/>' +
		'<circle cx="10.1" cy="4.8" r=".9" fill="currentColor"/>' +
	'</svg>';

const CHEVRON_ICON =
	'<svg class="ck-token-panel__chevron" viewBox="0 0 16 16" aria-hidden="true" role="presentation">' +
		'<path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" ' +
			'stroke-linejoin="round"/>' +
	'</svg>';

const LINK_ICON =
	'<svg viewBox="0 0 16 16" aria-hidden="true">' +
		'<path d="M6.5 9.5a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2l-.6.6M9.5 6.5a3 3 0 0 0-4.2 0l-2 2a3 3 0 0 0 4.2 4.2l.6-.6" ' +
			'fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
	'</svg>';

// The color dots in the header of a panel show up to this many colors.
const MAX_DOTS = 5;

// A `{@link …}` expression in a text of the data, in a group, so that splitting a text keeps the expressions.
const LINK_EXPRESSION = /(\{@link [^}]+\})/;

// How a token declared `initial` that inherits a property describes the inherited value. The UI sets the text color on
// its elements, so a token that inherits `color` takes the UI text color. Any other property is named as it is.
const INHERITED_VALUES = {
	color: 'the UI text color'
};

// The data and the context of the components whose panels were rendered, by the path of the data file, so the theme
// files are parsed once per component instead of once per panel. See `getCachedComponent()`.
const componentCache = new Map();

// The theme read from the files of a theme directory, shared by all components. See `getThemeContext()`.
const themeCache = new Map();

// The modification time of each data file when it was last loaded, whichever component loaded it. See `loadDataFile()`.
const dataLoadTimes = new Map();

module.exports = {
	renderComponentTokenPanel,
	renderComponentTokenPanelAssets,
	// The helpers below are exported for the tests.
	STATE_LABELS,
	createComponentTokenPanel,
	collectComponentContext,
	collectThemeContext,
	getCachedComponent,
	findComponentFileHomes,
	getPointOfUse,
	findPointOfUse,
	getChain
};

/**
 * Renders one panel of a component, as listed in `component-tokens/<componentId>.cjs`.
 */
function renderComponentTokenPanel( componentId, panelId ) {
	const dataPath = path.join( DATA_PATH, `${ componentId }.cjs` );

	// The id is a file name, so a path such as `../panels/assets` cannot load another module as data.
	if ( !/^[\w-]+$/.test( componentId ) || !statSync( dataPath, { throwIfNoEntry: false } ) ) {
		throw new Error( `There is no token panel data for the "${ componentId }" component in ${ getDataFileName( dataPath ) }.` );
	}

	const entry = getCachedComponent( dataPath, UI_THEME_PATH );

	// The tokens of the theme token reference are read with the rest of the entry, so they are read again after an edit too.
	entry.referenceTokens ??= getReferenceTokens();

	return createComponentTokenPanel( {
		component: entry.component,
		panelId,
		themePath: UI_THEME_PATH,
		referenceTokens: entry.referenceTokens,
		pageTokens: entry.pageTokens,
		context: entry.context
	} );
}

/**
 * Returns the data of a component, its context, and the page tokens: the tokens listed by every data file in the directory
 * of the given one. They are loaded again only when a data file or a theme file changes. The documentation server keeps
 * this module loaded between builds, so a cache without the modification times would show the old values after an edit.
 */
function getCachedComponent( dataPath, themePath ) {
	// `require()` reads a relative path as the name of a package, so the paths are made absolute.
	dataPath = path.resolve( dataPath );
	themePath = path.resolve( themePath );

	const dataFiles = listFiles( path.dirname( dataPath ), '*.cjs' );
	const themeFiles = listThemeFiles( themePath );
	const themeVersion = getVersion( themeFiles );
	const version = `${ getVersion( dataFiles ) }|${ themeVersion }`;
	const cached = componentCache.get( dataPath );

	if ( cached && cached.version === version ) {
		return cached;
	}

	const component = loadDataFile( dataPath );
	// Only the token entries and the files of the other data files are read, and they are not validated, so a mistake in their
	// panels does not stop the panels of this component. A popover checks only that such a text has words and that the token has
	// different defaults (see `getUnsetText()`). The rest is checked when the panels of that data file are rendered.
	// A data file that cannot be loaded, or that does not export an object, stops them all, and the error names it.
	const homeFiles = new Map();
	const pageUnsetTexts = new Map();
	const pageEntries = new Map();
	const dataFileOfCssFile = new Map();

	for ( const listedPath of dataFiles ) {
		const data = loadDataFile( listedPath );
		const listedDataFile = getDataFileName( listedPath );
		const files = asList( data.files ).filter( isText );

		for ( const file of files ) {
			dataFileOfCssFile.set( file, listedDataFile );
		}

		// The text, the files, and the entry of a token come from the same data file, also when two data files list the token.
		for ( const tokenEntry of getTokenEntries( data ) ) {
			const { name, unset } = tokenEntry;

			homeFiles.set( name, files );
			pageEntries.set( name, { tokenEntry, dataFile: listedDataFile } );

			if ( isText( unset ) ) {
				pageUnsetTexts.set( name, unset );
			} else {
				pageUnsetTexts.delete( name );
			}
		}
	}

	const entry = {
		version,
		component,
		pageTokens: new Set( homeFiles.keys() ),
		context: collectComponentContext( component, themePath, getThemeContext( themePath, themeVersion ), {
			dataFile: getDataFileName( dataPath ),
			homeFiles,
			pageUnsetTexts,
			pageEntries,
			dataFileOfCssFile
		} )
	};

	componentCache.set( dataPath, entry );

	return entry;
}

/**
 * Loads a data file. Node caches a required module, so a data file that changed since it was last loaded is removed from
 * the cache of `require()` first. The time of the last load is kept for the whole module, because every component loads
 * the data files of the others for the page tokens.
 *
 * The docs build logs only the message of an error, so an error of a data file that cannot be loaded, such as a syntax
 * error, gets the name of the file.
 */
function loadDataFile( dataPath ) {
	const modified = statSync( dataPath ).mtimeMs;
	const cacheKey = require.resolve( dataPath );
	let data;

	if ( dataLoadTimes.get( cacheKey ) !== modified ) {
		delete require.cache[ cacheKey ];
		dataLoadTimes.set( cacheKey, modified );
	}

	try {
		data = require( cacheKey );
	} catch ( error ) {
		throw new Error( `The token panel data in ${ getDataFileName( dataPath ) } cannot be loaded: ${ error.message }`,
			{ cause: error } );
	}

	if ( !isPlainObject( data ) ) {
		throw new Error( `The token panel data in ${ getDataFileName( dataPath ) } must export an object.` );
	}

	return data;
}

// Returns the name of a data file as the errors give it, such as `component-tokens/button.cjs`.
function getDataFileName( dataPath ) {
	return `${ path.basename( path.dirname( dataPath ) ) }/${ path.basename( dataPath ) }`;
}

function isPlainObject( value ) {
	return value !== null && typeof value === 'object' && !Array.isArray( value );
}

/**
 * Returns the theme of the given directory, read again only when one of its files changes.
 */
function getThemeContext( themePath, themeVersion ) {
	const cached = themeCache.get( themePath );

	if ( cached && cached.version === themeVersion ) {
		return cached.theme;
	}

	const theme = collectThemeContext( themePath );

	themeCache.set( themePath, { version: themeVersion, theme } );

	return theme;
}

function listFiles( directory, pattern ) {
	return globSync( pattern, { cwd: directory } ).sort().map( file => path.join( directory, file ) );
}

function listThemeFiles( themePath ) {
	return [ 'globals', 'components' ].flatMap( directory => listFiles( path.join( themePath, directory ), '**/*.css' ) );
}

// A file removed after it was listed, such as during an atomic save of an editor, changes the version too.
function getVersion( files ) {
	return files.map( file => `${ file }:${ statSync( file, { throwIfNoEntry: false } )?.mtimeMs ?? 'removed' }` ).join( '|' );
}

// Returns the token entries that a data file lists, with a name, and skips the parts of a wrong shape, which only the
// panels of that data file report.
function getTokenEntries( component ) {
	return asList( component.panels )
		.flatMap( panel => asList( panel && panel.tokens ) )
		.filter( token => isPlainObject( token ) && isText( token.name ) );
}

// Returns the `unset` texts of the tokens that a data file lists, by token name.
function getUnsetTexts( component ) {
	return new Map( getTokenEntries( component )
		.filter( token => isText( token.unset ) )
		.map( token => [ token.name, token.unset ] ) );
}

function asList( value ) {
	return Array.isArray( value ) ? value : [];
}

/**
 * Renders the styles and the script of the panels. A page with panels inserts it once, before the first panel.
 */
function renderComponentTokenPanelAssets() {
	return `<style>${ getPageAsset( 'component-token-panel.css', 'css' ) }</style>` +
		`<script>${ getPageAsset( 'component-token-panel-page.js', 'js' ) }</script>`;
}

/**
 * Renders one panel of the given component data. The tests use it with fixture files, so that changes in the theme do not
 * change their output. The page tokens are the tokens whose rows are on the page, so a source token links to its row.
 */
function createComponentTokenPanel( {
	component,
	panelId,
	themePath,
	referenceTokens,
	context = collectComponentContext( component, themePath ),
	pageTokens = context.panelTokens
} ) {
	const panel = component.panels.find( ( { id } ) => id === panelId );

	if ( !panel ) {
		throw new Error( `The ${ component.id } component has no "${ panelId }" token panel.` );
	}

	const rows = panel.tokens.map( ( { name, state } ) => {
		const token = context.tokens.get( name );

		return {
			name,
			description: token.description,
			states: getStates( state ),
			deprecated: token.deprecated,
			...describeValue( token, context )
		};
	} );
	const linkContext = { pageTokens, referenceTokens };
	const colors = [ ...new Set( rows.filter( row => row.preview === 'color' && row.resolved !== 'transparent' )
		.map( row => row.resolved ) ) ].slice( 0, MAX_DOTS );

	// The output is inserted into Markdown, so it must not contain line breaks followed by indentation.
	return (
		'<details class="ck-token-panel">' +
			'<summary class="ck-token-panel__summary">' +
				`<span class="ck-token-panel__title">${ PALETTE_ICON }Theme tokens</span>` +
				'<span class="ck-token-panel__sep"> (</span>' +
				`<code class="ck-token-panel__scope">${ escape( panel.label ) }</code>` +
				'<span class="ck-token-panel__sep">, </span>' +
				`<span class="ck-token-panel__count">${ rows.length }` +
					`<span class="ck-token-panel__sep"> ${ rows.length === 1 ? 'token' : 'tokens' }</span>` +
				'</span>' +
				'<span class="ck-token-panel__sep">)</span>' +
				( colors.length ?
					'<span class="ck-token-panel__dots" role="presentation" aria-hidden="true">' +
						colors.map( color => `<i style="background: ${ escape( color ) }"></i>` ).join( '' ) +
					'</span>' :
					'' ) +
				CHEVRON_ICON +
			'</summary>' +
			'<div class="ck-token-panel__header" role="presentation"><span>Token</span><span>Default value</span></div>' +
			rows.map( row => renderRow( row, context, linkContext ) ).join( '' ) +
			( panel.note ? `<p class="ck-token-panel__note">${ formatText( panel.note, linkContext ) }</p>` : '' ) +
			( component.footer ?
				`<p class="ck-token-panel__footer" role="presentation">${ escape( component.footer ) }</p>` :
				'' ) +
		'</details>'
	).replace( /\n\s*/g, ' ' );
}

/**
 * Reads the theme of the given directory: the `:root` declarations of the theme globals and of every component file, the
 * file that declares each token, the aliases, the tokens of each file, and the declarations outside of `:root` of every
 * component file, where the components read the tokens. It also maps the files of the theme globals to the titles of their
 * layers in the theme token reference, such as "Foundation". A token declared on `:root` with different values in two files,
 * or with two different values in one file, throws, as in the theme token reference (see `addDeclarations()`).
 */
function collectThemeContext( themePath, layers = LAYERS ) {
	const declarations = new Map();
	const declaredIn = new Map();
	const aliases = new Map();
	const tokensByFile = new Map();
	const usages = [];

	for ( const filePath of listThemeFiles( themePath ) ) {
		const file = toThemeRelative( filePath, themePath );
		const { tokens } = extractThemeTokens( filePath );

		addDeclarations( tokens, file, declarations, declaredIn );

		for ( const token of tokens ) {
			const target = getAliasTarget( token, file );

			if ( target ) {
				aliases.set( token.name, target );
			}
		}

		tokensByFile.set( file, tokens.map( token => ( { ...token, file } ) ) );

		if ( file.startsWith( 'components/' ) ) {
			usages.push( ...collectUsages( filePath, file ) );
		}
	}

	const layerOfFile = new Map( layers.flatMap( layer => layer.topics.flatMap( topic => {
		return topic.files.map( file => [ `globals/${ file }`, layer.title ] );
	} ) ) );

	return { declarations, declaredIn, aliases, tokensByFile, usages, layerOfFile };
}

/**
 * Collects what the rows of a component need: the theme, with the tokens of the component, the declarations that read
 * the tokens in the files of the component and in all component files, the names that the files of the component read or
 * declare, the tokens listed in its panels, the `unset` texts of its panels, and, when they are given, the files of the
 * data file that lists each token of the page (see `getHomeFiles()`), the `unset` texts of the other data files, which
 * only the popovers use (see `getUnsetText()`), and the entries of the tokens and the data file of each CSS file, which only
 * the error for a token with several defaults uses (see `describeMissingUnset()`).
 *
 * Every token that the files of the component declare on `:root` must be listed in exactly one panel, and a panel can list
 * only those tokens. Every listed token needs a description in its doc comment, every token name in a note must be read
 * or declared in the files of the component, and every `unset` text must pass `validateUnsetTexts()`. The errors about
 * the shape of the data name the data file, when it is given.
 */
function collectComponentContext( component, themePath, theme = collectThemeContext( themePath ),
	{ dataFile = null, homeFiles = new Map(), pageUnsetTexts = new Map(), pageEntries = new Map(), dataFileOfCssFile = null } = {} ) {
	validateComponentData( component, dataFile );

	const files = component.files;
	const fileList = joinList( files );
	const tokens = new Map();

	for ( const file of files ) {
		const fileTokens = theme.tokensByFile.get( file );

		if ( !fileTokens || !file.startsWith( 'components/' ) ) {
			throw new Error( `${ file }, listed in the files of the ${ component.id } token panels, is not a CSS file in the ` +
				'components/ directory of the theme.' );
		}

		for ( const token of fileTokens ) {
			// The same value in two files of the component, which the theme allows, gives one row.
			if ( !tokens.has( token.name ) ) {
				tokens.set( token.name, token );
			}
		}
	}

	// The id of the panel that lists each token.
	const panelIdOfToken = new Map();

	for ( const panel of component.panels ) {
		for ( const { name } of panel.tokens ) {
			const token = tokens.get( name );

			if ( !token ) {
				throw new Error( `${ name } is listed in the ${ component.id } token panels, but ${ fileList } ` +
					`${ files.length === 1 ? 'does' : 'do' } not declare it on :root.` );
			}

			if ( panelIdOfToken.get( name ) === panel.id ) {
				throw new Error( `${ name } is listed more than once in the "${ panel.id }" ${ component.id } token panel.` );
			}

			if ( panelIdOfToken.has( name ) ) {
				throw new Error( `${ name } is listed in both the "${ panelIdOfToken.get( name ) }" and the "${ panel.id }" ` +
					`${ component.id } token panels.` );
			}

			// Without it, the row would have no description.
			if ( !token.description ) {
				throw new Error( `${ name } in the ${ component.id } token panels has no doc comment with text in ${ token.file }.` );
			}

			panelIdOfToken.set( name, panel.id );
		}
	}

	for ( const token of tokens.values() ) {
		if ( !panelIdOfToken.has( token.name ) ) {
			throw new Error( `${ token.name } is declared in ${ token.file }, but no ${ component.id } token panel lists it.` );
		}
	}

	const context = {
		files,
		tokens,
		panelTokens: new Set( panelIdOfToken.keys() ),
		declarations: theme.declarations,
		declaredIn: theme.declaredIn,
		aliases: theme.aliases,
		allUsages: theme.usages,
		layerOfFile: theme.layerOfFile,
		tokensByFile: theme.tokensByFile,
		homeFiles,
		// The row of a token shows only a text of its own panel, which `validateUnsetTexts()` checks below.
		unsetTexts: getUnsetTexts( component ),
		pageUnsetTexts,
		// The entry of a token of the component is the one of its own data file, also when another data file lists the token.
		entries: new Map( [
			...pageEntries,
			...getTokenEntries( component ).map( tokenEntry => [ tokenEntry.name, { tokenEntry, dataFile } ] )
		] ),
		dataFileOfCssFile,
		ownNames: collectOwnNames( files.map( file => path.join( themePath, file ) ) )
	};

	validateNotes( component, context );
	validateUnsetTexts( component, context );

	return context;
}

/**
 * Checks that every `unset` text of the data belongs to a token declared `initial`, and not deprecated, with different
 * defaults in the reads that the panel compares (see `findReads()`). For any other token the row shows the value or the
 * default that the renderer finds, or the token to use instead, and a text in the data would hide it and go stale when
 * the CSS changes. The token names in the text are checked as in a note, except that a token that any file of the theme
 * declares on `:root` counts too.
 */
function validateUnsetTexts( component, context ) {
	for ( const panel of component.panels ) {
		for ( const { name, unset } of panel.tokens ) {
			if ( unset === undefined ) {
				continue;
			}

			const token = context.tokens.get( name );
			const where = `${ name } in the "${ panel.id }" ${ component.id } token panel has "unset"`;
			const hint = 'Leave out "unset": it is only for a token declared `initial` with different defaults in the reads that ' +
				'the panel compares.';

			if ( token.deprecated ) {
				throw new Error( `${ where }, but it is deprecated, so the row shows the token to use instead, ${ token.deprecated }. ` +
					'Leave out "unset", or move it to the entry of that token.' );
			}

			if ( token.value !== 'initial' ) {
				throw new Error( `${ where }, but it is declared with the value \`${ token.value }\` in ${ token.file }, which the ` +
					`row shows. ${ hint }` );
			}

			const defaults = groupByDefault( findReads( name, context ) );

			if ( defaults.length === 1 ) {
				const [ { result, reads } ] = sortByLocation( defaults );

				throw new Error( `${ where }, but the reads that the panel compares give one default, which the row shows: ` +
					`${ describeDefault( result ) }, at ${ describeReads( reads ) }. ${ hint } These are the reads in ` +
					`${ joinList( context.files ) }, or in all component files of the UI theme when those give no default.` );
			}

			if ( !defaults.length ) {
				throw new Error( `${ where }, but the component files do not read it with a fallback that gives a value, so there ` +
					'is no default to describe. Give the reads of the token a fallback in the CSS, and then leave out "unset" if ' +
					'they give one default.' );
			}

			// The names are checked last, so a text that should not be there at all says so first. The defaults can come from
			// the files of other components, such as a container, so the text can name any token that the theme declares on
			// `:root`, as well as the names that the files of the component read or declare.
			checkTokenNames( unset, `The "unset" text of ${ name } in the "${ panel.id }" ${ component.id } token panel`, context,
				{ inTheme: true } );
		}
	}
}

/**
 * Checks the shape of the data, its keys, and the states of the token entries, so that a misspelled key or state
 * throws, and the script tests fail, instead of being ignored or rendered as "undefined". The docs build logs only the
 * message of an error, so the message names the data file, when it is given.
 */
function validateComponentData( component, dataFile ) {
	try {
		checkComponentData( component );
	} catch ( error ) {
		if ( !dataFile ) {
			throw error;
		}

		throw new Error( `${ error.message } The data is in ${ dataFile }.`, { cause: error } );
	}
}

function checkComponentData( component ) {
	if ( !isPlainObject( component ) ) {
		throw new Error( 'The token panel data must be an object.' );
	}

	const where = typeof component.id === 'string' ? `The ${ component.id } token panel data` : 'The token panel data';

	checkKeys( component, DATA_KEYS.component, where );
	checkTexts( component, [ 'id', 'footer' ], where );

	if ( !Array.isArray( component.files ) || !component.files.length || !component.files.every( isText ) ) {
		throw new Error( `${ where } must list its CSS files in \`files\`.` );
	}

	if ( !Array.isArray( component.panels ) ) {
		throw new Error( `${ where } must list its panels in \`panels\`.` );
	}

	const panelIds = new Set();

	for ( const [ index, panel ] of component.panels.entries() ) {
		if ( !isPlainObject( panel ) ) {
			throw new Error( `Panel ${ index + 1 } of the ${ component.id } token panel data is not an object.` );
		}

		// Before the id is checked, the panel is named by its position, so that a missing id does not show as "undefined".
		const panelWhere = isText( panel.id ) ?
			`The "${ panel.id }" ${ component.id } token panel` :
			`Panel ${ index + 1 } of the ${ component.id } token panel data`;

		checkKeys( panel, DATA_KEYS.panel, panelWhere );
		checkTexts( panel, [ 'id', 'label', 'note' ], panelWhere );

		// A second panel with the same id could never be rendered, because a panel is found by its id.
		if ( panelIds.has( panel.id ) ) {
			throw new Error( `${ where } has more than one panel with the id "${ panel.id }".` );
		}

		panelIds.add( panel.id );

		if ( !Array.isArray( panel.tokens ) ) {
			throw new Error( `${ panelWhere } must list its tokens in \`tokens\`.` );
		}

		for ( const [ tokenIndex, token ] of panel.tokens.entries() ) {
			if ( !isPlainObject( token ) ) {
				throw new Error( `Token ${ tokenIndex + 1 } of the "${ panel.id }" ${ component.id } token panel is not an object, ` +
					'such as `{ name: \'--ck-button-padding\' }`.' );
			}

			const tokenWhere = isText( token.name ) ?
				`${ token.name } in the "${ panel.id }" ${ component.id } token panel` :
				`Token ${ tokenIndex + 1 } of the "${ panel.id }" ${ component.id } token panel`;

			checkKeys( token, DATA_KEYS.token, tokenWhere );
			checkTexts( token, [ 'name', 'unset' ], tokenWhere );
			checkStates( token.state, tokenWhere );

			// An empty text would leave the row with "Not set" and a separator after it, but no source.
			if ( token.unset !== undefined && !hasWords( token.unset ) ) {
				throw new Error( `${ tokenWhere } has an empty "unset". Describe in words what the token gives while it is not ` +
					'set, or leave out "unset".' );
			}
		}
	}
}

function checkStates( value, where ) {
	const states = getStates( value );

	if ( Array.isArray( value ) && !value.length ) {
		throw new Error( `${ where } has an empty list of states. Leave out "state" instead.` );
	}

	const combinations = [];

	for ( const state of states ) {
		const parts = state.split( '+' );

		for ( const [ index, part ] of parts.entries() ) {
			if ( !part ) {
				throw new Error( `${ where } has an empty state in "${ state }". Join the states with a single "+", such as "on+hover".` );
			}

			if ( !Object.hasOwn( STATE_LABELS, part ) ) {
				throw new Error( `${ where } has the unknown state "${ part }". ` +
					`Use one of: ${ Object.keys( STATE_LABELS ).join( ', ' ) }, or join them with "+", such as "on+hover".` );
			}

			if ( parts.indexOf( part ) !== index ) {
				throw new Error( `${ where } lists the state "${ part }" more than once in "${ state }".` );
			}
		}

		// The order of the states in a combination does not matter, so "hover+on" repeats "on+hover".
		const combination = [ ...parts ].sort().join( '+' );

		if ( combinations.includes( combination ) ) {
			throw new Error( `${ where } lists the state "${ state }" more than once.` );
		}

		combinations.push( combination );
	}
}

// Checks that the given keys of an object, when present, are texts.
function checkTexts( object, keys, where ) {
	for ( const key of keys ) {
		if ( object[ key ] !== undefined && !isText( object[ key ] ) ) {
			throw new Error( `${ where } has "${ key }" set to a value that is not a text.` );
		}
	}
}

function isText( value ) {
	return typeof value === 'string';
}

// Whether a value is a text with something other than white space.
function hasWords( value ) {
	return isText( value ) && value.trim() !== '';
}

function checkKeys( object, { required, optional }, where ) {
	for ( const key of Object.keys( object ) ) {
		if ( !required.includes( key ) && !optional.includes( key ) ) {
			throw new Error( `${ where } has the unknown key "${ key }". ` +
				( REMOVED_KEY_HINTS[ key ] || `Use one of: ${ [ ...required, ...optional ].join( ', ' ) }.` ) );
		}
	}

	for ( const key of required ) {
		if ( object[ key ] === undefined ) {
			throw new Error( `${ where } has no "${ key }".` );
		}
	}
}

/**
 * Returns the states of a token entry: none, one state as a string, or several states as a list. The token styles each
 * state of the list, so `[ 'hover', 'focus' ]` means a hovered or a focused component. A state that combines several,
 * such as a hovered component that is toggled on, joins them with `+`, as in `'on+hover'`.
 */
function getStates( state ) {
	if ( state === undefined ) {
		return [];
	}

	return Array.isArray( state ) ? state : [ state ];
}

/**
 * Checks that every token name in backticks in a note, such as `--ck-color-button-default-*`, where a trailing `*`
 * matches as a prefix, is read or declared in the files of the component. A note then throws, and the script tests fail,
 * when the CSS stops reading what it names, such as a removed legacy bridge. A name declared only in the theme globals
 * or by another component does not count, because the note is about what the component reads. A `*` anywhere else, and
 * a bare `--ck-*`, which matches every token, would check nothing, so they throw too.
 */
function validateNotes( component, context ) {
	for ( const panel of component.panels ) {
		checkTokenNames( panel.note, `The note of the "${ panel.id }" ${ component.id } token panel`, context );
	}
}

// Checks the token names in backticks in a text of the data, as `validateNotes()` describes. With `inTheme`, a name that
// any file of the theme declares on `:root`, in the theme globals or in another component file, counts too.
function checkTokenNames( text, owner, context, { inTheme = false } = {} ) {
	const names = inTheme ? [ ...context.ownNames, ...context.declarations.keys() ] : [ ...context.ownNames ];

	for ( const [ , name ] of ( text || '' ).matchAll( /`(--ck-[^`\s]*)`/g ) ) {
		const where = `${ owner } names ${ name }`;
		const prefix = name.endsWith( '*' ) ? name.slice( 0, -1 ) : null;

		if ( ( prefix ?? name ).includes( '*' ) ) {
			throw new Error( `${ where }, with a \`*\` that is not at the end. Only a trailing \`*\` matches, as a prefix.` );
		}

		if ( prefix === '--ck-' ) {
			throw new Error( `${ where }, which matches every token. Name the tokens, or a longer prefix.` );
		}

		const isKnown = prefix !== null ?
			names.some( knownName => knownName.startsWith( prefix ) ) :
			names.includes( name );

		if ( !isKnown ) {
			const files = joinList( context.files );

			throw new Error( inTheme ?
				`${ where }, which no file of the theme declares on \`:root\` and ${ files } ` +
					`${ context.files.length === 1 ? 'neither reads nor declares' : 'neither read nor declare' }.` :
				`${ where }, which ${ files } ` +
					`${ context.files.length === 1 ? 'neither reads nor declares' : 'neither read nor declare' }.` );
		}
	}
}

/**
 * Returns the names of the tokens that the given files declare or read with `var()` anywhere, also in their `:root`
 * rules, where the legacy names are read first.
 */
function collectOwnNames( filePaths ) {
	const names = new Set();

	for ( const filePath of filePaths ) {
		for ( const { property, value } of parseThemeFile( readFileSync( filePath, 'utf-8' ) ).declarations ) {
			if ( property.startsWith( '--ck-' ) ) {
				names.add( property );
			}

			for ( const [ , name ] of value.matchAll( /var\(\s*(--ck-[\w-]+)/g ) ) {
				names.add( name );
			}
		}
	}

	return names;
}

/**
 * Returns the declarations of a component file outside of its `:root` rules, as `{ property, value, file, line }`. They are
 * the places where the file reads its tokens. The line is where the declaration starts, so an error can point to it.
 */
function collectUsages( filePath, file ) {
	const ast = parse( readFileSync( filePath, 'utf-8' ), { parseCustomProperty: false, positions: true } );
	const usages = [];

	walk( ast, function( node ) {
		if ( node.type !== 'Declaration' || isInRootRule( this.rule ) ) {
			return;
		}

		usages.push( { property: node.property, value: generate( node.value ).trim(), file, line: node.loc.start.line } );
	} );

	return usages;
}

function isInRootRule( rule ) {
	return !!rule && rule.prelude.type === 'SelectorList' && rule.prelude.children.some( selector => {
		const text = generate( selector ).toLowerCase();

		return text === ':root' || text === ':host';
	} );
}

function toThemeRelative( filePath, themePath ) {
	return path.relative( themePath, filePath ).split( path.sep ).join( '/' );
}

/**
 * Returns the point of use of a token declared `initial`: where the files of the component of the token read it, or, only
 * when they give nothing, where all component files read it. A container sets a helper to its token in its own file, such
 * as `--_ck-button-context-border: var(--ck-toolbar-button-border)` in `toolbar.css`, and the button reads the helper in
 * `button.css`. The two steps stay apart: the helper of the toolbar button corner radius is read with different
 * fallbacks in several component files, while the toolbar reads its token with one fallback of its own.
 */
function findPointOfUse( name, context ) {
	return findPointOfUseWithReads( name, context ).map( ( { result } ) => result );
}

// Returns the point of use of a token as `findPointOfUse()` does, as `{ result, reads }`, with the reads that give it.
function findPointOfUseWithReads( name, context ) {
	return getOnePointOfUse( name, findReads( name, context ) );
}

// Returns the reads of a token that give a default (see `collectReads()`), in the two steps of `findPointOfUse()`.
function findReads( name, context ) {
	const homeFiles = getHomeFiles( name, context );
	const { allUsages, declarations, aliases } = context;
	const own = collectReads( name, allUsages.filter( usage => homeFiles.includes( usage.file ) ), declarations, aliases );

	return own.length ? own : collectReads( name, allUsages, declarations, aliases );
}

/**
 * Returns the files of the component that a token belongs to: the files of the rendered component for its own tokens, the
 * files of the data file that lists the token for a token of another component, or else the file that declares the token.
 * So the popover of a source token of another component finds the same point of use as the row of that token.
 */
function getHomeFiles( name, context ) {
	if ( context.tokens.has( name ) ) {
		return context.files;
	}

	return context.homeFiles.get( name ) || [ context.declaredIn.get( name ) ];
}

/**
 * Returns what a token declared `initial` gives where the given declarations read it, from the fallback of its `var()`:
 *
 * * `{ kind: 'follows', token }` when the fallback reads another public token;
 * * `{ kind: 'inherits', property }` when the fallback is `inherit`;
 * * `{ kind: 'fallback', value }` for any other plain value, such as `none`.
 *
 * The internal `--_ck-*` helpers are skipped, because they are unset unless a container sets them, and so are the tokens
 * that the theme does not declare, such as a legacy name read first, as the browser does. A helper that takes the value
 * of the token, such as `--_ck-button-state-border: var(--ck-button-on-border)`, is followed to where the helper is read.
 * A fallback that reads an alias follows the token that the alias reads, as the "from" tokens of a row do, so the panel never
 * suggests overriding a name that the theme keeps only for compatibility. Every place that reads the token must give
 * the same result, or the panel could not show one source. A token whose compared reads (see `findReads()`) give different
 * defaults on purpose describes its default in words, with the `unset` key of its entry in the data (see `validateUnsetTexts()`).
 */
function getPointOfUse( name, usages, declarations, aliases = new Map() ) {
	return getOnePointOfUse( name, collectReads( name, usages, declarations, aliases ) ).map( ( { result } ) => result );
}

// Returns the one default of the given reads of a token, as `{ result, reads }` in a list, or an empty list, and throws
// for several, with each read of each default. The error has the name of the token in `tokenWithSeveralDefaults`, so that
// `withUnsetHint()` can say which entry to change.
function getOnePointOfUse( name, reads ) {
	const defaults = groupByDefault( reads );

	// The reads include the reads of the helpers that take the value of the token, so their fallbacks count too.
	if ( defaults.length > 1 ) {
		const error = new Error( `${ name } is declared \`initial\` and read with ${ defaults.length } different defaults, so the token ` +
			'panel cannot show one source:\n' +
			sortByLocation( defaults )
				.map( ( { result, reads } ) => `* ${ describeDefault( result ) }, at ${ describeReads( reads ) }.` )
				.join( '\n' ) +
			'\nGive these reads the same fallback, or, when the defaults differ on purpose, describe the default of the token in ' +
			'words with "unset" in the token panel data.' );

		throw Object.assign( error, { tokenWithSeveralDefaults: name } );
	}

	return defaults;
}

/**
 * Runs a lookup of a point of use. When it throws for a token with several defaults, it adds to the message which entry of
 * the token panel data to change and how. It changes the caught error, because the tests print the message of a `cause` too,
 * so the message would show twice.
 */
function withUnsetHint( context, lookUp ) {
	try {
		return lookUp();
	} catch ( error ) {
		if ( error.tokenWithSeveralDefaults ) {
			error.message += `\n${ describeMissingUnset( error.tokenWithSeveralDefaults, context ) }`;
		}

		throw error;
	}
}

// Describes for an error how to add the `unset` text of a token: the data file, the entry, and where the text shows.
function describeMissingUnset( name, context ) {
	const rows = findRowsEndingWithUnset( name, context );
	const hint = `${ describeUnsetEntry( name, context ) } Replace … with the text. The panel shows it after "Not set,", so write it ` +
		'as the rest of that phrase.';

	if ( !rows.length ) {
		return hint;
	}

	return `${ hint } The ${ rows.length === 1 ? 'popover in the row' : 'popovers in the rows' } of ${ joinList( rows ) } ` +
		`${ rows.length === 1 ? 'ends' : 'end' } with the same text, so it must be true there too.`;
}

// Names the entry of a token with an `unset` text to fill in, and the data file that it is in or belongs to. Without the data
// files, which only the tests leave out, nothing is said about a file.
function describeUnsetEntry( name, { entries, declaredIn, dataFileOfCssFile } ) {
	const { tokenEntry = { name }, dataFile = null } = entries.get( name ) || {};
	const example = `\`${ inspect( { ...tokenEntry, unset: '…' }, { breakLength: Infinity, compact: true } ) }\``;

	if ( entries.has( name ) ) {
		return `To describe it, change its entry${ dataFile ? ` in ${ dataFile }` : '' } to ${ example }.`;
	}

	if ( !dataFileOfCssFile ) {
		return `Its entry would be ${ example }.`;
	}

	const cssFile = declaredIn.get( name );

	if ( !dataFileOfCssFile.has( cssFile ) ) {
		return `No panel lists the token yet, and no data file lists ${ cssFile }. To describe it, add this file to the \`files\` of ` +
			`a data file, and ${ example } to one of its panels.`;
	}

	return `No panel lists the token yet. To describe it, add ${ example } to a panel in ${ dataFileOfCssFile.get( cssFile ) }, ` +
		`which lists ${ cssFile }.`;
}

/**
 * Returns the tokens of all component files whose row links a token with a popover that would end with the `unset` text of
 * the given token. It follows the chains as the popovers do, with a stand-in for the missing text. A chain that throws for
 * another reason is left out, because the panel of that token reports it.
 */
function findRowsEndingWithUnset( name, context ) {
	const standIn = `the text of ${ name }`;
	const standInContext = { ...context, unsetTexts: new Map( [ ...context.unsetTexts, [ name, standIn ] ] ) };
	const names = new Set( [ ...context.tokensByFile ]
		.filter( ( [ file ] ) => file.startsWith( 'components/' ) )
		.flatMap( ( [ , tokens ] ) => tokens.map( token => token.name ) ) );

	return [ ...names ].sort( compareTexts ).filter( other => {
		try {
			return getRowChain( other, standInContext )?.end === standIn;
		} catch {
			return false;
		}
	} );
}

// Returns the chain of the link in the row of a token, or `null` when the row links no token or a token that its value reads.
// The links of such a value skip a token with an `unset` text, because it is not set.
function getRowChain( name, context ) {
	const replacement = getReplacement( name, context );

	// The row of a deprecated token links the token to use instead, also when the deprecated token is set.
	if ( replacement ) {
		return followChain( replacement, context );
	}

	if ( context.declarations.get( name ) !== 'initial' || getUnsetText( name, context ) !== undefined ) {
		return null;
	}

	const [ { result, reads } = {} ] = findPointOfUseWithReads( name, context );

	return result && result.kind === 'follows' ? followChain( result.token, context, reads ) : null;
}

// Groups the reads of a token by the default that they give, in the order of the first read of each default.
function groupByDefault( reads ) {
	const defaults = new Map();

	for ( const read of reads ) {
		const key = JSON.stringify( read.result );

		if ( !defaults.has( key ) ) {
			defaults.set( key, { result: read.result, reads: [] } );
		}

		defaults.get( key ).reads.push( read );
	}

	return [ ...defaults.values() ];
}

// Returns the defaults of `groupByDefault()` for an error, with the reads of each default and the defaults themselves in
// the order of the files and the lines, so the list follows the CSS instead of the order in which the helpers are followed.
function sortByLocation( defaults ) {
	// A read without a file, which only the tests give, comes last.
	const compare = ( a, b ) => Number( !a.usage.file ) - Number( !b.usage.file ) ||
		compareTexts( a.usage.file || '', b.usage.file || '' ) ||
		( a.usage.line || 0 ) - ( b.usage.line || 0 );

	return defaults
		.map( ( { result, reads } ) => ( { result, reads: [ ...reads ].sort( compare ) } ) )
		.sort( ( a, b ) => compare( a.reads[ 0 ], b.reads[ 0 ] ) );
}

// Compares two texts by their code units, so the order does not depend on the locale.
function compareTexts( a, b ) {
	return a < b ? -1 : Number( a > b );
}

// Describes a default of a token for an error, such as "follows --ck-button-focus-border-color".
function describeDefault( result ) {
	return result.kind === 'follows' ? `follows ${ result.token }` : describePointOfUse( result );
}

// Describes the reads of a default for an error. A declaration that reads the token more than once with the same default, such
// as `border-radius: var(--a, 2px) 0 0 var(--a, 2px)`, is listed once for each path of helpers.
function describeReads( reads ) {
	return joinList( [ ...new Set( reads.map( describeRead ) ) ] );
}

// Describes a read of a token for an error: where it is, the property, and the helpers that it goes through.
function describeRead( { usage, via } ) {
	const helpers = via.map( helper => `, through ${ helper.property } set at ${ getLocation( helper ) }` ).join( '' );

	return `${ getLocation( usage ) } (${ usage.property }${ helpers })`;
}

// Returns where a declaration is, such as `components/button/button.css:491`.
function getLocation( { file, line } ) {
	if ( !file ) {
		return 'an unknown file';
	}

	return line ? `${ file }:${ line }` : file;
}

/**
 * Returns the reads of a token or a helper that give a default, as `{ result, usage, via, fallback }`: what the read gives,
 * in the shape of an item of the list that `getPointOfUse()` returns, the declaration that reads it, the declarations of the
 * helpers that take the value of the token on the way, from the token on, and the text of the fallback. A read that gives
 * nothing, such as one with an empty fallback, is left out.
 * A helper set to the token in several places is followed from each of them, so every read lists its own path. The names
 * on the path stop a cycle of helpers.
 */
function collectReads( name, usages, declarations, aliases, namesBefore = [], via = [] ) {
	if ( namesBefore.includes( name ) ) {
		return [];
	}

	const namesOnPath = [ ...namesBefore, name ];
	const reads = [];
	// A token name has only word characters and hyphens, which match themselves in a regular expression.
	const pattern = new RegExp( `var\\(\\s*${ name }\\s*[,)]`, 'g' );

	for ( const usage of usages ) {
		const { property, value } = usage;

		for ( const match of value.matchAll( pattern ) ) {
			const open = match.index + 3;
			const inner = value.slice( open + 1, findClosingParenthesis( value, open ) );
			const comma = findTopLevelComma( inner );

			if ( comma !== -1 ) {
				const fallback = inner.slice( comma + 1 ).trim();
				const result = describeFallback( fallback, { name, usage, declarations, aliases } );

				if ( result ) {
					reads.push( { result, usage, via, fallback } );
				}
			} else if ( property.startsWith( '--_ck-' ) && value === match[ 0 ].replace( /[,)]$/, ')' ) ) {
				reads.push( ...collectReads( property, usages, declarations, aliases, namesOnPath, [ ...via, usage ] ) );
			}
		}
	}

	return reads;
}

function describeFallback( fallback, { name, usage, declarations, aliases } ) {
	const value = skipUnsetReads( fallback, declarations, undeclared => {
		throw new Error( `${ name } is read in ${ getLocation( usage ) } with the fallback \`${ fallback }\`, which reads ` +
			`${ undeclared }, a token that the theme does not declare, without a fallback, so the panel cannot show where its ` +
			'value comes from.' );
	} );

	const token = /^var\(\s*(--ck-[\w-]+)/.exec( value );

	// Only a fallback that is a single `var()` follows a token. A compound value, such as `var(--ck-a) solid var(--ck-b)`,
	// is shown as it is.
	if ( token && findClosingParenthesis( value, 3 ) === value.length - 1 ) {
		return { kind: 'follows', token: resolveAlias( token[ 1 ], aliases ) };
	}

	// An empty fallback, such as in `var(--ck-token,)`, gives nothing, so the declaration has no value by default.
	if ( !value ) {
		return null;
	}

	// A helper without a fallback gives nothing by default, so the browser treats the whole value as invalid, also when the
	// helper is only a part of it.
	if ( /var\(\s*--_ck-/.test( value ) ) {
		return null;
	}

	return value === 'inherit' ? { kind: 'inherits', property: usage.property } : { kind: 'fallback', value };
}

/**
 * Replaces every `var()` of an internal `--_ck-*` helper and of a token that the theme does not declare with its fallback,
 * as the browser does by default, at the start of a value and inside a compound one: `var(--_ck-helper, 1px) solid red`
 * gives `1px solid red`, and `var(--ck-legacy, var(--ck-new))` gives `var(--ck-new)`. A token declared `initial` stays,
 * so its own point of use is followed. A helper without a fallback stays too. An undeclared token without a fallback
 * gives nothing, so `onUndeclared()` is called with its name.
 */
function skipUnsetReads( value, declarations, onUndeclared ) {
	let result = '';
	let index = 0;

	while ( index < value.length ) {
		const start = value.indexOf( 'var(', index );

		if ( start === -1 ) {
			result += value.slice( index );
			break;
		}

		const end = findClosingParenthesis( value, start + 3 );
		const inner = value.slice( start + 4, end );
		const comma = findTopLevelComma( inner );
		const name = ( comma === -1 ? inner : inner.slice( 0, comma ) ).trim();
		const isSkipped = name.startsWith( '--_ck-' ) || !declarations.has( name );

		result += value.slice( index, start );

		if ( isSkipped && comma !== -1 ) {
			result += skipUnsetReads( inner.slice( comma + 1 ).trim(), declarations, onUndeclared );
		} else if ( isSkipped && !name.startsWith( '--_ck-' ) ) {
			onUndeclared( name );
		} else {
			result += value.slice( start, end + 1 );
		}

		index = end + 1;
	}

	return result.trim();
}

/**
 * Returns the first token in the `var()` chains of a value that is not set and has no fallback, or an empty one, so the
 * value resolves to nothing there, such as `--ck-missing` in `calc(0.5 * var(--ck-missing))` or in
 * `calc(0.5 * var(--ck-missing,))`, or `null`. A chain deeper than `MAX_RESOLVE_DEPTH` throws, because `resolve()` stops
 * there too, so the value could not be checked.
 */
function findUnresolvedRead( value, declarations, depth = 0 ) {
	if ( depth > MAX_RESOLVE_DEPTH ) {
		throw new Error( `its \`var()\` chain is deeper than ${ MAX_RESOLVE_DEPTH } steps, so the panel cannot check that it ` +
			'resolves to a value.' );
	}

	for ( let start = value.indexOf( 'var(' ); start !== -1; start = value.indexOf( 'var(', start + 1 ) ) {
		const end = findClosingParenthesis( value, start + 3 );
		const inner = value.slice( start + 4, end );
		const comma = findTopLevelComma( inner );
		const name = ( comma === -1 ? inner : inner.slice( 0, comma ) ).trim();
		let unresolved;

		if ( isTokenSet( name, declarations ) ) {
			unresolved = findUnresolvedRead( declarations.get( name ), declarations, depth + 1 );
		} else if ( comma !== -1 && inner.slice( comma + 1 ).trim() ) {
			unresolved = findUnresolvedRead( inner.slice( comma + 1 ), declarations, depth + 1 );
		} else {
			unresolved = name;
		}

		if ( unresolved ) {
			return unresolved;
		}

		start = end;
	}

	return null;
}

/**
 * Returns the first chain of tokens in the `var()` reads of a value that comes back to a token already in the chain, such
 * as `[ '--ck-a', '--ck-b', '--ck-a' ]`, or `null`. It reads `var()` the way `resolve()` does: the token when it is set,
 * or else the fallback. A token whose reads were followed without a cycle is not followed again.
 */
function findCycle( value, declarations, chain, done = new Set() ) {
	for ( let start = value.indexOf( 'var(' ); start !== -1; start = value.indexOf( 'var(', start + 1 ) ) {
		const end = findClosingParenthesis( value, start + 3 );
		const inner = value.slice( start + 4, end );
		const comma = findTopLevelComma( inner );
		const name = ( comma === -1 ? inner : inner.slice( 0, comma ) ).trim();
		let cycle = null;

		if ( chain.includes( name ) ) {
			return [ ...chain.slice( chain.indexOf( name ) ), name ];
		}

		if ( isTokenSet( name, declarations ) && !done.has( name ) ) {
			cycle = findCycle( declarations.get( name ), declarations, [ ...chain, name ], done );
			done.add( name );
		} else if ( !isTokenSet( name, declarations ) && comma !== -1 ) {
			cycle = findCycle( inner.slice( comma + 1 ), declarations, chain, done );
		}

		if ( cycle ) {
			return cycle;
		}

		start = end;
	}

	return null;
}

// The error for a token declared `initial` that the component files read with no default.
function createNotReadError( token ) {
	return new Error( `${ token.name } is declared \`initial\`, but the component files do not read it, read it only without ` +
		`a fallback of its own, such as in \`var(--ck-other, var(${ token.name }))\`, or read it with a fallback that gives ` +
		'nothing, such as an internal helper without a fallback, so the panel cannot show where its value comes from. It is ' +
		`declared in ${ token.file }.` );
}

/**
 * Describes the value of a row: the resolved default value and its preview type, or "Not set" with the point of use, or with
 * the `unset` text of the data, and the tokens that the value comes from.
 */
function describeValue( token, context ) {
	if ( token.value === 'initial' && context.unsetTexts.has( token.name ) ) {
		return { isSet: false, unset: context.unsetTexts.get( token.name ), from: [] };
	}

	// The row of a deprecated token shows the token to use instead of a source, so its point of use is not needed. A token
	// that gives no default anywhere is a mistake all the same, such as a bridge that nothing reads.
	if ( token.value === 'initial' && token.deprecated ) {
		if ( !findReads( token.name, context ).length ) {
			throw createNotReadError( token );
		}

		return { isSet: false, from: [] };
	}

	if ( token.value === 'initial' ) {
		const [ { result: pointOfUse, reads } = {} ] = withUnsetHint( context, () => findPointOfUseWithReads( token.name, context ) );

		// Without a point of use, the row would show "Not set" with no source, as if the token did nothing.
		if ( !pointOfUse ) {
			throw createNotReadError( token );
		}

		return { isSet: false, pointOfUse, reads, from: [] };
	}

	const cycle = findCycle( token.value, context.declarations, [ token.name ] );

	// The browser gives no value to a token in a cycle, and the resolved value would repeat the cycle up to the depth limit.
	if ( cycle ) {
		throw new Error( `${ token.name }, declared in ${ token.file }, does not resolve to a value: its \`var()\` chain reads ` +
			`${ cycle[ 0 ] } again, in ${ cycle.join( ' -> ' ) }.` );
	}

	const where = `${ token.name }, declared in ${ token.file }, does not resolve to a value`;
	let unresolved;

	try {
		unresolved = findUnresolvedRead( token.value, context.declarations );
	} catch ( error ) {
		throw new Error( `${ where }: ${ error.message }`, { cause: error } );
	}

	// A `var()` of a token that the theme does not set, without a fallback or with an empty one, resolves to nothing, and the
	// row would show no value, or a broken one, such as `calc(0.5 * )`.
	if ( unresolved ) {
		throw new Error( `${ where }: it reads ${ unresolved }, which the theme does not set, without a fallback or with an ` +
			'empty one.' );
	}

	const resolved = simplifyCalc( resolve( token.value, context.declarations ) );

	return {
		isSet: true,
		resolved,
		preview: getPreview( token.name, resolved ),
		from: getFollowedTokens( { value: token.value }, context.declarations, context.aliases )
	};
}

/**
 * Returns the preview type of a value: a corner for a radius, a bar for a single length, or the type that the theme token
 * reference gives to the value, such as a color or a shadow.
 */
function getPreview( name, resolved ) {
	if ( /radius/.test( name ) ) {
		return getPreviewType( name, resolved, [ { type: 'radius' } ] );
	}

	if ( /(padding|gap|width|offset)$/.test( name ) && getPreviewType( name, resolved, [ { type: 'bar' } ] ) === 'bar' ) {
		return 'bar';
	}

	return getPreviewType( name, resolved );
}

/**
 * Returns the chain of a token as the popover of a source link shows it: the token, the tokens that it reads one by one,
 * and the value at the end, which is the resolved value or a short text for a token that is not set. Each step has
 * the layer of its token, so a chain that goes through two tokens of one layer, such as two semantic roles, does not read
 * as a repeat. The reads are those that the link comes from, when it shows a point of use (see `followChain()`).
 */
function getChain( name, context, reads = [] ) {
	const chain = withUnsetHint( context, () => followChain( name, context, reads ) );

	return { ...chain, layers: chain.steps.map( step => getLayerTitle( step, context ) ) };
}

/**
 * Returns the layer of a token as the popover shows it: "Component" for a token of a component file, the title of the layer
 * of the theme token reference for a token of the theme globals, or `null` for a file in no layer.
 */
function getLayerTitle( name, context ) {
	const file = context.declaredIn.get( name ) || '';

	if ( file.startsWith( 'components/' ) ) {
		return 'Component';
	}

	return context.layerOfFile.get( file ) || null;
}

// Returns the steps of the chain of `getChain()`, its end, and the color of the end. The reads are those that lead to the
// current step from the point of use of the token before it. The list is empty when no read leads to the step, such as at the
// start of a chain without reads or after a set token. It is `null` when the reads behind the link do not lead to the step,
// and stays `null` for the steps after it until a set token, so a token with an `unset` text there keeps its text.
function followChain( name, context, reads = [] ) {
	const steps = [ name ];
	let current = name;
	// What the chain shows when nothing further gives a value: "Not set", or the text of the last token with an `unset` text.
	let notSet = null;

	for ( let depth = 0; depth < MAX_RESOLVE_DEPTH; depth++ ) {
		const value = context.declarations.get( current );
		let next = null;

		// Only a token of a component file is followed to its point of use, where its fallback is. A token of the theme
		// globals declared `initial` is shown as not set.
		if ( value === 'initial' && !( context.declaredIn.get( current ) || '' ).startsWith( 'components/' ) ) {
			return notSet || { steps, end: 'Not set', color: null };
		}

		// A deprecated token of a component file leads to the token to use instead, as its row does. It cannot have an `unset`
		// text, so its point of use, which may give several defaults, is not looked up.
		const replacement = value === 'initial' ? getReplacement( current, context ) : undefined;
		const unset = value === 'initial' && !replacement ? getUnsetText( current, context ) : undefined;

		// The text describes every place that reads the token. The reads that lead here can say what comes next for them.
		const furtherFallback = unset !== undefined ? getFurtherFallback( current, reads, context ) : null;

		if ( unset !== undefined ) {
			notSet = { steps: [ ...steps ], end: toPlainText( unset ), color: null };

			if ( !furtherFallback ) {
				return notSet;
			}
		}

		let nextReads = [];

		if ( replacement ) {
			// The reads after an `unset` text get the fallback of the deprecated token, which can differ from the token to use
			// instead, so the text stays.
			if ( notSet ) {
				return notSet;
			}

			next = replacement;
			// A read of the deprecated token says nothing about the token to use instead.
			nextReads = null;
		} else if ( value === 'initial' ) {
			const [ { result: pointOfUse, reads: ownReads = [] } = {} ] = furtherFallback ?
				[ furtherFallback ] :
				findPointOfUseWithReads( current, context );

			nextReads = furtherFallback ? ownReads : selectReads( current, reads, ownReads, context );

			// After an `unset` text, the default of this token counts only when the reads behind the link give it too.
			if ( notSet && !furtherFallback && ( nextReads === ownReads || !nextReads ) ) {
				return notSet;
			}

			if ( pointOfUse && pointOfUse.kind === 'follows' ) {
				next = pointOfUse.token;
			} else {
				return { steps, end: pointOfUse ? describePointOfUse( pointOfUse ) : 'Not set', color: null };
			}
		} else if ( isSingleVar( value ) ) {
			next = getSelectedToken( value, context );
		}

		if ( !next || steps.includes( next ) ) {
			break;
		}

		steps.push( next );
		current = next;
		reads = nextReads;
	}

	// The value comes from the last step, because a token declared `initial` has no value of its own: it takes the value
	// of the token that it follows.
	const resolved = simplifyCalc( resolve( `var(${ current })`, context.declarations ) );

	if ( !resolved ) {
		return notSet || { steps, end: 'Not set', color: null };
	}

	return { steps, end: resolved, color: getPreview( name, resolved ) === 'color' ? resolved : null };
}

/**
 * Returns what the given reads, whose fallbacks read a token with an `unset` text, give while that token is not set, as
 * `{ result, reads }`: the fallback of the read of the token nested in them, such as `var(--ck-c)` in the fallback
 * `var(--ck-b, var(--ck-c))` for `--ck-b`. Only the nested read counts, because a declaration can read the token again with
 * another fallback. Returns `null` without reads, when one of them gives nothing further, or when they give different
 * results, because the popover could not show one value.
 */
function getFurtherFallback( name, reads, context ) {
	if ( !reads ) {
		return null;
	}

	const nestedReads = reads.map( read => getNestedRead( name, read, context ) );

	if ( nestedReads.includes( null ) ) {
		return null;
	}

	const defaults = groupByDefault( nestedReads );

	return defaults.length === 1 ? defaults[ 0 ] : null;
}

// Returns the reads that lead from a token without an `unset` text to the next step: the reads of the token nested in the reads
// that lead to it, because they are the ones behind the link, or its own reads when no read leads to it or those that do have
// no further fallback. When the nested reads do not all give the default of the own reads, such as in two components that read
// the token differently, or one of them gives nothing, it returns `null`, and so it does when the given reads are `null` (see
// `followChain()`).
function selectReads( name, reads, ownReads, context ) {
	if ( !reads ) {
		return null;
	}

	if ( reads.every( read => isReadWithoutFallback( read, context ) ) ) {
		return ownReads;
	}

	const nestedReads = reads.map( read => getNestedRead( name, read, context ) );

	return !nestedReads.includes( null ) && groupByDefault( [ ...ownReads, ...nestedReads ] ).length === 1 ? nestedReads : null;
}

// Checks if the fallback of the given read only reads a token, or an alias of it, without a further fallback.
function isReadWithoutFallback( { fallback }, { declarations } ) {
	return /^var\(\s*--[\w-]+\s*\)$/.test( skipUnsetReads( fallback, declarations, () => {} ) );
}

// Returns the read of a token that the fallback of the given read consists of, in the shape of `collectReads()`, or `null`
// when that read has no fallback that the panel can follow.
function getNestedRead( name, { usage, fallback }, { declarations, aliases } ) {
	// The fallback gave a result in `collectReads()`, which throws for an undeclared token without a fallback.
	const value = skipUnsetReads( fallback, declarations, () => {} );
	const inner = value.slice( 'var('.length, -1 );
	const comma = findTopLevelComma( inner );

	// The fallback can also read an alias of the token. The fallback of the alias is not followed, so an `unset` text stays.
	if ( comma === -1 || inner.slice( 0, comma ).trim() !== name ) {
		return null;
	}

	const nestedFallback = inner.slice( comma + 1 ).trim();
	const result = describeFallback( nestedFallback, { name, usage, declarations, aliases } );

	if ( !result ) {
		return null;
	}

	if ( result.kind === 'fallback' ) {
		let unresolved;

		try {
			unresolved = findUnresolvedRead( result.value, declarations );
		} catch ( error ) {
			throw new Error( `${ name } is read in ${ getLocation( usage ) } with the fallback \`${ nestedFallback }\`: ${ error.message }`,
				{ cause: error } );
		}

		// A compound value that reads a token that is not set, without a fallback, such as `1px solid var(--ck-c)`, is not
		// followed. The check is strict: it also rejects `1px var(--ck-c,)`, which gives `1px` in the browser.
		if ( unresolved ) {
			return null;
		}
	}

	return { result, usage, via: [], fallback: nestedFallback };
}

/**
 * Returns the token to use instead of a deprecated token, or `undefined` when its declaration is not deprecated or is not
 * found. For a token of the rendered component, the declaration is the one that its row shows. For another token, it is
 * the first declaration in the files of the component that the token belongs to (see `getHomeFiles()`), as the row of
 * the token on its own page picks it, or else the declaration in the file that `declaredIn` names.
 */
function getReplacement( name, context ) {
	const findIn = files => files.flatMap( file => context.tokensByFile.get( file ) || [] ).find( declared => declared.name === name );
	const token = context.tokens.get( name ) || findIn( getHomeFiles( name, context ) ) || findIn( [ context.declaredIn.get( name ) ] );

	return token && token.deprecated || undefined;
}

/**
 * Returns the `unset` text of a token declared `initial`: the text of the panels of the rendered component, which
 * `validateUnsetTexts()` checked, or the text of the data file that lists the token. That data file is not checked when
 * another component is rendered, so its text is used only when it has words and the token is read with different defaults.
 * Otherwise the popover follows the point of use, as for a token without a text. A popover that reaches the token ends with
 * the text, unless it can follow a further fallback (see `getFurtherFallback()`).
 */
function getUnsetText( name, context ) {
	if ( context.unsetTexts.has( name ) ) {
		return context.unsetTexts.get( name );
	}

	const text = context.pageUnsetTexts.get( name );

	if ( !hasWords( text ) || groupByDefault( findReads( name, context ) ).length < 2 ) {
		return undefined;
	}

	return text;
}

/**
 * Returns the token that a single `var()` takes its whole value from: the first token of the chain of fallbacks that is set.
 * The chain stops at a fallback that is not a single `var()`, such as `var(--ck-a) solid var(--ck-b)`, because no single
 * token holds that value. The popover then ends with the resolved value of the whole fallback.
 */
function getSelectedToken( value, context ) {
	const inner = value.slice( 4, -1 );
	const comma = findTopLevelComma( inner );
	const name = ( comma === -1 ? inner : inner.slice( 0, comma ) ).trim();

	if ( isTokenSet( name, context.declarations ) ) {
		const [ followed ] = getFollowedTokens( { value: `var(${ name })` }, context.declarations, context.aliases );

		return followed || null;
	}

	if ( comma === -1 ) {
		return null;
	}

	const fallback = inner.slice( comma + 1 ).trim();

	return isSingleVar( fallback ) ? getSelectedToken( fallback, context ) : null;
}

// Whether a value is a single `var()`, with fallbacks nested at any depth, such as `var(--ck-a, var(--ck-b, red))`.
// A compound value, such as `var(--ck-a) solid var(--ck-b)`, is not.
function isSingleVar( value ) {
	return value !== undefined && value.startsWith( 'var(' ) && findClosingParenthesis( value, 3 ) === value.length - 1;
}

// Returns a text of the data as the popover shows it, which is plain text, not HTML: inline code without the backticks, and
// a link expression as its label, or as its target when it has no label. The expressions are found as in `formatText()`.
function toPlainText( text ) {
	return text.split( LINK_EXPRESSION ).map( ( part, index ) => {
		if ( index % 2 ) {
			const [ target, ...label ] = part.slice( '{@link '.length, -1 ).trim().split( /\s+/ );

			return ( label.length ? label.join( ' ' ) : target ).replaceAll( '`', '' );
		}

		return part.replaceAll( '`', '' );
	} ).join( '' );
}

function describePointOfUse( pointOfUse ) {
	if ( pointOfUse.kind === 'inherits' ) {
		return `inherits ${ INHERITED_VALUES[ pointOfUse.property ] || `the ${ pointOfUse.property }` }`;
	}

	return `falls back to ${ pointOfUse.value }`;
}

// Returns the badge text of a state of a token entry, such as "Hover" for `'hover'` or "On + Hover" for `'on+hover'`.
function getStateLabel( state ) {
	return state.split( '+' ).map( part => STATE_LABELS[ part ] ).join( ' + ' );
}

function renderRow( row, context, linkContext ) {
	const name = escape( row.name );
	const badges = [
		...row.states.map( state => `<span class="ck-token-panel__state">${ getStateLabel( state ) }</span>` ),
		...( row.deprecated ? [ '<span class="ck-token-panel__state ck-token-panel__state_deprecated">Deprecated</span>' ] : [] )
	];

	return (
		`<div class="ck-token-panel__row" id="${ name }">` +
			'<p class="ck-token-panel__token">' +
				'<span class="ck-token-panel__head">' +
					`<code class="ck-token-panel__name">${ name }</code>` +
					// The parentheses and the commas are hidden like the other separators, so the Markdown reads
					// "`--ck-name` (Hover, Focus): …" or "`--ck-name` (On + Hover): …".
					( badges.length ?
						'<span class="ck-token-panel__sep"> (</span>' +
						badges.join( '<span class="ck-token-panel__sep">, </span>' ) +
						'<span class="ck-token-panel__sep">)</span>' :
						'' ) +
					`<button type="button" class="ck-token-panel__action" data-name="${ name }" aria-label="Copy ${ name }" ` +
						`title="Copy ${ name }">${ COPY_ICON }</button>` +
					`<a class="ck-token-panel__action" href="#${ name }" aria-label="Link to ${ name }" ` +
						`title="Link to ${ name }">${ LINK_ICON }</a>` +
				'</span>' +
				'<span class="ck-token-panel__sep">: </span>' +
				`<span class="ck-token-panel__description">${ formatText( row.description, linkContext ) }</span>` +
			'</p>' +
			'<p class="ck-token-panel__value">' +
				'<span class="ck-token-panel__sep">Default value: </span>' +
				renderResolved( row ) +
				renderSource( row, context, linkContext ) +
			'</p>' +
		'</div>'
	);
}

function renderResolved( row ) {
	if ( !row.isSet ) {
		return '<span class="ck-token-panel__resolved"><em class="ck-token-panel__unset">Not set</em></span>';
	}

	return (
		'<span class="ck-token-panel__resolved">' +
			renderPreview( row.preview, row.resolved ) +
			`<code title="${ escape( row.resolved ) }">${ escape( row.resolved ) }</code>` +
		'</span>'
	);
}

function renderSource( row, context, linkContext ) {
	// A deprecated token names the token to use instead, as the theme token reference does, so the row never suggests
	// overriding a name that the theme keeps only for compatibility.
	if ( row.deprecated ) {
		return '<span class="ck-token-panel__sep">. </span>' +
			`<span class="ck-token-panel__source">Use instead: ${ renderSourceLink( row.deprecated, context, linkContext ) }</span>`;
	}

	let content;

	if ( row.unset !== undefined ) {
		content = formatText( row.unset, linkContext );
	} else if ( !row.isSet ) {
		content = row.pointOfUse.kind === 'follows' ?
			`follows ${ renderSourceLink( row.pointOfUse.token, context, linkContext, row.reads ) }` :
			escape( describePointOfUse( row.pointOfUse ) ).replace( /falls back to (.+)$/, 'falls back to <code>$1</code>' );
	} else if ( row.from.length ) {
		content = `from ${ joinList( row.from.map( name => renderSourceLink( name, context, linkContext ) ) ) }`;
	} else {
		return '';
	}

	return `<span class="ck-token-panel__sep">, </span><span class="ck-token-panel__source">${ content }</span>`;
}

/**
 * Renders a link to a source token. It leads to the row of the token on the page, or in the theme token reference, and
 * carries the chain of the token for the popover that the page script opens instead. The reads are those of the point of use
 * that the link shows (see `getChain()`).
 *
 * A link to another guide must be a `{@link …}` expression, which Umberto replaces with a whole `<a>` element, so the chain
 * is on a wrapper around it.
 */
function renderSourceLink( name, context, linkContext, reads = [] ) {
	const chain = escape( JSON.stringify( getChain( name, context, reads ) ) );

	if ( linkContext.pageTokens.has( name ) ) {
		return `<a class="ck-token-panel__link" href="#${ escape( name ) }" data-chain="${ chain }"><code>${ escape( name ) }</code></a>`;
	}

	if ( linkContext.referenceTokens.has( name ) ) {
		return `<span class="ck-token-panel__link" data-chain="${ chain }">${ renderReferenceLink( name ) }</span>`;
	}

	return `<code>${ escape( name ) }</code>`;
}

/**
 * Renders a token name as a link to its row, on the page or in the theme token reference, or as plain code.
 */
function renderTokenName( name, { pageTokens, referenceTokens } ) {
	if ( pageTokens.has( name ) ) {
		return `<a href="#${ escape( name ) }"><code>${ escape( name ) }</code></a>`;
	}

	return referenceTokens.has( name ) ? renderReferenceLink( name ) : `<code>${ escape( name ) }</code>`;
}

// The output of `{@exec …}` is not rendered as Markdown, so the label of the link cannot be inline code in backticks.
function renderReferenceLink( name ) {
	return `<code>{@link framework/theme-token-reference#${ name } ${ name }}</code>`;
}

function renderPreview( type, resolved ) {
	const value = escape( resolved );

	switch ( type ) {
		case 'color':
			return `<span class="ck-token-panel__swatch" aria-hidden="true"><i style="background: ${ value }"></i></span>`;
		case 'bar':
			return `<span class="ck-token-panel__bar" aria-hidden="true" style="width: ${ value }"></span>`;
		case 'radius':
			return `<span class="ck-token-panel__corner" aria-hidden="true" style="border-top-right-radius: ${ value }"></span>`;
		default:
			return '';
	}
}

/**
 * Joins the names with commas and "and", with the Oxford comma for three or more.
 */
function joinList( items ) {
	if ( items.length < 3 ) {
		return items.join( ' and ' );
	}

	return `${ items.slice( 0, -1 ).join( ', ' ) }, and ${ items.at( -1 ) }`;
}

/**
 * Formats a description or a note: inline code in backticks, with links for the tokens listed on the page or in the theme
 * token reference. A `{@link …}` expression is kept, so Umberto resolves it.
 */
function formatText( text, linkContext ) {
	return text.split( LINK_EXPRESSION ).map( ( part, index ) => {
		if ( index % 2 ) {
			return part;
		}

		return escape( part )
			.replace( /`(--ck-[\w-]+)`/g, ( match, name ) => renderTokenName( name, linkContext ) )
			.replace( /`([^`]+)`/g, '<code>$1</code>' );
	} ).join( '' );
}

/**
 * Returns the names of the tokens that the theme token reference lists, so that a source token can link to its row.
 */
function getReferenceTokens() {
	return new Set( LAYERS.flatMap( layer => layer.topics ).flatMap( topic => topic.files )
		.flatMap( file => extractThemeTokens( path.join( THEME_PATH, file ) ).tokens.map( token => token.name ) ) );
}

/**
 * Checks that every CSS file of the theme has one home: one data file in the directory of the data that lists it. Returns
 * the files listed by more than one data file, the files under `components/` with top-level `:root` tokens that no data
 * file lists, the tokens declared in the files of more than one data file, whose rows would share an `id` on the page, and
 * the data files without panels. Paths are relative to the theme directory, as in the data.
 *
 * The script tests call it, not the renderer, so the data of one component cannot stop the panels of another from
 * rendering. A listed path that is not a CSS file of the theme has no tokens here, and the renderer reports it.
 */
function findComponentFileHomes( dataDirectory, themePath ) {
	const { tokensByFile } = collectThemeContext( path.resolve( themePath ) );
	const homes = new Map();
	const tokenHomes = new Map();
	const dataFilesWithoutPanels = [];

	for ( const dataPath of listFiles( path.resolve( dataDirectory ), '*.cjs' ) ) {
		const dataFile = path.basename( dataPath );
		const component = loadDataFile( dataPath );

		if ( !Array.isArray( component.files ) || !component.files.every( isText ) ) {
			throw new Error( `The token panel data in ${ getDataFileName( dataPath ) } must list its CSS files in \`files\`.` );
		}

		if ( !asList( component.panels ).length ) {
			dataFilesWithoutPanels.push( dataFile );
		}

		for ( const file of component.files ) {
			homes.set( file, [ ...( homes.get( file ) || [] ), dataFile ] );

			for ( const { name } of tokensByFile.get( file ) || [] ) {
				const owners = tokenHomes.get( name ) || [];

				if ( !owners.includes( dataFile ) ) {
					tokenHomes.set( name, [ ...owners, dataFile ] );
				}
			}
		}
	}

	const tokenFiles = [ ...tokensByFile ]
		.filter( ( [ file, tokens ] ) => file.startsWith( 'components/' ) && tokens.length )
		.map( ( [ file ] ) => file );

	return {
		sharedFiles: [ ...homes ].filter( ( [ , dataFiles ] ) => dataFiles.length > 1 )
			.map( ( [ file, dataFiles ] ) => ( { file, dataFiles } ) ),
		filesWithoutHome: tokenFiles.filter( file => !homes.has( file ) ),
		sharedTokens: [ ...tokenHomes ].filter( ( [ , dataFiles ] ) => dataFiles.length > 1 )
			.map( ( [ token, dataFiles ] ) => ( { token, dataFiles } ) ),
		dataFilesWithoutPanels
	};
}
