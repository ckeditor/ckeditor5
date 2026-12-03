/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * Renders the theme token panels of the UI components guide: one collapsible panel per variant or state of a component,
 * with a row per token. The data of a component, in `component-tokens/`, lists the tokens of each panel with their
 * descriptions. The renderer computes the rest from the theme files:
 *
 * * the default value, resolved through the `var()` chains, as in the theme token reference;
 * * the source of a value: "from" the tokens that the declared value reads;
 * * for a token declared `initial`, which has no value of its own, where it is read: it "follows" another token,
 *   "inherits" the property, or "falls back to" a plain value given at the point of use.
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
const { parse, walk, generate } = require( '@eslint/css-tree' );
const { extractThemeTokens } = require( './extract-theme-tokens.mjs' );
const {
	THEME_PATH,
	LAYERS,
	MAX_RESOLVE_DEPTH,
	COPY_ICON,
	collectDeclarations,
	collectAliases,
	isTokenSet,
	resolve,
	simplifyCalc,
	getPreviewType,
	getFollowedTokens,
	findClosingParenthesis,
	findTopLevelComma,
	getPageAsset,
	escape
} = require( './build-theme-token-reference.cjs' );

// The directory with `globals/` and `components/` of the `ckeditor5-ui` theme.
const UI_THEME_PATH = path.dirname( THEME_PATH );

const STATE_LABELS = {
	hover: 'Hover',
	active: 'Pressed',
	focus: 'Focus',
	disabled: 'Disabled',
	on: 'On'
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

// How a token declared `initial` that inherits a property describes the inherited value. The UI sets the text color on
// its elements, so a token that inherits `color` takes the UI text color. Any other property is named as it is.
const INHERITED_VALUES = {
	color: 'the UI text color'
};

// The data and the theme of the components whose panels were rendered, so the theme files are parsed once per component
// instead of once per panel. See `getCachedComponent()`.
const componentCache = new Map();

module.exports = {
	renderComponentTokenPanel,
	renderComponentTokenPanelAssets,
	// The helpers below are exported for the tests.
	createComponentTokenPanel,
	collectComponentContext,
	getPointOfUse,
	getChain
};

/**
 * Renders one panel of a component, as listed in `component-tokens/<componentId>.cjs`.
 */
function renderComponentTokenPanel( componentId, panelId ) {
	const { component, context, referenceTokens } = getCachedComponent( componentId );

	return createComponentTokenPanel( { component, panelId, themePath: UI_THEME_PATH, referenceTokens, context } );
}

/**
 * Returns the data of a component, its context, and the tokens of the theme token reference. They are loaded again only
 * when the data file or a theme file changes. The documentation server keeps this module loaded between builds, so
 * a cache without the modification times would show the old values after an edit. Node also caches a required module,
 * so the data file is removed from the cache of `require()` before it is loaded again.
 */
function getCachedComponent( componentId ) {
	const dataPath = require.resolve( `./component-tokens/${ componentId }.cjs` );
	const dataVersion = `${ dataPath }:${ statSync( dataPath ).mtimeMs }`;
	const cached = componentCache.get( componentId );

	if ( cached && cached.dataVersion !== dataVersion ) {
		delete require.cache[ dataPath ];
	}

	const component = require( dataPath );
	const themeFiles = [
		path.join( UI_THEME_PATH, component.file ),
		...globSync( '**/*.css', { cwd: path.join( UI_THEME_PATH, 'globals' ) } ).map( file => path.join( UI_THEME_PATH, 'globals', file ) )
	];
	const themeVersion = themeFiles.map( file => `${ file }:${ statSync( file ).mtimeMs }` ).join( '|' );

	if ( cached && cached.dataVersion === dataVersion && cached.themeVersion === themeVersion ) {
		return cached;
	}

	const entry = {
		dataVersion,
		themeVersion,
		component,
		context: collectComponentContext( component, UI_THEME_PATH ),
		referenceTokens: getReferenceTokens()
	};

	componentCache.set( componentId, entry );

	return entry;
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
 * change their output.
 */
function createComponentTokenPanel( {
	component,
	panelId,
	themePath,
	referenceTokens,
	context = collectComponentContext( component, themePath )
} ) {
	const panel = component.panels.find( ( { id } ) => id === panelId );

	if ( !panel ) {
		throw new Error( `The ${ component.id } component has no "${ panelId }" token panel.` );
	}

	const rows = panel.tokens.map( ( { name, description, state } ) => {
		const token = context.tokens.get( name );

		// A misspelled state would render its badge as "undefined".
		if ( state !== undefined && !Object.hasOwn( STATE_LABELS, state ) ) {
			throw new Error( `${ name } in the "${ panelId }" ${ component.id } token panel has the unknown state "${ state }". ` +
				`Use one of: ${ Object.keys( STATE_LABELS ).join( ', ' ) }.` );
		}

		return { name, description, state, ...describeValue( token, context ) };
	} );
	const linkContext = { pageTokens: context.panelTokens, referenceTokens };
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
 * Collects what the rows of a component need: the declarations of the theme with the tokens of the component, the
 * aliases, the declarations that read the tokens of the component, and the tokens listed in its panels.
 *
 * Every token that the component declares on `:root` must be listed in exactly one panel, and a panel can list only those
 * tokens.
 */
function collectComponentContext( component, themePath ) {
	const filePath = path.join( themePath, component.file );
	const globalsPath = path.join( themePath, 'globals' );
	const declarations = collectDeclarations( globalsPath );
	const tokens = new Map();

	for ( const token of extractThemeTokens( filePath ).tokens ) {
		if ( declarations.has( token.name ) && declarations.get( token.name ) !== token.value ) {
			throw new Error( `${ token.name } is declared on :root with different values, so its default value is ambiguous.` );
		}

		declarations.set( token.name, token.value );
		tokens.set( token.name, token );
	}

	const listed = component.panels.flatMap( panel => panel.tokens.map( ( { name } ) => name ) );
	const panelTokens = new Set();

	for ( const name of listed ) {
		if ( !tokens.has( name ) ) {
			throw new Error( `${ name } is listed in the ${ component.id } token panels, but ${ component.file } does not ` +
				'declare it on :root.' );
		}

		if ( panelTokens.has( name ) ) {
			throw new Error( `${ name } is listed in more than one ${ component.id } token panel.` );
		}

		panelTokens.add( name );
	}

	for ( const name of tokens.keys() ) {
		if ( !panelTokens.has( name ) ) {
			throw new Error( `${ name } is declared in ${ component.file }, but no ${ component.id } token panel lists it.` );
		}
	}

	return {
		file: component.file,
		tokens,
		panelTokens,
		declarations,
		aliases: collectAliases( globalsPath ),
		usages: collectUsages( filePath )
	};
}

/**
 * Returns the declarations of a component file outside of its `:root` rules, as `{ property, value }`. They are the places
 * where the file reads its tokens.
 */
function collectUsages( filePath ) {
	const ast = parse( readFileSync( filePath, 'utf-8' ), { parseCustomProperty: false } );
	const usages = [];

	walk( ast, function( node ) {
		if ( node.type !== 'Declaration' || isInRootRule( this.rule ) ) {
			return;
		}

		usages.push( { property: node.property, value: generate( node.value ).trim() } );
	} );

	return usages;
}

function isInRootRule( rule ) {
	return !!rule && rule.prelude.type === 'SelectorList' && rule.prelude.children.some( selector => {
		const text = generate( selector ).toLowerCase();

		return text === ':root' || text === ':host';
	} );
}

/**
 * Returns what a token declared `initial` gives where the component reads it, from the fallback of its `var()`:
 *
 * * `{ kind: 'follows', token }` when the fallback reads another public token;
 * * `{ kind: 'inherits', property }` when the fallback is `inherit`;
 * * `{ kind: 'fallback', value }` for any other plain value, such as `none`.
 *
 * The internal `--_ck-*` helpers are skipped, because they are unset unless a container sets them. A helper that takes the
 * value of the token, such as `--_ck-button-state-border: var(--ck-button-on-border)`, is followed to where the helper
 * is read. Every place that reads the token must give the same result, or the panel could not show one source.
 */
function getPointOfUse( name, usages, seen = new Set(), isTopLevel = true ) {
	if ( seen.has( name ) ) {
		return [];
	}

	seen.add( name );

	const results = [];
	// A token name has only word characters and hyphens, which match themselves in a regular expression.
	const pattern = new RegExp( `var\\(\\s*${ name }\\s*[,)]`, 'g' );

	for ( const { property, value } of usages ) {
		for ( const match of value.matchAll( pattern ) ) {
			const open = match.index + 3;
			const inner = value.slice( open + 1, findClosingParenthesis( value, open ) );
			const comma = findTopLevelComma( inner );

			if ( comma !== -1 ) {
				results.push( describeFallback( inner.slice( comma + 1 ).trim(), property ) );
			} else if ( property.startsWith( '--_ck-' ) && value === match[ 0 ].replace( /[,)]$/, ')' ) ) {
				results.push( ...getPointOfUse( property, usages, seen, false ) );
			}
		}
	}

	const unique = [ ...new Map( results.filter( Boolean ).map( result => [ JSON.stringify( result ), result ] ) ).values() ];

	// Only the call for the token itself checks it, after the helpers that take its value were followed too.
	if ( isTopLevel && unique.length > 1 ) {
		throw new Error( `${ name } is read with different fallbacks, so the panel cannot show one source: ` +
			unique.map( result => JSON.stringify( result ) ).join( ', ' ) + '.' );
	}

	return unique;
}

function describeFallback( fallback, property ) {
	let value = fallback;

	// Skip the internal helpers: `var(--_ck-helper, <fallback>)` gives its fallback by default. The text after the helper,
	// such as `solid red` in `var(--_ck-helper, 1px) solid red`, stays.
	while ( /^var\(\s*--_ck-[\w-]+\s*,/.test( value ) ) {
		const close = findClosingParenthesis( value, 3 );
		const inner = value.slice( 4, close );

		value = ( inner.slice( findTopLevelComma( inner ) + 1 ).trim() + value.slice( close + 1 ) ).trim();
	}

	const token = /^var\(\s*(--ck-[\w-]+)/.exec( value );

	// Only a fallback that is a single `var()` follows a token. A compound value, such as `var(--ck-a) solid var(--ck-b)`,
	// is shown as it is.
	if ( token && findClosingParenthesis( value, 3 ) === value.length - 1 ) {
		return { kind: 'follows', token: token[ 1 ] };
	}

	if ( /^var\(\s*--_ck-/.test( value ) ) {
		return null;
	}

	return value === 'inherit' ? { kind: 'inherits', property } : { kind: 'fallback', value };
}

/**
 * Describes the value of a row: the resolved default value and its preview type, or "Not set" with the point of use, and
 * the tokens that the value comes from.
 */
function describeValue( token, context ) {
	if ( token.value === 'initial' ) {
		const [ pointOfUse = null ] = getPointOfUse( token.name, context.usages );

		// Without a point of use, the row would show "Not set" with no source, as if the token did nothing.
		if ( !pointOfUse ) {
			throw new Error( `${ token.name } is declared \`initial\`, but ${ context.file } does not read it, or reads it only ` +
				'inside the fallback of another `var()`, so the panel cannot show where its value comes from.' );
		}

		return { isSet: false, pointOfUse, from: [] };
	}

	const resolved = simplifyCalc( resolve( token.value, context.declarations ) );

	// A `var()` of a token that neither the theme globals nor the component file declare, without a fallback, resolves to
	// nothing, and the row would show no value.
	if ( !resolved ) {
		throw new Error( `${ token.name } does not resolve to a value: it reads a token that the theme globals and ` +
			`${ context.file } do not declare, without a fallback.` );
	}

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
 * and the value at the end, which is the resolved value or a short text for a token that is not set.
 */
function getChain( name, context ) {
	const steps = [ name ];
	let current = name;

	for ( let depth = 0; depth < MAX_RESOLVE_DEPTH; depth++ ) {
		const value = context.declarations.get( current );
		let next = null;

		// A token of the theme globals declared `initial` is not read in the component file, so it has no point of use.
		if ( value === 'initial' && !context.tokens.has( current ) ) {
			return { steps, end: 'Not set', color: null };
		}

		if ( value === 'initial' ) {
			const [ pointOfUse ] = getPointOfUse( current, context.usages );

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
	}

	// The value comes from the last step, because a token declared `initial` has no value of its own: it takes the value
	// of the token that it follows.
	const resolved = simplifyCalc( resolve( `var(${ current })`, context.declarations ) );

	return { steps, end: resolved || 'Not set', color: getPreview( name, resolved ) === 'color' ? resolved : null };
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

function describePointOfUse( pointOfUse ) {
	if ( pointOfUse.kind === 'inherits' ) {
		return `inherits ${ INHERITED_VALUES[ pointOfUse.property ] || `the ${ pointOfUse.property }` }`;
	}

	return `falls back to ${ pointOfUse.value }`;
}

function renderRow( row, context, linkContext ) {
	const name = escape( row.name );

	return (
		`<div class="ck-token-panel__row" id="${ name }">` +
			'<p class="ck-token-panel__token">' +
				'<span class="ck-token-panel__head">' +
					`<code class="ck-token-panel__name">${ name }</code>` +
					( row.state ?
						'<span class="ck-token-panel__sep"> (</span>' +
						`<span class="ck-token-panel__state">${ STATE_LABELS[ row.state ] }</span>` +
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
	let content;

	if ( !row.isSet ) {
		if ( !row.pointOfUse ) {
			return '';
		}

		content = row.pointOfUse.kind === 'follows' ?
			`follows ${ renderSourceLink( row.pointOfUse.token, context, linkContext ) }` :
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
 * carries the chain of the token for the popover that the page script opens instead.
 *
 * A link to another guide must be a `{@link …}` expression, which Umberto replaces with a whole `<a>` element, so the chain
 * is on a wrapper around it.
 */
function renderSourceLink( name, context, linkContext ) {
	const chain = escape( JSON.stringify( getChain( name, context ) ) );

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
	return text.split( /(\{@link [^}]+\})/ ).map( ( part, index ) => {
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
