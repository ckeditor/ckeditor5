/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { cpSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const require = createRequire( import.meta.url );
const {
	renderComponentTokenPanel,
	renderComponentTokenPanelAssets,
	STATE_LABELS,
	createComponentTokenPanel,
	collectComponentContext,
	collectThemeContext,
	getCachedComponent,
	findComponentFileHomes,
	getPointOfUse,
	findPointOfUse,
	getChain
} = require( '../../../scripts/docs/theme-tokens/build-component-token-panel.cjs' );

const FIXTURES_PATH = fileURLToPath( new URL( './fixtures/', import.meta.url ) );
const FIXTURE_THEME_PATH = path.join( FIXTURES_PATH, 'component-theme' );
const FIXTURE_DATA_PATH = path.join( FIXTURES_PATH, 'component-tokens' );
const SCRIPTS_PATH = fileURLToPath( new URL( '../../../scripts/docs/theme-tokens/', import.meta.url ) );
const DATA_PATH = path.join( SCRIPTS_PATH, 'component-tokens' );
const UI_THEME_PATH = fileURLToPath( new URL( '../../../packages/ckeditor5-ui/theme/', import.meta.url ) );
const GUIDE_PATH = fileURLToPath( new URL( '../../../docs/framework/architecture/ui-components.md', import.meta.url ) );

// The `{@exec …}` path of a module in `panels/`, as the guide writes it.
const PANEL_MODULE_PREFIX = '../scripts/docs/theme-tokens/panels/';
const ASSETS_EXPRESSION = `${ PANEL_MODULE_PREFIX }assets.cjs`;

const WIDGET = require( './fixtures/component-tokens/widget.cjs' );
const OTHER = require( './fixtures/component-tokens/other.cjs' );

const REFERENCE_TOKENS = new Set( [ '--ck-color-surface-action', '--ck-color-focus-border', '--ck-spacing-sm', '--ck-radius-control' ] );

// The rows of both fixture components, as on a page with the panels of both.
const PAGE_TOKENS = new Set( [ WIDGET, OTHER ].flatMap( component => component.panels )
	.flatMap( panel => panel.tokens.map( ( { name } ) => name ) ) );

// The selectors of the Markdown converter of the documentation website, as in the test of the theme token reference.
const REMOVED_PARTS = /<(button)[\s>]|\saria-label="|\srole="presentation"/;

function renderWidgetPanel( panelId = 'all', component = WIDGET, pageTokens = PAGE_TOKENS, theme = undefined ) {
	return createComponentTokenPanel( {
		component,
		panelId,
		themePath: FIXTURE_THEME_PATH,
		referenceTokens: REFERENCE_TOKENS,
		pageTokens,
		...( theme && { context: collectComponentContext( component, FIXTURE_THEME_PATH, theme ) } )
	} );
}

function getRow( html, name ) {
	const start = html.indexOf( `<div class="ck-token-panel__row" id="${ name }">` );

	expect( start, `the row of ${ name }` ).not.toBe( -1 );

	return html.slice( start, html.indexOf( '</div>', start ) + '</div>'.length );
}

function withPanels( panels ) {
	return { ...WIDGET, panels };
}

// Returns the widget data with the entry of one token of its first panel changed.
function withTokenEntry( name, change ) {
	const [ first, ...rest ] = WIDGET.panels;

	return withPanels( [ { ...first, tokens: first.tokens.map( token => token.name === name ? change( token ) : token ) }, ...rest ] );
}

function withNote( note ) {
	const [ first, ...rest ] = WIDGET.panels;

	return withPanels( [ { ...first, note }, ...rest ] );
}

// Returns the theme of the fixture with the given token of a file changed.
function themeWithToken( file, name, change ) {
	const theme = collectThemeContext( FIXTURE_THEME_PATH );
	const tokensByFile = new Map( theme.tokensByFile );

	tokensByFile.set( file, tokensByFile.get( file ).map( token => token.name === name ? change( token ) : token ) );

	return { ...theme, tokensByFile };
}

// Returns the theme of the fixture with the value of `--ck-widget-gap` changed and the given declarations added.
function themeWithGap( value, entries = [] ) {
	const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-gap', token => ( { ...token, value } ) );

	return { ...theme, declarations: new Map( [ ...theme.declarations, [ '--ck-widget-gap', value ], ...entries ] ) };
}

// Returns the declarations outside of `:root` in the files of the component of a context.
function getOwnUsages( context ) {
	return context.allUsages.filter( usage => context.files.includes( usage.file ) );
}

// Returns the `{@exec …}` path of the module of a panel.
function getPanelModulePath( componentId, panelId ) {
	return `${ PANEL_MODULE_PREFIX }${ componentId }-${ panelId }.cjs`;
}

function loadComponentData() {
	return globSync( '*.cjs', { cwd: DATA_PATH } ).sort().map( file => require( path.join( DATA_PATH, file ) ) );
}

describe( 'createComponentTokenPanel()', () => {
	it( 'renders a row per token, in the order of the data, with the name and the description of its doc comment', () => {
		const html = renderWidgetPanel();
		const ids = [ ...html.matchAll( /class="ck-token-panel__row" id="([^"]+)"/g ) ].map( match => match[ 1 ] );

		expect( ids ).toEqual( WIDGET.panels[ 0 ].tokens.map( ( { name } ) => name ) );
		expect( getRow( html, '--ck-widget-padding' ) ).toContain( '<span class="ck-token-panel__description">The padding.</span>' );
	} );

	it( 'renders the summary with the label, the number of tokens, and the colors', () => {
		const html = renderWidgetPanel();

		expect( html ).toContain( '<code class="ck-token-panel__scope">WidgetView</code>' );
		expect( html ).toContain( '<span class="ck-token-panel__count">12<span class="ck-token-panel__sep"> tokens</span>' );
		expect( html ).toMatch( /<span class="ck-token-panel__dots"[^>]*><i style="background: hsl\(228 63% 56%\)"><\/i><\/span>/ );
		expect( renderWidgetPanel( 'on' ) ).toContain( '1<span class="ck-token-panel__sep"> token</span>' );
	} );

	it( 'renders the state of a token as a badge', () => {
		const html = renderWidgetPanel();

		expect( getRow( html, '--ck-widget-hover-text-color' ) ).toContain( '<span class="ck-token-panel__state">Hover</span>' );
		expect( getRow( html, '--ck-widget-active-border-color' ) ).toContain( '<span class="ck-token-panel__state">Pressed</span>' );
		expect( getRow( html, '--ck-widget-padding' ) ).not.toContain( 'ck-token-panel__state' );
	} );

	it( 'renders a badge for every state', () => {
		const labels = {
			hover: 'Hover', active: 'Pressed', focus: 'Focus', disabled: 'Disabled', on: 'On', off: 'Off', open: 'Open', error: 'Error',
			selected: 'Selected'
		};

		expect( STATE_LABELS ).toEqual( labels );

		for ( const [ state, label ] of Object.entries( labels ) ) {
			const html = renderWidgetPanel( 'all', withTokenEntry( '--ck-widget-padding', token => ( { ...token, state } ) ) );

			expect( getRow( html, '--ck-widget-padding' ) ).toContain( `<span class="ck-token-panel__state">${ label }</span>` );
		}
	} );

	it( 'renders a badge for each state of a token with several states, in their order', () => {
		const component = withTokenEntry( '--ck-widget-padding', token => ( { ...token, state: [ 'off', 'hover' ] } ) );
		const html = renderWidgetPanel( 'all', component );

		expect( getRow( html, '--ck-widget-padding' ) ).toContain(
			'<span class="ck-token-panel__sep"> (</span>' +
			'<span class="ck-token-panel__state">Off</span><span class="ck-token-panel__sep">, </span>' +
			'<span class="ck-token-panel__state">Hover</span>' +
			'<span class="ck-token-panel__sep">)</span>'
		);
	} );

	it( 'renders a badge for a combined state, with the labels of its states joined with a plus', () => {
		const component = withTokenEntry( '--ck-widget-padding', token => ( { ...token, state: [ 'active+hover', 'on+hover' ] } ) );
		const html = renderWidgetPanel( 'all', component );

		expect( getRow( html, '--ck-widget-padding' ) ).toContain(
			'<span class="ck-token-panel__sep"> (</span>' +
			'<span class="ck-token-panel__state">Pressed + Hover</span><span class="ck-token-panel__sep">, </span>' +
			'<span class="ck-token-panel__state">On + Hover</span>' +
			'<span class="ck-token-panel__sep">)</span>'
		);
	} );

	it( 'renders a badge for a single combined state given as a text', () => {
		const html = renderWidgetPanel( 'all', withTokenEntry( '--ck-widget-padding', token => ( { ...token, state: 'on+hover' } ) ) );

		expect( getRow( html, '--ck-widget-padding' ) ).toContain( '<span class="ck-token-panel__state">On + Hover</span>' );
	} );

	it( 'renders the resolved value with a preview and the tokens it comes from', () => {
		const html = renderWidgetPanel();
		const background = getRow( html, '--ck-widget-background' );

		expect( background ).toContain( '<i style="background: hsl(228 63% 56%)">' );
		expect( background ).toContain( '<code title="hsl(228 63% 56%)">hsl(228 63% 56%)</code>' );
		expect( background ).toContain(
			'from <span class="ck-token-panel__link" data-chain="' +
			'{&quot;steps&quot;:[&quot;--ck-color-surface-action&quot;,&quot;--ck-color-base-action&quot;],' +
			'&quot;end&quot;:&quot;hsl(228 63% 56%)&quot;,&quot;color&quot;:&quot;hsl(228 63% 56%)&quot;,' +
			'&quot;layers&quot;:[null,null]}">' +
			'<code>{@link framework/theme-token-reference#--ck-color-surface-action --ck-color-surface-action}</code></span>'
		);
		expect( getRow( html, '--ck-widget-padding' ) ).toContain( 'class="ck-token-panel__bar" aria-hidden="true" style="width: 4px"' );
		expect( getRow( html, '--ck-widget-border-radius' ) ).toContain( 'class="ck-token-panel__corner"' );
		// A value with two lengths gets no bar.
		expect( getRow( html, '--ck-widget-gap' ) ).not.toContain( 'ck-token-panel__bar' );
	} );

	it( 'renders a plain value without a source', () => {
		expect( getRow( renderWidgetPanel(), '--ck-widget-border' ) ).not.toContain( 'ck-token-panel__source' );
	} );

	it( 'never shows a legacy name that the theme does not declare as a source', () => {
		const row = getRow( renderWidgetPanel(), '--ck-widget-opacity-disabled' );

		expect( row ).toContain( '<code title="0.5">0.5</code>' );
		expect( row ).not.toContain( 'ck-token-panel__source' );
	} );

	it( 'renders "Not set" with the point of use of a token declared `initial`', () => {
		const html = renderWidgetPanel();

		expect( getRow( html, '--ck-widget-text-color' ) ).toContain( '<em class="ck-token-panel__unset">Not set</em>' );
		expect( getRow( html, '--ck-widget-text-color' ) ).toContain( 'inherits the UI text color' );
		expect( getRow( html, '--ck-widget-hover-text-color' ) ).toMatch( new RegExp(
			'follows <a class="ck-token-panel__link" href="#--ck-widget-text-color" data-chain="[^"]+">' +
			'<code>--ck-widget-text-color</code></a>'
		) );
		expect( getRow( html, '--ck-widget-outline' ) ).toContain( 'falls back to <code>none</code>' );
		// The border token is listed in another panel of the page, so the source links to its row.
		expect( getRow( renderWidgetPanel( 'on' ), '--ck-widget-on-border' ) ).toMatch(
			/follows <a class="ck-token-panel__link" href="#--ck-widget-border" data-chain="[^"]+"><code>--ck-widget-border<\/code><\/a>/
		);
	} );

	it( 'renders a deprecated token with a badge and the token to use instead of its source', () => {
		const row = getRow( renderWidgetPanel( 'container' ), '--ck-widget-old-padding' );

		expect( row ).toContain( '<span class="ck-token-panel__state ck-token-panel__state_deprecated">Deprecated</span>' );
		expect( row ).toContain( '<code title="4px">4px</code>' );
		expect( row ).toMatch( new RegExp(
			'<span class="ck-token-panel__sep">\\. </span><span class="ck-token-panel__source">Use instead: ' +
			'<a class="ck-token-panel__link" href="#--ck-widget-padding" data-chain="[^"]+"><code>--ck-widget-padding</code></a></span>'
		) );
		expect( row ).not.toContain( 'from ' );
	} );

	it( 'links the token names in a description and keeps the link expressions of a note', () => {
		const html = renderWidgetPanel();

		expect( getRow( html, '--ck-widget-background' ) ).toContain(
			'It reads <a href="#--ck-widget-padding"><code>--ck-widget-padding</code></a> too.'
		);
		expect( html ).toContain(
			'<p class="ck-token-panel__note">See the {@link framework/theme-customization theme customization} guide.</p>'
		);
	} );

	it( 'keeps the names, the descriptions, and the values out of the parts that the Markdown converter removes', () => {
		const html = renderWidgetPanel();
		const tags = [ ...html.matchAll( /<[a-z]+\b[^>]*>/g ) ].map( match => match[ 0 ] );
		const removed = tags.filter( tag => REMOVED_PARTS.test( tag ) );
		const allowed = [
			'ck-token-panel__action', 'ck-token-panel__header', 'ck-token-panel__dots', 'ck-token-panel__chevron',
			'ck-token-panel__footer'
		];

		expect( removed.length ).toBeGreaterThan( 0 );
		expect( removed.filter( tag => !allowed.some( className => tag.includes( className ) ) ) ).toEqual( [] );
	} );

	it( 'renders one line, so Markdown does not split it into paragraphs', () => {
		expect( renderWidgetPanel() ).not.toMatch( /\n/ );
	} );

	it( 'throws for a token with an unknown state', () => {
		const component = withTokenEntry( '--ck-widget-hover-text-color', token => ( { ...token, state: 'hovr' } ) );

		expect( () => renderWidgetPanel( 'all', component ) ).toThrow(
			'--ck-widget-hover-text-color in the "all" widget token panel has the unknown state "hovr"'
		);
	} );

	it( 'throws for an unknown state in a list of states', () => {
		const component = withTokenEntry( '--ck-widget-hover-text-color', token => ( { ...token, state: [ 'off', 'hovr' ] } ) );

		expect( () => renderWidgetPanel( 'all', component ) ).toThrow(
			'--ck-widget-hover-text-color in the "all" widget token panel has the unknown state "hovr"'
		);
	} );

	it( 'throws for a token declared `initial` that the component files do not read, or read only inside another `var()`', () => {
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );
		const withoutOutline = usages => usages
			.filter( ( { value } ) => !value.includes( '--ck-widget-outline' ) )
			.concat( {
				property: 'outline',
				value: 'var(--ck-legacy-outline, var(--ck-widget-outline))',
				file: 'components/widget/widget.css'
			} );

		expect( () => createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context: { ...context, allUsages: withoutOutline( context.allUsages ) }
		} ) ).toThrow( '--ck-widget-outline is declared `initial`, but the component files do not read it' );
	} );

	it( 'throws for a token that reads an undeclared token without a fallback', () => {
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );
		const tokens = new Map( context.tokens );

		tokens.set( '--ck-widget-padding', { ...tokens.get( '--ck-widget-padding' ), value: 'var(--ck-missing-padding)' } );

		expect( () => createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context: { ...context, tokens }
		} ) ).toThrow( '--ck-widget-padding, declared in components/widget/widget.css, does not resolve to a value: it reads ' +
			'--ck-missing-padding' );
	} );

	it( 'throws for a token whose value resolves to a broken value inside a function', () => {
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );
		const tokens = new Map( context.tokens );

		tokens.set( '--ck-widget-icon-size', { ...tokens.get( '--ck-widget-icon-size' ), value: 'calc(0.5 * var(--ck-missing-size))' } );

		expect( () => createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context: { ...context, tokens }
		} ) ).toThrow( '--ck-widget-icon-size, declared in components/widget/widget.css, does not resolve to a value: it reads ' +
			'--ck-missing-size' );
	} );

	it( 'throws for a token that reads an undeclared token with an empty fallback, alone or inside a function', () => {
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );

		for ( const value of [ 'var(--ck-missing-size,)', 'calc(0.5 * var(--ck-missing-size, ))' ] ) {
			const tokens = new Map( context.tokens );

			tokens.set( '--ck-widget-icon-size', { ...tokens.get( '--ck-widget-icon-size' ), value } );

			expect( () => createComponentTokenPanel( {
				component: WIDGET,
				panelId: 'all',
				themePath: FIXTURE_THEME_PATH,
				referenceTokens: REFERENCE_TOKENS,
				context: { ...context, tokens }
			} ), value ).toThrow( '--ck-widget-icon-size, declared in components/widget/widget.css, does not resolve to a value: ' +
				'it reads --ck-missing-size, which the theme does not set, without a fallback or with an empty one.' );
		}
	} );

	it( 'throws for a token whose `var()` chain is too deep to check', () => {
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );
		const tokens = new Map( context.tokens );
		const depth = 25;
		const value = Array.from( { length: depth }, ( item, index ) => `var(--ck-missing-${ index }, ` ).join( '' ) + '1px' +
			')'.repeat( depth );

		tokens.set( '--ck-widget-icon-size', { ...tokens.get( '--ck-widget-icon-size' ), value } );

		expect( () => createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context: { ...context, tokens }
		} ) ).toThrow( '--ck-widget-icon-size, declared in components/widget/widget.css, does not resolve to a value: its `var()` ' +
			'chain is deeper than 20 steps, so the panel cannot check that it resolves to a value.' );
	} );

	it( 'throws for a panel that the component does not have', () => {
		expect( () => renderWidgetPanel( 'missing' ) ).toThrow( 'The widget component has no "missing" token panel.' );
	} );
} );

describe( 'collectComponentContext()', () => {
	it( 'reads the tokens of all listed files', () => {
		const html = renderWidgetPanel( 'part' );

		// Declared in the second file, read with a fallback in the first one.
		expect( getRow( html, '--ck-widget-part-background' ) ).toMatch(
			/follows <a class="ck-token-panel__link" href="#--ck-widget-background"/
		);
		expect( getRow( html, '--ck-widget-part-background' ) ).toContain(
			'<span class="ck-token-panel__description">The background of a part of the widget.</span>'
		);
	} );

	it( 'gives one row to a token declared with the same value in two listed files', () => {
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );

		expect( context.tokens.get( '--ck-widget-part-gap' ) ).toMatchObject( { value: '2px', file: 'components/widget/widget.css' } );
		expect( getRow( renderWidgetPanel( 'part' ), '--ck-widget-part-gap' ) ).toContain( '<code title="2px">2px</code>' );
	} );

	it( 'resolves a value through a token of an unlisted component file', () => {
		const row = getRow( renderWidgetPanel(), '--ck-widget-icon-size' );

		expect( row ).toContain( '<code title="8px">8px</code>' );
		expect( row ).toMatch( /from <a class="ck-token-panel__link" href="#--ck-other-size"/ );
	} );

	it( 'follows a helper set in a listed file to where an unlisted component file reads it', () => {
		expect( getRow( renderWidgetPanel( 'container' ), '--ck-widget-context-border' ) ).toMatch(
			/follows <a class="ck-token-panel__link" href="#--ck-other-border" data-chain="[^"]+"><code>--ck-other-border<\/code><\/a>/
		);
	} );

	it( 'keeps the point of use of the listed files when an unlisted file reads a helper of the token with another fallback', () => {
		expect( getRow( renderWidgetPanel( 'container' ), '--ck-widget-context-radius' ) ).toContain(
			'follows <span class="ck-token-panel__link"'
		);
		expect( getRow( renderWidgetPanel( 'container' ), '--ck-widget-context-radius' ) ).toContain(
			'{@link framework/theme-token-reference#--ck-radius-control --ck-radius-control}'
		);
	} );

	it( 'renders a token of another component as plain code when its data file is not on the page', () => {
		const html = createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'container',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS
		} );

		expect( getRow( html, '--ck-widget-context-border' ) ).toContain( 'follows <code>--ck-other-border</code>' );
	} );

	it( 'throws for a listed token without a description', () => {
		const theme = themeWithToken( 'components/widget/widget-part.css', '--ck-widget-part-background',
			token => ( { ...token, description: null } ) );

		expect( () => collectComponentContext( WIDGET, FIXTURE_THEME_PATH, theme ) ).toThrow(
			'--ck-widget-part-background in the widget token panels has no doc comment with text in ' +
			'components/widget/widget-part.css.'
		);
	} );

	it( 'throws for a token that the listed files do not declare, and names all of them', () => {
		const missing = { name: '--ck-widget-missing' };
		const panels = [ { ...WIDGET.panels[ 0 ], tokens: [ ...WIDGET.panels[ 0 ].tokens, missing ] }, ...WIDGET.panels.slice( 1 ) ];

		expect( () => renderWidgetPanel( 'all', withPanels( panels ) ) ).toThrow(
			'--ck-widget-missing is listed in the widget token panels, but components/widget/widget.css and ' +
			'components/widget/widget-part.css do not declare it on :root.'
		);
	} );

	it( 'throws for a token of an unlisted file', () => {
		const panels = [ { ...WIDGET.panels[ 0 ], tokens: [ ...WIDGET.panels[ 0 ].tokens, { name: '--ck-other-size' } ] },
			...WIDGET.panels.slice( 1 ) ];

		expect( () => renderWidgetPanel( 'all', withPanels( panels ) ) ).toThrow(
			'--ck-other-size is listed in the widget token panels, but components/widget/widget.css and ' +
			'components/widget/widget-part.css do not declare it on :root.'
		);
	} );

	it( 'throws for a token listed in two panels, and names both panels', () => {
		const panels = [ WIDGET.panels[ 0 ], { ...WIDGET.panels[ 1 ], tokens: [ ...WIDGET.panels[ 1 ].tokens,
			{ name: '--ck-widget-padding' } ] }, ...WIDGET.panels.slice( 2 ) ];

		expect( () => renderWidgetPanel( 'all', withPanels( panels ) ) ).toThrow(
			'--ck-widget-padding is listed in both the "all" and the "on" widget token panels.'
		);
	} );

	it( 'throws for a token listed twice in one panel', () => {
		const panels = [ { ...WIDGET.panels[ 0 ], tokens: [ ...WIDGET.panels[ 0 ].tokens, { name: '--ck-widget-padding' } ] },
			...WIDGET.panels.slice( 1 ) ];

		expect( () => renderWidgetPanel( 'all', withPanels( panels ) ) ).toThrow(
			'--ck-widget-padding is listed more than once in the "all" widget token panel.'
		);
	} );

	it( 'throws for a declared token that no panel lists, and names its file', () => {
		const panels = WIDGET.panels.map( panel => panel.id !== 'part' ? panel : {
			...panel, tokens: panel.tokens.filter( ( { name } ) => name !== '--ck-widget-part-background' )
		} );

		expect( () => renderWidgetPanel( 'all', withPanels( panels ) ) ).toThrow(
			'--ck-widget-part-background is declared in components/widget/widget-part.css, but no widget token panel lists it.'
		);
	} );

	it( 'throws for a listed file that is not a component file of the theme', () => {
		expect( () => renderWidgetPanel( 'all', { ...WIDGET, files: [ ...WIDGET.files, 'components/widget/missing.css' ] } ) ).toThrow(
			'components/widget/missing.css, listed in the files of the widget token panels, is not a CSS file in the components/ ' +
			'directory of the theme.'
		);
		expect( () => renderWidgetPanel( 'all', { ...WIDGET, files: [ 'globals/_tokens.css' ] } ) ).toThrow(
			'globals/_tokens.css, listed in the files of the widget token panels, is not a CSS file'
		);
	} );

	it( 'throws for data without files', () => {
		expect( () => renderWidgetPanel( 'all', { ...WIDGET, files: [] } ) ).toThrow(
			'The widget token panel data must list its CSS files in `files`.'
		);
	} );

	it( 'throws for a key that the data does not know, with a hint for the keys of the old format', () => {
		const { files, ...withoutFiles } = WIDGET;

		expect( () => renderWidgetPanel( 'all', { ...withoutFiles, file: files[ 0 ] } ) ).toThrow(
			'The widget token panel data has the unknown key "file". List the CSS files in `files` instead.'
		);
		expect( () => renderWidgetPanel( 'all', withTokenEntry( '--ck-widget-padding', token => ( {
			...token, description: 'The padding.'
		} ) ) ) ).toThrow( '--ck-widget-padding in the "all" widget token panel has the unknown key "description". The description ' +
			'comes from the doc comment of the token in its CSS file.' );

		const [ first, ...rest ] = WIDGET.panels;
		const { note, ...withoutNote } = first;

		expect( () => renderWidgetPanel( 'all', withPanels( [ { ...withoutNote, notes: note }, ...rest ] ) ) ).toThrow(
			'The "all" widget token panel has the unknown key "notes". Use one of: id, label, tokens, note.'
		);
	} );

	it( 'throws for a missing required key', () => {
		const [ first, ...rest ] = WIDGET.panels;
		const { label, ...withoutLabel } = first;

		expect( label ).toBe( 'WidgetView' );
		expect( () => renderWidgetPanel( 'all', withPanels( [ withoutLabel, ...rest ] ) ) ).toThrow(
			'The "all" widget token panel has no "label".'
		);
	} );

	it( 'throws for data of a wrong shape', () => {
		const [ first, ...rest ] = WIDGET.panels;
		const cases = [
			[ null, 'The token panel data must be an object.' ],
			[ { ...WIDGET, id: 5 }, 'The token panel data has "id" set to a value that is not a text.' ],
			[ { ...WIDGET, footer: [ 'A footer.' ] }, 'The widget token panel data has "footer" set to a value that is not a text.' ],
			[ { ...WIDGET, files: [ 'components/widget/widget.css', 5 ] },
				'The widget token panel data must list its CSS files in `files`.' ],
			[ { ...WIDGET, panels: {} }, 'The widget token panel data must list its panels in `panels`.' ],
			[ withPanels( [ first, null ] ), 'Panel 2 of the widget token panel data is not an object.' ],
			[ withPanels( [ { ...first, id: undefined }, ...rest ] ), 'Panel 1 of the widget token panel data has no "id".' ],
			[ withPanels( [ { ...first, id: 5 }, ...rest ] ),
				'Panel 1 of the widget token panel data has "id" set to a value that is not a text.' ],
			[ withPanels( [ { ...first, label: 5 }, ...rest ] ),
				'The "all" widget token panel has "label" set to a value that is not a text.' ],
			[ withPanels( [ { ...first, note: 5 }, ...rest ] ),
				'The "all" widget token panel has "note" set to a value that is not a text.' ],
			[ withPanels( [ { ...first, tokens: {} }, ...rest ] ), 'The "all" widget token panel must list its tokens in `tokens`.' ],
			[ withPanels( [ { ...first, tokens: [ '--ck-widget-padding' ] }, ...rest ] ),
				'Token 1 of the "all" widget token panel is not an object, such as `{ name: \'--ck-button-padding\' }`.' ],
			[ withPanels( [ { ...first, tokens: [ { state: 'hover' } ] }, ...rest ] ),
				'Token 1 of the "all" widget token panel has no "name".' ],
			[ withPanels( [ { ...first, tokens: [ { name: 5 } ] }, ...rest ] ),
				'Token 1 of the "all" widget token panel has "name" set to a value that is not a text.' ]
		];

		for ( const [ component, message ] of cases ) {
			expect( () => renderWidgetPanel( 'all', component ), message ).toThrow( message );
		}
	} );

	it( 'throws for two panels with the same id', () => {
		expect( () => renderWidgetPanel( 'all', withPanels( [ ...WIDGET.panels, { ...WIDGET.panels[ 1 ], tokens: [] } ] ) ) ).toThrow(
			'The widget token panel data has more than one panel with the id "on".'
		);
	} );

	it( 'throws for a state listed twice and for an empty list of states', () => {
		expect( () => renderWidgetPanel( 'all', withTokenEntry( '--ck-widget-gap', token => ( {
			...token, state: [ 'hover', 'focus', 'hover' ]
		} ) ) ) ).toThrow( '--ck-widget-gap in the "all" widget token panel lists the state "hover" more than once.' );
		expect( () => renderWidgetPanel( 'all', withTokenEntry( '--ck-widget-gap', token => ( { ...token, state: [] } ) ) ) ).toThrow(
			'--ck-widget-gap in the "all" widget token panel has an empty list of states. Leave out "state" instead.'
		);
	} );

	it( 'throws for an unknown state in a combined state', () => {
		const component = withTokenEntry( '--ck-widget-gap', token => ( { ...token, state: 'on+hovr' } ) );

		expect( () => renderWidgetPanel( 'all', component ) ).toThrow(
			'--ck-widget-gap in the "all" widget token panel has the unknown state "hovr". Use one of: hover, ' +
			'active, focus, disabled, on, off, open, error, selected, or join them with "+", such as "on+hover".'
		);
	} );

	it( 'throws for an empty state in a combined state', () => {
		for ( const state of [ 'on+', '+hover', 'on++hover' ] ) {
			expect( () => renderWidgetPanel( 'all', withTokenEntry( '--ck-widget-gap', token => ( { ...token, state } ) ) ) ).toThrow(
				`--ck-widget-gap in the "all" widget token panel has an empty state in "${ state }". ` +
				'Join the states with a single "+", such as "on+hover".'
			);
		}
	} );

	it( 'throws for a state repeated in a combined state and for a combined state listed twice in any order', () => {
		expect( () => renderWidgetPanel( 'all', withTokenEntry( '--ck-widget-gap', token => ( {
			...token, state: 'hover+on+hover'
		} ) ) ) ).toThrow( '--ck-widget-gap in the "all" widget token panel lists the state "hover" more than once in "hover+on+hover".' );
		expect( () => renderWidgetPanel( 'all', withTokenEntry( '--ck-widget-gap', token => ( {
			...token, state: [ 'on+hover', 'hover+on' ]
		} ) ) ) ).toThrow( '--ck-widget-gap in the "all" widget token panel lists the state "hover+on" more than once.' );
	} );

	it( 'names the data file in the errors about the shape of the data, when it is given', () => {
		expect( () => collectComponentContext( { ...WIDGET, panels: {} }, FIXTURE_THEME_PATH, undefined,
			{ dataFile: 'component-tokens/widget.cjs' } ) ).toThrow(
			'The widget token panel data must list its panels in `panels`. The data is in component-tokens/widget.cjs.'
		);
	} );

	it( 'throws for a token whose `var()` chain comes back to a token already in it', () => {
		const render = theme => () => createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context: collectComponentContext( WIDGET, FIXTURE_THEME_PATH, theme )
		} );

		// The token reads itself.
		expect( render( themeWithGap( 'var(--ck-widget-gap, 1px)' ) ) ).toThrow(
			'--ck-widget-gap, declared in components/widget/widget.css, does not resolve to a value: its `var()` chain reads ' +
			'--ck-widget-gap again, in --ck-widget-gap -> --ck-widget-gap.'
		);
		// Two tokens read each other, and the token reads one of them.
		expect( render( themeWithGap( 'var(--ck-cycle-a)', [ [ '--ck-cycle-a', 'var(--ck-cycle-b)' ],
			[ '--ck-cycle-b', 'var(--ck-cycle-a)' ] ] ) ) ).toThrow( 'in --ck-cycle-a -> --ck-cycle-b -> --ck-cycle-a.' );
		// A cycle in the fallback of an undeclared token, with several reads in every step, which would grow exponentially.
		expect( render( themeWithGap( 'var(--ck-undeclared, var(--ck-cycle-a))', [
			[ '--ck-cycle-a', 'var(--ck-cycle-b) var(--ck-cycle-b) var(--ck-cycle-b)' ],
			[ '--ck-cycle-b', 'var(--ck-cycle-c) var(--ck-cycle-c) var(--ck-cycle-a)' ],
			[ '--ck-cycle-c', '1px' ]
		] ) ) ).toThrow( 'in --ck-cycle-a -> --ck-cycle-b -> --ck-cycle-a.' );
		// Two reads of one token are no cycle.
		expect( render( themeWithGap( 'var(--ck-spacing-sm) var(--ck-spacing-sm)' ) )() ).toContain(
			'<code title="4px 4px">4px 4px</code>'
		);
	} );

	it( 'throws for a token declared `initial` that the component files read only with a fallback that gives nothing', () => {
		const theme = collectThemeContext( FIXTURE_THEME_PATH );
		const usages = theme.usages.map( usage => usage.value === 'var(--ck-widget-outline, none)' ?
			{ ...usage, value: 'var(--ck-widget-outline, red solid var(--_ck-widget-helper))' } : usage );

		expect( () => renderWidgetPanel( 'all', WIDGET, PAGE_TOKENS, { ...theme, usages } ) ).toThrow(
			'--ck-widget-outline is declared `initial`, but the component files do not read it, read it only without a fallback ' +
			'of its own, such as in `var(--ck-other, var(--ck-widget-outline))`, or read it with a fallback that gives nothing, ' +
			'such as an internal helper without a fallback, so the panel cannot show where its value comes from. It is declared ' +
			'in components/widget/widget.css.'
		);
	} );

	describe( 'the notes', () => {
		it( 'accept the names that the files of the component read or declare', () => {
			const notes = [
				// A declared token.
				'Read `--ck-widget-padding`.',
				// A legacy name read only in a `:root` value.
				'The theme reads the legacy `--ck-legacy-widget-opacity` name first.',
				// A legacy name read in a declaration outside of `:root`.
				'The theme reads the legacy `--ck-legacy-widget-enabled-opacity` name.',
				// A prefix.
				'The theme reads the legacy `--ck-legacy-widget-*` names first.'
			];

			for ( const note of notes ) {
				expect( () => renderWidgetPanel( 'all', withNote( note ) ), note ).not.toThrow();
			}
		} );

		it( 'accept a token of the theme globals that the component reads, and link it to the theme token reference', () => {
			expect( renderWidgetPanel( 'all', withNote( 'The padding reads `--ck-spacing-sm`.' ) ) ).toContain(
				'<p class="ck-token-panel__note">The padding reads ' +
				'<code>{@link framework/theme-token-reference#--ck-spacing-sm --ck-spacing-sm}</code>.</p>'
			);
		} );

		it( 'throw for a name that the files of the component neither read nor declare', () => {
			expect( () => renderWidgetPanel( 'all', withNote( 'The theme reads `--ck-legacy-widget-color` first.' ) ) ).toThrow(
				'The note of the "all" widget token panel names --ck-legacy-widget-color, which components/widget/widget.css and ' +
				'components/widget/widget-part.css neither read nor declare.'
			);
			expect( () => renderWidgetPanel( 'all', withNote( 'The theme reads `--ck-legacy-button-*` first.' ) ) ).toThrow(
				'names --ck-legacy-button-*, which'
			);
		} );

		it( 'throw for a `*` that is not at the end, and for a bare `--ck-*`', () => {
			expect( () => renderWidgetPanel( 'all', withNote( 'It reads `--ck-widget-*-color`.' ) ) ).toThrow(
				'The note of the "all" widget token panel names --ck-widget-*-color, with a `*` that is not at the end. Only a ' +
				'trailing `*` matches, as a prefix.'
			);
			expect( () => renderWidgetPanel( 'all', withNote( 'It reads `--ck-widget-**`.' ) ) ).toThrow(
				'names --ck-widget-**, with a `*` that is not at the end.'
			);
			expect( () => renderWidgetPanel( 'all', withNote( 'It reads the `--ck-*` tokens.' ) ) ).toThrow(
				'The note of the "all" widget token panel names --ck-*, which matches every token. Name the tokens, or a longer prefix.'
			);
		} );

		it( 'throw for a token of the theme globals or of another component that the component does not read', () => {
			expect( () => renderWidgetPanel( 'all', withNote( 'It uses `--ck-color-base-action`.' ) ) ).toThrow(
				'names --ck-color-base-action, which'
			);
			expect( () => renderWidgetPanel( 'all', withNote( 'It uses `--ck-other-border`.' ) ) ).toThrow(
				'names --ck-other-border, which'
			);
		} );
	} );
} );

describe( 'collectThemeContext()', () => {
	it( 'reads the tokens of the theme globals and of every component file', () => {
		const theme = collectThemeContext( FIXTURE_THEME_PATH );

		expect( theme.declaredIn.get( '--ck-spacing-sm' ) ).toBe( 'globals/_tokens.css' );
		expect( theme.declaredIn.get( '--ck-other-size' ) ).toBe( 'components/other/other.css' );
		expect( theme.aliases.get( '--ck-widget-old-padding' ) ).toBe( '--ck-widget-padding' );
		expect( new Set( theme.usages.map( ( { file } ) => file ) ) ).toEqual( new Set( [
			'components/other/other.css', 'components/widget/widget-part.css', 'components/widget/widget.css'
		] ) );
	} );

	it( 'throws for a token declared on `:root` with different values in one file, and names it once', () => {
		const directory = mkdtempSync( path.join( tmpdir(), 'component-token-theme-' ) );
		const cssPath = path.join( directory, 'components', 'widget', 'widget.css' );

		try {
			cpSync( FIXTURE_THEME_PATH, directory, { recursive: true } );
			writeFileSync( cssPath, readFileSync( cssPath, 'utf-8' ) + '\n:root {\n\t/** The gap. */\n\t--ck-widget-gap: 8px;\n}\n' );

			expect( () => collectThemeContext( directory ) ).toThrow(
				'--ck-widget-gap is declared on :root more than once in components/widget/widget.css, with different values, so ' +
				'its default value is ambiguous.'
			);
		} finally {
			rmSync( directory, { recursive: true, force: true } );
		}
	} );

	it( 'throws for a token declared on `:root` with different values in two files, and names both', () => {
		expect( () => collectThemeContext( path.join( FIXTURES_PATH, 'component-theme-conflict' ) ) ).toThrow(
			'--ck-widget-padding is declared on :root with different values in components/other/other.css and ' +
			'components/widget/widget.css, so the order of the stylesheets decides which applies.'
		);
	} );
} );

describe( 'a component with one file', () => {
	let directory;

	beforeEach( () => {
		directory = mkdtempSync( path.join( tmpdir(), 'component-token-one-file-' ) );
		mkdirSync( path.join( directory, 'components', 'x' ), { recursive: true } );
		writeFileSync( path.join( directory, 'components', 'x', 'x.css' ), [
			':root {',
			'\t/** The color. */',
			'\t--ck-x-color: initial;',
			'}',
			'',
			'.ck-x {',
			'\tcolor: var(--ck-x-color, red);',
			'\tfill: var(--ck-x-color, blue);',
			'}',
			''
		].join( '\n' ) );
	} );

	afterEach( () => {
		rmSync( directory, { recursive: true, force: true } );
	} );

	function withEntry( entry, note ) {
		return { id: 'x', files: [ 'components/x/x.css' ], panels: [ { id: 'all', label: 'X', tokens: [ entry ], note } ] };
	}

	it( 'names its file in the singular when a note names a token that the file neither reads nor declares', () => {
		const component = withEntry( { name: '--ck-x-color', unset: 'depends on the part' }, 'See `--ck-y`.' );

		expect( () => collectComponentContext( component, directory ) ).toThrow(
			'The note of the "all" x token panel names --ck-y, which components/x/x.css neither reads nor declares.'
		);
	} );

	it( 'names its file in the singular when an `unset` text names a token that nobody declares', () => {
		expect( () => collectComponentContext( withEntry( { name: '--ck-x-color', unset: 'as for `--ck-y`' } ), directory ) ).toThrow(
			'The "unset" text of --ck-x-color in the "all" x token panel names --ck-y, which no file of the theme declares on ' +
			'`:root` and components/x/x.css neither reads nor declares.'
		);
	} );
} );

describe( 'the lines of the reads', () => {
	let directory;

	beforeEach( () => {
		directory = mkdtempSync( path.join( tmpdir(), 'component-token-lines-' ) );
	} );

	afterEach( () => {
		rmSync( directory, { recursive: true, force: true } );
	} );

	it( 'are the lines where the declarations start, also inside at-rules and for a declaration over several lines', () => {
		const css = [
			':root {',
			'\t--ck-x-color: initial;',
			'}',
			'',
			'.ck-x {',
			'\tcolor: var(--ck-x-color, red);',
			'}',
			'',
			'@media (min-width: 1px) {',
			'\t.ck-x {',
			'\t\tborder: 1px',
			'\t\t\tsolid',
			'\t\t\tvar(--ck-x-color, blue);',
			'\t}',
			'}',
			'',
			'@supports (display: grid) {',
			'\t.ck-x { outline-color: var(--ck-x-color, green); }',
			'}',
			''
		].join( '\n' );

		mkdirSync( path.join( directory, 'components', 'x' ), { recursive: true } );
		writeFileSync( path.join( directory, 'components', 'x', 'x.css' ), css );

		const theme = collectThemeContext( directory, [] );

		// The condition of `@supports` is a declaration too, but it reads no token.
		const reads = theme.usages.filter( ( { value } ) => value.includes( '--ck-x-color' ) );

		expect( reads.map( ( { property, line } ) => [ property, line ] ) ).toEqual( [
			[ 'color', 6 ], [ 'border', 11 ], [ 'outline-color', 18 ]
		] );
		expect( () => getPointOfUse( '--ck-x-color', theme.usages, theme.declarations ) ).toThrow(
			'* falls back to red, at components/x/x.css:6 (color).\n' +
			'* falls back to blue, at components/x/x.css:11 (border).\n' +
			'* falls back to green, at components/x/x.css:18 (outline-color).\n'
		);
	} );
} );

describe( 'getPointOfUse()', () => {
	const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );
	const { declarations } = context;
	const usages = getOwnUsages( context );
	const withDeclarations = entries => new Map( [ ...declarations, ...entries ] );

	it( 'skips the internal helpers in the fallback', () => {
		expect( getPointOfUse( '--ck-widget-text-color', usages, declarations ) ).toEqual( [ { kind: 'inherits', property: 'color' } ] );
	} );

	it( 'follows a helper that takes the value of the token to where the helper is read', () => {
		expect( getPointOfUse( '--ck-widget-on-border', usages, declarations ) ).toEqual( [
			{ kind: 'follows', token: '--ck-widget-border' }
		] );
	} );

	it( 'follows a helper that reads the token with spaces inside `var()`', () => {
		const spaced = [
			{ property: '--_ck-widget-helper', value: 'var( --ck-widget-on-border )' },
			{ property: 'border', value: 'var(--_ck-widget-helper, var(--ck-widget-border))' }
		];

		expect( getPointOfUse( '--ck-widget-on-border', spaced, declarations ) ).toEqual( [
			{ kind: 'follows', token: '--ck-widget-border' }
		] );
	} );

	it( 'follows the token that an alias in the fallback reads, also through an alias of an alias', () => {
		const aliased = [ { property: 'padding', value: 'var(--ck-widget-gap, var(--ck-widget-older-padding))' } ];
		const withOlder = withDeclarations( [ [ '--ck-widget-older-padding', 'var(--ck-widget-old-padding)' ] ] );
		const aliases = new Map( [ ...context.aliases, [ '--ck-widget-older-padding', '--ck-widget-old-padding' ] ] );

		expect( getPointOfUse( '--ck-widget-gap', aliased, withOlder, aliases ) ).toEqual( [
			{ kind: 'follows', token: '--ck-widget-padding' }
		] );
		expect( getPointOfUse( '--ck-widget-gap', aliased, withOlder ) ).toEqual( [
			{ kind: 'follows', token: '--ck-widget-older-padding' }
		] );
	} );

	it( 'does not throw for two fallbacks that read an alias and the token that it reads', () => {
		const aliased = [
			{ property: 'padding', value: 'var(--ck-widget-gap, var(--ck-widget-old-padding))' },
			{ property: 'margin', value: 'var(--ck-widget-gap, var(--ck-widget-padding))' }
		];

		expect( getPointOfUse( '--ck-widget-gap', aliased, declarations, context.aliases ) ).toEqual( [
			{ kind: 'follows', token: '--ck-widget-padding' }
		] );
	} );

	it( 'returns a plain fallback', () => {
		expect( getPointOfUse( '--ck-widget-outline', usages, declarations ) ).toEqual( [ { kind: 'fallback', value: 'none' } ] );
	} );

	it( 'returns a compound fallback as it is instead of following its first token', () => {
		const compound = [ { property: 'border', value: 'var(--ck-widget-outline, var(--ck-widget-padding) solid var(--ck-widget-gap))' } ];

		expect( getPointOfUse( '--ck-widget-outline', compound, declarations ) ).toEqual( [
			{ kind: 'fallback', value: 'var(--ck-widget-padding) solid var(--ck-widget-gap)' }
		] );
	} );

	it( 'keeps the text after a skipped helper in the fallback', () => {
		const helper = [ { property: 'border', value: 'var(--ck-widget-outline, var(--_ck-widget-helper, 1px) solid red)' } ];

		expect( getPointOfUse( '--ck-widget-outline', helper, declarations ) ).toEqual( [ { kind: 'fallback', value: '1px solid red' } ] );
	} );

	it( 'gives nothing for a fallback with an internal helper without a fallback, wherever the helper is', () => {
		const fallbacks = [ 'var(--_ck-widget-helper)', 'var(--_ck-widget-helper) solid red', 'red solid var(--_ck-widget-helper)' ];

		for ( const fallback of fallbacks ) {
			const helper = [ { property: 'border', value: `var(--ck-widget-outline, ${ fallback })` } ];

			expect( getPointOfUse( '--ck-widget-outline', helper, declarations ), fallback ).toEqual( [] );
		}
	} );

	it( 'gives nothing for an empty fallback', () => {
		const empty = [ { property: 'outline', value: 'var(--ck-widget-outline,)', file: 'components/widget/widget.css' } ];

		expect( getPointOfUse( '--ck-widget-outline', empty, declarations ) ).toEqual( [] );
	} );

	it( 'follows a fallback that is a single `var()` with its own fallback', () => {
		const single = [ { property: 'color', value: 'var(--ck-widget-text-color, var(--ck-a, red))' } ];

		expect( getPointOfUse( '--ck-widget-text-color', single, withDeclarations( [ [ '--ck-a', 'blue' ] ] ) ) ).toEqual( [
			{ kind: 'follows', token: '--ck-a' }
		] );
	} );

	it( 'takes the fallback of a token that the theme does not declare, as the browser does', () => {
		const undeclared = [ { property: 'color', value: 'var(--ck-widget-text-color, var(--ck-undeclared, red))' } ];

		expect( getPointOfUse( '--ck-widget-text-color', undeclared, declarations ) ).toEqual( [ { kind: 'fallback', value: 'red' } ] );
	} );

	it( 'skips a legacy name read first and follows the token after it', () => {
		const legacy = [ { property: 'color', value: 'var(--ck-widget-text-color, var(--ck-legacy, var(--ck-b)))' } ];

		expect( getPointOfUse( '--ck-widget-text-color', legacy, withDeclarations( [ [ '--ck-b', 'blue' ] ] ) ) ).toEqual( [
			{ kind: 'follows', token: '--ck-b' }
		] );
	} );

	it( 'skips a legacy name inside a compound fallback', () => {
		const compound = [ {
			property: 'border',
			value: 'var(--ck-widget-outline, var(--ck-border-width-control) solid var(--ck-legacy-color, var(--ck-color-focus-border)))'
		} ];

		expect( getPointOfUse( '--ck-widget-outline', compound, declarations ) ).toEqual( [
			{ kind: 'fallback', value: 'var(--ck-border-width-control) solid var(--ck-color-focus-border)' }
		] );
	} );

	it( 'still follows a token declared `initial`', () => {
		const initial = [ { property: 'color', value: 'var(--ck-widget-hover-text-color, var(--ck-widget-text-color, red))' } ];

		expect( getPointOfUse( '--ck-widget-hover-text-color', initial, declarations ) ).toEqual( [
			{ kind: 'follows', token: '--ck-widget-text-color' }
		] );
	} );

	it( 'throws for a fallback that reads an undeclared token without a fallback, and names the file', () => {
		const broken = [ { property: 'color', value: 'var(--ck-widget-text-color, var(--ck-undeclared))', file: 'components/a.css' } ];

		expect( () => getPointOfUse( '--ck-widget-text-color', broken, declarations ) ).toThrow(
			'--ck-widget-text-color is read in components/a.css with the fallback `var(--ck-undeclared)`, which reads ' +
			'--ck-undeclared, a token that the theme does not declare, without a fallback'
		);
	} );

	it( 'throws when the places that read a token give different fallbacks', () => {
		const conflicting = [
			{ property: 'color', value: 'var(--ck-widget-text-color, inherit)' },
			{ property: 'color', value: 'var(--ck-widget-text-color, red)' }
		];

		expect( () => getPointOfUse( '--ck-widget-text-color', conflicting, declarations ) ).toThrow(
			'--ck-widget-text-color is declared `initial` and read with 2 different defaults'
		);
	} );

	it( 'throws when a helper that takes the value of the token is read with different fallbacks', () => {
		const conflicting = [
			{ property: '--_ck-widget-helper', value: 'var(--ck-widget-text-color)' },
			{ property: 'color', value: 'var(--_ck-widget-helper, inherit)' },
			{ property: 'outline', value: 'var(--_ck-widget-helper, none)' }
		];

		expect( () => getPointOfUse( '--ck-widget-text-color', conflicting, declarations ) ).toThrow(
			'--ck-widget-text-color is declared `initial` and read with 2 different defaults'
		);
	} );

	it( 'lists the reads of a helper set to the token in two places once through each of them', () => {
		const conflicting = [
			{ property: '--_ck-widget-helper', value: 'var(--ck-widget-text-color)', file: 'components/a.css', line: 2 },
			{ property: '--_ck-widget-helper', value: 'var(--ck-widget-text-color)', file: 'components/b.css', line: 4 },
			{ property: 'color', value: 'var(--_ck-widget-helper, red)', file: 'components/c.css', line: 6 },
			{ property: 'outline-color', value: 'var(--ck-widget-text-color, inherit)', file: 'components/c.css', line: 8 }
		];

		expect( () => getPointOfUse( '--ck-widget-text-color', conflicting, declarations ) ).toThrow(
			'* falls back to red, at components/c.css:6 (color, through --_ck-widget-helper set at components/a.css:2) and ' +
			'components/c.css:6 (color, through --_ck-widget-helper set at components/b.css:4).\n' +
			'* inherits the outline-color, at components/c.css:8 (outline-color).\n'
		);
	} );

	it( 'lists a declaration that reads the token twice with one default once', () => {
		const conflicting = [
			{
				property: 'border-radius',
				value: 'var(--ck-widget-text-color, 2px) 0 0 var(--ck-widget-text-color, 2px)',
				file: 'a.css',
				line: 1
			},
			{ property: 'margin', value: 'var(--ck-widget-text-color, 2px) var(--ck-widget-text-color, 0)', file: 'a.css', line: 2 }
		];

		expect( () => getPointOfUse( '--ck-widget-text-color', conflicting, declarations ) ).toThrow(
			'one source:\n' +
			'* falls back to 2px, at a.css:1 (border-radius) and a.css:2 (margin).\n' +
			'* falls back to 0, at a.css:2 (margin).\n'
		);
	} );

	it( 'lists a read nested in the fallback of another `var()` with its own fallback', () => {
		const conflicting = [
			{ property: 'color', value: 'var(--ck-widget-hover-text-color, var(--ck-widget-text-color, red))', file: 'a.css', line: 1 },
			{ property: 'fill', value: 'var(--ck-widget-text-color, blue)', file: 'a.css', line: 2 }
		];

		expect( () => getPointOfUse( '--ck-widget-text-color', conflicting, declarations ) ).toThrow(
			'one source:\n' +
			'* falls back to red, at a.css:1 (color).\n' +
			'* falls back to blue, at a.css:2 (fill).\n'
		);
	} );

	it( 'stops at a cycle of helpers', () => {
		const cycle = [
			{ property: '--_ck-widget-a', value: 'var(--ck-widget-text-color)' },
			{ property: '--_ck-widget-b', value: 'var(--_ck-widget-a)' },
			{ property: '--_ck-widget-a', value: 'var(--_ck-widget-b)' },
			{ property: 'color', value: 'var(--_ck-widget-b, red)' }
		];

		expect( getPointOfUse( '--ck-widget-text-color', cycle, declarations ) ).toEqual( [ { kind: 'fallback', value: 'red' } ] );
	} );

	it( 'lists each default with every read that gives it, the file and the line, the property, and the helpers on the way', () => {
		const conflicting = [
			{ property: 'color', value: 'var(--ck-widget-text-color, inherit)', file: 'components/a.css', line: 3 },
			{ property: '--_ck-widget-outer', value: 'var(--ck-widget-text-color)', file: 'components/a.css', line: 5 },
			{ property: '--_ck-widget-inner', value: 'var(--_ck-widget-outer)', file: 'components/b.css', line: 7 },
			{
				property: 'outline-color', value: 'var(--_ck-widget-inner, var(--ck-color-focus-border))', file: 'components/b.css', line: 9
			},
			{ property: 'border-color', value: 'var(--ck-widget-text-color, var(--ck-color-focus-border))', file: 'components/c.css' },
			{ property: 'fill', value: 'var(--ck-widget-text-color, red)', file: 'components/c.css', line: 11 },
			{ property: 'stroke', value: 'var(--ck-widget-text-color, red)' }
		];

		expect( () => getPointOfUse( '--ck-widget-text-color', conflicting, declarations ) ).toThrow( [
			'--ck-widget-text-color is declared `initial` and read with 3 different defaults, so the token panel cannot show one ' +
				'source:',
			'* inherits the UI text color, at components/a.css:3 (color).',
			'* follows --ck-color-focus-border, at components/b.css:9 (outline-color, through --_ck-widget-outer set at ' +
				'components/a.css:5, through --_ck-widget-inner set at components/b.css:7) and components/c.css (border-color).',
			'* falls back to red, at components/c.css:11 (fill) and an unknown file (stroke).',
			'Give these reads the same fallback, or, when the defaults differ on purpose, describe the default of the token in ' +
				'words with "unset" in the token panel data.'
		].join( '\n' ) );
	} );
} );

describe( 'findPointOfUse()', () => {
	const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );

	it( 'looks in all component files when the files of the component give nothing', () => {
		expect( getPointOfUse( '--ck-widget-context-border', getOwnUsages( context ), context.declarations ) ).toEqual( [] );
		expect( findPointOfUse( '--ck-widget-context-border', context ) ).toEqual( [ { kind: 'follows', token: '--ck-other-border' } ] );
	} );

	it( 'keeps the point of use of the files of the component, even when another file reads a helper of the token differently', () => {
		// The lines are the lines of the fixture files, where the declarations start.
		expect( () => getPointOfUse( '--ck-widget-context-radius', context.allUsages, context.declarations ) ).toThrow(
			'--ck-widget-context-radius is declared `initial` and read with 2 different defaults, so the token panel cannot ' +
			'show one source:\n' +
			'* falls back to 8px, at components/other/other.css:17 (border-radius, through --_ck-other-context-radius set at ' +
			'components/widget/widget.css:95).\n' +
			'* follows --ck-radius-control, at components/widget/widget.css:97 (border-radius).\n'
		);
		expect( findPointOfUse( '--ck-widget-context-radius', context ) ).toEqual( [
			{ kind: 'follows', token: '--ck-radius-control' }
		] );
	} );

	it( 'looks in the files of the component of the token, not of the rendered component, for a token of another component', () => {
		const otherContext = collectComponentContext( OTHER, FIXTURE_THEME_PATH );

		expect( findPointOfUse( '--ck-widget-context-radius', otherContext ) ).toEqual( [
			{ kind: 'follows', token: '--ck-radius-control' }
		] );
		expect( getChain( '--ck-widget-context-radius', otherContext ) ).toEqual( getChain( '--ck-widget-context-radius', context ) );
	} );

	it( 'prefers the files of the data file that lists a token of another component to the file that declares it', () => {
		const homeFiles = new Map( [ [ '--ck-widget-context-radius', [ 'components/other/other.css' ] ] ] );
		const otherContext = collectComponentContext( OTHER, FIXTURE_THEME_PATH, undefined, { homeFiles } );

		// The given file does not read the token, so the lookup goes on in all component files, where a helper of the token
		// is read with another fallback.
		expect( () => findPointOfUse( '--ck-widget-context-radius', otherContext ) ).toThrow(
			'--ck-widget-context-radius is declared `initial` and read with 2 different defaults'
		);
	} );
} );

describe( 'the `unset` text of a token entry', () => {
	// The fixture reads the outline token with the fallback `none` in `widget.css`, so this read gives it a second default.
	const RED_OUTLINE = { property: 'outline', value: 'var(--ck-widget-outline, red)', file: 'components/widget/widget-part.css', line: 3 };
	const TEXT = 'depends on the part: `none` on the widget, `red` on its parts, as for `--ck-widget-border`';

	// Returns the theme of the fixture with the given declarations outside of `:root` added.
	function themeWithUsages( ...usages ) {
		const theme = collectThemeContext( FIXTURE_THEME_PATH );

		return { ...theme, usages: [ ...theme.usages, ...usages ] };
	}

	// Returns the widget data with the given `unset` text in the entry of a token, in whichever panel lists it.
	function withUnset( name, unset ) {
		return withPanels( WIDGET.panels.map( panel => ( {
			...panel,
			tokens: panel.tokens.map( token => token.name === name ? { ...token, unset } : token )
		} ) ) );
	}

	it( 'renders the text after "Not set" instead of the point of use, with the token names and inline code formatted', () => {
		const component = withUnset( '--ck-widget-outline', TEXT );
		const row = getRow( renderWidgetPanel( 'all', component, PAGE_TOKENS, themeWithUsages( RED_OUTLINE ) ), '--ck-widget-outline' );

		expect( row ).toContain( '<em class="ck-token-panel__unset">Not set</em>' );
		expect( row ).toContain(
			'<span class="ck-token-panel__sep">, </span><span class="ck-token-panel__source">depends on the part: <code>none</code> ' +
			'on the widget, <code>red</code> on its parts, as for <a href="#--ck-widget-border"><code>--ck-widget-border</code></a>' +
			'</span>'
		);
		expect( row ).not.toContain( 'falls back to' );
	} );

	it( 'escapes HTML in the text, in the row and in the chain of the popover', () => {
		const component = withUnset( '--ck-widget-outline', 'is <b>bold</b> & "quoted"' );
		const html = renderWidgetPanel( 'all', component, PAGE_TOKENS, themeWithUsages( RED_OUTLINE ) );

		expect( getRow( html, '--ck-widget-outline' ) ).toContain( 'is &lt;b&gt;bold&lt;/b&gt; &amp; &quot;quoted&quot;' );
		expect( html ).not.toContain( '<b>bold</b>' );
		expect( getChain( '--ck-widget-outline', collectComponentContext( component, FIXTURE_THEME_PATH, themeWithUsages( RED_OUTLINE ) ) )
			.end ).toBe( 'is <b>bold</b> & "quoted"' );
	} );

	it( 'is needed for a token read with different defaults, which throws without it and names each read', () => {
		expect( () => renderWidgetPanel( 'all', WIDGET, PAGE_TOKENS, themeWithUsages( RED_OUTLINE ) ) ).toThrow(
			'--ck-widget-outline is declared `initial` and read with 2 different defaults, so the token panel cannot show one ' +
			'source:\n' +
			'* falls back to red, at components/widget/widget-part.css:3 (outline).\n' +
			'* falls back to none, at components/widget/widget.css:72 (outline).\n' +
			'Give these reads the same fallback, or, when the defaults differ on purpose, describe the default of the token in ' +
			'words with "unset" in the token panel data.'
		);
	} );

	it( 'is accepted for a token whose different defaults are only in the files of other components', () => {
		// The widget files read the token only through a helper that the other component reads, so the defaults come from
		// all component files: the border of the other component and this one.
		const redBorder = {
			property: 'border', value: 'var(--ck-widget-context-border, red)', file: 'components/other/other.css', line: 2
		};
		const component = withUnset( '--ck-widget-context-border', 'takes the border of the container' );
		const row = getRow(
			renderWidgetPanel( 'container', component, PAGE_TOKENS, themeWithUsages( redBorder ) ), '--ck-widget-context-border'
		);

		expect( row ).toContain( '<span class="ck-token-panel__source">takes the border of the container</span>' );
	} );

	it( 'ends the popover of the token with the text, without the backticks', () => {
		const context = collectComponentContext( withUnset( '--ck-widget-outline', TEXT ), FIXTURE_THEME_PATH,
			themeWithUsages( RED_OUTLINE ) );

		expect( getChain( '--ck-widget-outline', context ) ).toEqual( {
			steps: [ '--ck-widget-outline' ],
			layers: [ 'Component' ],
			end: 'depends on the part: none on the widget, red on its parts, as for --ck-widget-border',
			color: null
		} );
	} );

	// Returns the context of the other component with the given text of the page for the outline token, whose home files are
	// the widget files.
	function otherContextWithText( text, theme = themeWithUsages( RED_OUTLINE ) ) {
		return collectComponentContext( OTHER, FIXTURE_THEME_PATH, theme, {
			homeFiles: new Map( [ [ '--ck-widget-outline', WIDGET.files ] ] ),
			pageUnsetTexts: new Map( [ [ '--ck-widget-outline', text ] ] )
		} );
	}

	it( 'ends the popover of a token of another component with the text given for the page', () => {
		expect( getChain( '--ck-widget-outline', otherContextWithText( 'depends on the part' ) ).end ).toBe( 'depends on the part' );
	} );

	it( 'leaves out a text given for the page for a token without a default, and ends with "Not set"', () => {
		const theme = collectThemeContext( FIXTURE_THEME_PATH );
		const usages = theme.usages.filter( ( { value } ) => !value.includes( '--ck-widget-outline' ) );

		expect( getChain( '--ck-widget-outline', otherContextWithText( 'depends on the part', { ...theme, usages } ) ).end )
			.toBe( 'Not set' );
	} );

	it( 'leaves out a text given for the page that the panel of the token would reject, and follows the point of use', () => {
		// Without the second read, the token has one default, so its own panel throws for the text.
		const oneDefault = otherContextWithText( 'depends on the part', collectThemeContext( FIXTURE_THEME_PATH ) );

		expect( getChain( '--ck-widget-outline', oneDefault ).end ).toBe( 'falls back to none' );

		for ( const blank of [ '', ' ' ] ) {
			// With two defaults and no text, the popover throws as the row of the token does.
			expect( () => getChain( '--ck-widget-outline', otherContextWithText( blank ) ), JSON.stringify( blank ) ).toThrow(
				'--ck-widget-outline is declared `initial` and read with 2 different defaults'
			);
		}
	} );

	it( 'shows in the row of a token only the text of its own panel, not a text given for the page', () => {
		const pageUnsetTexts = new Map( [ [ '--ck-widget-outline', 'the text of the page' ] ] );
		const html = createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context: collectComponentContext( WIDGET, FIXTURE_THEME_PATH, undefined, { pageUnsetTexts } )
		} );

		expect( getRow( html, '--ck-widget-outline' ) ).toContain( 'falls back to <code>none</code>' );
		expect( html ).not.toContain( 'the text of the page' );
	} );

	it( 'follows the further fallback of the read in the popover of a row that follows the token', () => {
		const redText = { property: 'color', value: 'var(--ck-widget-text-color, red)', file: 'components/widget/widget.css', line: 1 };
		const component = withUnset( '--ck-widget-text-color', 'takes the `color` of the parent' );
		const html = renderWidgetPanel( 'all', component, PAGE_TOKENS, themeWithUsages( redText ) );
		const row = getRow( html, '--ck-widget-hover-text-color' );

		expect( row ).toContain( '&quot;end&quot;:&quot;inherits the UI text color&quot;' );
	} );

	it( 'uses the text of the component over a text given for the page for the same token', () => {
		const pageUnsetTexts = new Map( [ [ '--ck-widget-outline', 'the text of the page' ] ] );
		const context = collectComponentContext( withUnset( '--ck-widget-outline', 'the text of the component' ), FIXTURE_THEME_PATH,
			themeWithUsages( RED_OUTLINE ), { pageUnsetTexts } );

		expect( getChain( '--ck-widget-outline', context ).end ).toBe( 'the text of the component' );

		// Without a text of the component, the popover takes the text of the page.
		const pageContext = collectComponentContext( WIDGET, FIXTURE_THEME_PATH, themeWithUsages( RED_OUTLINE ), { pageUnsetTexts } );

		expect( getChain( '--ck-widget-outline', pageContext ).end ).toBe( 'the text of the page' );
	} );

	it( 'throws for a deprecated token that is not declared `initial`, before the check of its value', () => {
		expect( () => renderWidgetPanel( 'container', withUnset( '--ck-widget-old-padding', TEXT ) ) ).toThrow(
			'--ck-widget-old-padding in the "container" widget token panel has "unset", but it is deprecated, so the row shows ' +
			'the token to use instead, --ck-widget-padding.'
		);
	} );

	it( 'renders a deprecated token declared `initial` with several defaults with the token to use instead, without a text', () => {
		const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-outline',
			token => ( { ...token, deprecated: '--ck-widget-border' } ) );
		const row = getRow( renderWidgetPanel( 'all', WIDGET, PAGE_TOKENS, { ...theme, usages: [ ...theme.usages, RED_OUTLINE ] } ),
			'--ck-widget-outline' );

		expect( row ).toContain( '<em class="ck-token-panel__unset">Not set</em>' );
		expect( row ).toContain( 'Use instead: <a class="ck-token-panel__link" href="#--ck-widget-border"' );
	} );

	it( 'leads the popover of a deprecated token declared `initial` with several defaults to the token to use instead', () => {
		const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-outline',
			token => ( { ...token, deprecated: '--ck-widget-border' } ) );
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH, { ...theme, usages: [ ...theme.usages, RED_OUTLINE ] } );

		expect( getChain( '--ck-widget-outline', context ) ).toEqual( {
			steps: [ '--ck-widget-outline', '--ck-widget-border' ],
			end: '1px solid transparent',
			color: null,
			layers: [ 'Component', 'Component' ]
		} );
	} );

	it( 'throws for a deprecated token declared `initial` that the component files do not read', () => {
		const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-outline',
			token => ( { ...token, deprecated: '--ck-widget-border' } ) );
		const usages = theme.usages.filter( ( { value } ) => !value.includes( '--ck-widget-outline' ) );

		expect( () => renderWidgetPanel( 'all', WIDGET, PAGE_TOKENS, { ...theme, usages } ) ).toThrow(
			'--ck-widget-outline is declared `initial`, but the component files do not read it'
		);
	} );

	it( 'leads the popover of a deprecated token declared `initial` with one default to the token to use instead', () => {
		const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-outline',
			token => ( { ...token, deprecated: '--ck-widget-border' } ) );
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH, theme );

		expect( getChain( '--ck-widget-outline', context ).steps ).toEqual( [ '--ck-widget-outline', '--ck-widget-border' ] );
	} );

	it( 'leads the popover of a token that follows a deprecated token with several defaults to the token to use instead', () => {
		const redText = { property: 'color', value: 'var(--ck-widget-text-color, red)', file: 'components/widget/widget.css', line: 1 };
		const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-text-color',
			token => ( { ...token, deprecated: '--ck-widget-border' } ) );
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH, { ...theme, usages: [ ...theme.usages, redText ] } );

		expect( getChain( '--ck-widget-hover-text-color', context ) ).toMatchObject( {
			steps: [ '--ck-widget-hover-text-color', '--ck-widget-text-color', '--ck-widget-border' ],
			end: '1px solid transparent'
		} );
	} );

	it( 'leads the popover of a deprecated token declared in two files to the token that its row names', () => {
		const component = { ...WIDGET, files: [ 'components/widget/widget-part.css', 'components/widget/widget.css' ] };
		const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-outline',
			token => ( { ...token, deprecated: '--ck-widget-border' } ) );
		const outline = theme.tokensByFile.get( 'components/widget/widget.css' ).find( token => token.name === '--ck-widget-outline' );
		const partTokens = theme.tokensByFile.get( 'components/widget/widget-part.css' );

		// The same value in a file that the component lists first, deprecated in favor of another token.
		theme.tokensByFile.set( 'components/widget/widget-part.css',
			[ ...partTokens, { ...outline, file: 'components/widget/widget-part.css', deprecated: '--ck-widget-text-color' } ] );

		const context = collectComponentContext( component, FIXTURE_THEME_PATH, theme );
		const html = createComponentTokenPanel( {
			component,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context
		} );

		expect( getRow( html, '--ck-widget-outline' ) ).toContain(
			'Use instead: <a class="ck-token-panel__link" href="#--ck-widget-text-color"'
		);
		expect( getChain( '--ck-widget-outline', context ).steps ).toEqual( [ '--ck-widget-outline', '--ck-widget-text-color' ] );
	} );

	it( 'follows the point of use of a token whose row shows a declaration that is not deprecated, as in another file', () => {
		const component = { ...WIDGET, files: [ 'components/widget/widget-part.css', 'components/widget/widget.css' ] };
		const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-outline',
			token => ( { ...token, deprecated: '--ck-widget-border' } ) );
		const outline = theme.tokensByFile.get( 'components/widget/widget.css' ).find( token => token.name === '--ck-widget-outline' );
		const partTokens = theme.tokensByFile.get( 'components/widget/widget-part.css' );

		// The same value, not deprecated, in a file that the component lists first.
		theme.tokensByFile.set( 'components/widget/widget-part.css',
			[ ...partTokens, { ...outline, file: 'components/widget/widget-part.css', deprecated: null } ] );

		const context = collectComponentContext( component, FIXTURE_THEME_PATH, theme );
		const html = createComponentTokenPanel( {
			component,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context
		} );

		expect( getRow( html, '--ck-widget-outline' ) ).not.toContain( 'Use instead' );
		expect( getChain( '--ck-widget-outline', context ) ).toMatchObject( {
			steps: [ '--ck-widget-outline' ],
			end: 'falls back to none'
		} );
	} );

	it( 'throws for a deprecated token, whose row shows the token to use instead', () => {
		const theme = themeWithToken( 'components/widget/widget.css', '--ck-widget-outline',
			token => ( { ...token, deprecated: '--ck-widget-border' } ) );

		expect( () => renderWidgetPanel( 'all', withUnset( '--ck-widget-outline', TEXT ), PAGE_TOKENS,
			{ ...theme, usages: [ ...theme.usages, RED_OUTLINE ] } ) ).toThrow(
			'--ck-widget-outline in the "all" widget token panel has "unset", but it is deprecated, so the row shows the token to ' +
			'use instead, --ck-widget-border. Leave out "unset", or move it to the entry of that token.'
		);
	} );

	it( 'shows a link expression in the popover as its label, or as its target without one', () => {
		const component = withUnset( '--ck-widget-outline',
			'see the {@link framework/theme-customization theme customization} guide or {@link framework/theme-customization}' );
		const html = renderWidgetPanel( 'all', component, PAGE_TOKENS, themeWithUsages( RED_OUTLINE ) );
		const context = collectComponentContext( component, FIXTURE_THEME_PATH, themeWithUsages( RED_OUTLINE ) );

		expect( getRow( html, '--ck-widget-outline' ) ).toContain(
			'see the {@link framework/theme-customization theme customization} guide or {@link framework/theme-customization}'
		);
		expect( getChain( '--ck-widget-outline', context ).end ).toBe(
			'see the theme customization guide or framework/theme-customization'
		);
	} );

	it( 'shows a link label with inline code and extra spaces in the popover as plain words', () => {
		const text = 'see the {@link  framework/theme-customization  `theme`\n customization} guide';
		const component = withUnset( '--ck-widget-outline', text );
		const context = collectComponentContext( component, FIXTURE_THEME_PATH, themeWithUsages( RED_OUTLINE ) );

		expect( getChain( '--ck-widget-outline', context ).end ).toBe( 'see the theme customization guide' );
	} );

	it( 'throws for a token name in the text that neither the theme nor the files of the component know', () => {
		const component = withUnset( '--ck-widget-outline', 'as for `--ck-widget-missing`' );

		expect( () => renderWidgetPanel( 'all', component, PAGE_TOKENS, themeWithUsages( RED_OUTLINE ) ) ).toThrow(
			'The "unset" text of --ck-widget-outline in the "all" widget token panel names --ck-widget-missing, which no file of ' +
			'the theme declares on `:root` and components/widget/widget.css and components/widget/widget-part.css neither read ' +
			'nor declare.'
		);
	} );

	it( 'accepts a token name in the text that another component file or the theme globals declare', () => {
		// The widget files do not name these tokens, so only the theme knows them.
		const component = withUnset( '--ck-widget-outline', 'as for `--ck-other-border`, `--ck-other-b*` or `--ck-color-base-action`' );
		const row = getRow( renderWidgetPanel( 'all', component, PAGE_TOKENS, themeWithUsages( RED_OUTLINE ) ), '--ck-widget-outline' );

		expect( row ).toContain( '<a href="#--ck-other-border"><code>--ck-other-border</code></a>' );
	} );

	it( 'keeps the stricter rule of a note, which counts only the names that the files of the component read or declare', () => {
		expect( () => renderWidgetPanel( 'all', withNote( 'See `--ck-other-border`.' ) ) ).toThrow(
			'The note of the "all" widget token panel names --ck-other-border, which components/widget/widget.css and ' +
			'components/widget/widget-part.css neither read nor declare.'
		);
	} );

	it( 'throws for a token with one default, and names the default and its read', () => {
		expect( () => renderWidgetPanel( 'all', withUnset( '--ck-widget-outline', TEXT ) ) ).toThrow(
			'--ck-widget-outline in the "all" widget token panel has "unset", but the reads that the panel compares give one ' +
			'default, which the row shows: falls back to none, at components/widget/widget.css:72 (outline). Leave out "unset": it ' +
			'is only for a token declared `initial` with different defaults in the reads that the panel compares. These are the ' +
			'reads in components/widget/widget.css and components/widget/widget-part.css, or in all component files of the UI ' +
			'theme when those give no default.'
		);
	} );

	it( 'lists the reads of the one default in the order of the files and the lines', () => {
		const theme = collectThemeContext( FIXTURE_THEME_PATH );
		const usages = theme.usages.map( usage => usage.value === 'var(--ck-widget-outline, none)' ?
			{ ...usage, value: 'var(--ck-widget-outline, red)' } : usage );

		expect( () => renderWidgetPanel( 'all', withUnset( '--ck-widget-outline', TEXT ), PAGE_TOKENS,
			{ ...theme, usages: [ ...usages, RED_OUTLINE ] } ) ).toThrow(
			'row shows: falls back to red, at components/widget/widget-part.css:3 (outline) and components/widget/widget.css:72 ' +
			'(outline).'
		);
	} );

	it( 'throws for a token that no component file reads with a fallback that gives a value', () => {
		const theme = collectThemeContext( FIXTURE_THEME_PATH );
		const usages = theme.usages.filter( ( { value } ) => !value.includes( '--ck-widget-outline' ) );

		expect( () => renderWidgetPanel( 'all', withUnset( '--ck-widget-outline', TEXT ), PAGE_TOKENS, { ...theme, usages } ) ).toThrow(
			'--ck-widget-outline in the "all" widget token panel has "unset", but the component files do not read it with ' +
			'a fallback that gives a value, so there is no default to describe. Give the reads of the token a fallback in the ' +
			'CSS, and then leave out "unset" if they give one default.'
		);
	} );

	it( 'throws for a token that is not declared `initial`', () => {
		expect( () => renderWidgetPanel( 'all', withUnset( '--ck-widget-padding', TEXT ) ) ).toThrow(
			'--ck-widget-padding in the "all" widget token panel has "unset", but it is declared with the value ' +
			'`var(--ck-spacing-sm)` in components/widget/widget.css, which the row shows. Leave out "unset"'
		);
	} );

	it( 'throws for a value that is not a text, and for an empty text', () => {
		for ( const value of [ 3, null, [ 'a text' ], { text: 'a text' } ] ) {
			expect( () => renderWidgetPanel( 'all', withUnset( '--ck-widget-outline', value ) ), JSON.stringify( value ) ).toThrow(
				'--ck-widget-outline in the "all" widget token panel has "unset" set to a value that is not a text.'
			);
		}

		expect( () => renderWidgetPanel( 'all', withUnset( '--ck-widget-outline', ' ' ) ) ).toThrow(
			'--ck-widget-outline in the "all" widget token panel has an empty "unset". Describe in words what the token gives ' +
			'while it is not set, or leave out "unset".'
		);
	} );
} );

describe( 'getChain()', () => {
	// The globals of the fixture make one layer, so the steps of a chain show it.
	const LAYERS = [ { title: 'Semantic', topics: [ { files: [ '_tokens.css' ] } ] } ];
	const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH, collectThemeContext( FIXTURE_THEME_PATH, LAYERS ) );

	it( 'lists the tokens read one by one and the resolved value', () => {
		expect( getChain( '--ck-widget-background', context ) ).toEqual( {
			steps: [ '--ck-widget-background', '--ck-color-surface-action', '--ck-color-base-action' ],
			layers: [ 'Component', 'Semantic', 'Semantic' ],
			end: 'hsl(228 63% 56%)',
			color: 'hsl(228 63% 56%)'
		} );
	} );

	it( 'follows a token declared `initial` through its point of use, to the value of the token that it follows', () => {
		expect( getChain( '--ck-widget-active-border-color', context ) ).toEqual( {
			steps: [
				'--ck-widget-active-border-color', '--ck-widget-focus-border-color', '--ck-color-focus-border', '--ck-color-base-action'
			],
			layers: [ 'Component', 'Component', 'Semantic', 'Semantic' ],
			end: 'hsl(228 63% 56%)',
			color: 'hsl(228 63% 56%)'
		} );
	} );

	it( 'follows a token declared `initial` in a component file through the point of use in another component file', () => {
		expect( getChain( '--ck-widget-context-border', context ) ).toEqual( {
			steps: [ '--ck-widget-context-border', '--ck-other-border' ],
			layers: [ 'Component', 'Component' ],
			end: '1px solid hsl(0 100% 50%)',
			color: null
		} );
	} );

	it( 'follows a token whose value is a single `var()` with nested fallbacks', () => {
		const declarations = new Map( [
			...context.declarations,
			[ '--ck-color-nested', 'var(--ck-color-surface-action, var(--ck-color-missing, var(--ck-color-other, red)))' ]
		] );

		expect( getChain( '--ck-color-nested', { ...context, declarations } ) ).toEqual( {
			steps: [ '--ck-color-nested', '--ck-color-surface-action', '--ck-color-base-action' ],
			// A token that the theme files do not declare has no layer.
			layers: [ null, 'Semantic', 'Semantic' ],
			end: 'hsl(228 63% 56%)',
			color: 'hsl(228 63% 56%)'
		} );
	} );

	it( 'stops at a token whose selected fallback is not a single `var()` and ends with the value of the whole fallback', () => {
		const declarations = new Map( [
			...context.declarations,
			[ '--ck-color-compound', 'var(--ck-color-missing, var(--ck-widget-padding) solid var(--ck-color-surface-action))' ]
		] );

		expect( getChain( '--ck-color-compound', { ...context, declarations } ) ).toEqual( {
			steps: [ '--ck-color-compound' ],
			layers: [ null ],
			end: '4px solid hsl(228 63% 56%)',
			color: null
		} );
	} );

	it( 'follows a single `var()` fallback before it stops at a compound one', () => {
		const declarations = new Map( [
			...context.declarations,
			[ '--ck-color-outer', 'var(--ck-color-missing, var(--ck-color-inner))' ],
			[ '--ck-color-inner', 'var(--ck-color-other-missing, var(--ck-widget-padding) solid var(--ck-color-surface-action))' ]
		] );

		expect( getChain( '--ck-color-outer', { ...context, declarations } ) ).toEqual( {
			steps: [ '--ck-color-outer', '--ck-color-inner' ],
			layers: [ null, null ],
			end: '4px solid hsl(228 63% 56%)',
			color: null
		} );
	} );

	it( 'ends with "Not set" at a token of the theme globals declared `initial`', () => {
		const declarations = new Map( [ ...context.declarations, [ '--ck-color-unset', 'initial' ] ] );
		const declaredIn = new Map( [ ...context.declaredIn, [ '--ck-color-unset', 'globals/_tokens.css' ] ] );

		expect( getChain( '--ck-color-unset', { ...context, declarations, declaredIn } ) ).toEqual( {
			steps: [ '--ck-color-unset' ],
			layers: [ 'Semantic' ],
			end: 'Not set',
			color: null
		} );
	} );

	it( 'ends with the point of use of a token that is not set', () => {
		expect( getChain( '--ck-widget-hover-text-color', context ) ).toEqual( {
			steps: [ '--ck-widget-hover-text-color', '--ck-widget-text-color' ],
			layers: [ 'Component', 'Component' ],
			end: 'inherits the UI text color',
			color: null
		} );
	} );

	it( 'gives no layer to a token of the theme globals in a file of no layer', () => {
		const unlayered = collectComponentContext( WIDGET, FIXTURE_THEME_PATH, collectThemeContext( FIXTURE_THEME_PATH, [] ) );

		expect( getChain( '--ck-widget-background', unlayered ).layers ).toEqual( [ 'Component', null, null ] );
	} );
} );

describe( 'getCachedComponent()', () => {
	let directory, themePath, dataPath, otherDataPath, cssPath;

	beforeEach( () => {
		directory = mkdtempSync( path.join( tmpdir(), 'component-token-panel-' ) );
		themePath = path.join( directory, 'theme' );
		dataPath = path.join( directory, 'component-tokens', 'widget.cjs' );
		otherDataPath = path.join( directory, 'component-tokens', 'other.cjs' );
		cssPath = path.join( themePath, 'components', 'widget', 'widget.css' );

		cpSync( FIXTURE_THEME_PATH, themePath, { recursive: true } );
		cpSync( FIXTURE_DATA_PATH, path.dirname( dataPath ), { recursive: true } );
	} );

	afterEach( () => {
		rmSync( directory, { recursive: true, force: true } );
	} );

	function render( panelId, entry = getCachedComponent( dataPath, themePath ) ) {
		return createComponentTokenPanel( {
			component: entry.component,
			panelId,
			themePath,
			referenceTokens: REFERENCE_TOKENS,
			pageTokens: entry.pageTokens,
			context: entry.context
		} );
	}

	// Writes a file with a modification time in the future, so the change shows even within the precision of the clock.
	function write( file, content, seconds ) {
		writeFileSync( file, content );

		const time = Date.now() / 1000 + seconds;

		utimesSync( file, time, time );
	}

	function writeOtherData( names, seconds ) {
		const data = { ...OTHER, panels: [ { ...OTHER.panels[ 0 ], tokens: names.map( name => ( { name } ) ) } ] };

		write( otherDataPath, `module.exports = ${ JSON.stringify( data ) };\n`, seconds );
	}

	it( 'returns the cached entry until a CSS file changes', () => {
		const first = getCachedComponent( dataPath, themePath );

		expect( getCachedComponent( dataPath, themePath ) ).toBe( first );
		expect( getRow( render( 'all', first ), '--ck-widget-gap' ) ).toContain( '<code title="2px 4px">2px 4px</code>' );

		write( cssPath, readFileSync( cssPath, 'utf-8' ).replace( '--ck-widget-gap: 2px 4px;', '--ck-widget-gap: 6px 8px;' ), 10 );

		const second = getCachedComponent( dataPath, themePath );

		expect( second ).not.toBe( first );
		expect( getRow( render( 'all', second ), '--ck-widget-gap' ) ).toContain( '<code title="6px 8px">6px 8px</code>' );
	} );

	it( 'shows the edits of an unlisted component file and of a theme globals file, and a new component file', () => {
		const otherCssPath = path.join( themePath, 'components', 'other', 'other.css' );
		const globalsPath = path.join( themePath, 'globals', '_tokens.css' );
		const newCssPath = path.join( themePath, 'components', 'new', 'new.css' );
		const first = getCachedComponent( dataPath, themePath );

		write( otherCssPath, readFileSync( otherCssPath, 'utf-8' ).replace( '--ck-other-size: 16px;', '--ck-other-size: 20px;' ), 10 );

		const second = getCachedComponent( dataPath, themePath );

		expect( second ).not.toBe( first );
		expect( getRow( render( 'all', second ), '--ck-widget-icon-size' ) ).toContain( '<code title="10px">10px</code>' );

		write( globalsPath, readFileSync( globalsPath, 'utf-8' ).replace( '--ck-spacing-sm: 4px;', '--ck-spacing-sm: 6px;' ), 20 );

		const third = getCachedComponent( dataPath, themePath );

		expect( third ).not.toBe( second );
		expect( getRow( render( 'all', third ), '--ck-widget-padding' ) ).toContain( '<code title="6px">6px</code>' );

		mkdirSync( path.dirname( newCssPath ) );
		write( newCssPath, ':root {\n\t/** The size of a new component. */\n\t--ck-new-size: 1px;\n}\n', 30 );

		const fourth = getCachedComponent( dataPath, themePath );

		expect( fourth ).not.toBe( third );
		expect( fourth.context.declarations.get( '--ck-new-size' ) ).toBe( '1px' );
	} );

	it( 'accepts relative paths', () => {
		const entry = getCachedComponent( path.relative( process.cwd(), dataPath ), path.relative( process.cwd(), themePath ) );

		expect( entry ).toBe( getCachedComponent( dataPath, themePath ) );
	} );

	it( 'gives the context the files of the data file that lists each token of the page', () => {
		const { context } = getCachedComponent( otherDataPath, themePath );

		expect( context.homeFiles.get( '--ck-widget-part-background' ) ).toEqual( WIDGET.files );
		expect( context.homeFiles.get( '--ck-other-size' ) ).toEqual( OTHER.files );
	} );

	it( 'gives the context the `unset` texts of the other data files, so the popover of their token ends with the text', () => {
		const partCssPath = path.join( themePath, 'components', 'widget', 'widget-part.css' );
		const panels = WIDGET.panels.map( panel => ( {
			...panel,
			tokens: panel.tokens.map( token => token.name === '--ck-widget-outline' ? { ...token, unset: 'depends on the part' } : token )
		} ) );

		// A second read with another fallback, which the text describes.
		const rule = '\n.ck-widget__x {\n\toutline: var(--ck-widget-outline, red);\n}\n';

		write( partCssPath, readFileSync( partCssPath, 'utf-8' ) + rule, 10 );
		write( dataPath, `module.exports = ${ JSON.stringify( { ...WIDGET, panels } ) };\n`, 10 );

		const { context } = getCachedComponent( otherDataPath, themePath );

		expect( context.pageUnsetTexts.get( '--ck-widget-outline' ) ).toBe( 'depends on the part' );
		expect( getChain( '--ck-widget-outline', context ).end ).toBe( 'depends on the part' );
		expect( getRow( render( 'all' ), '--ck-widget-outline' ) ).toContain(
			'<span class="ck-token-panel__source">depends on the part</span>'
		);
	} );

	it( 'takes the text of a token from the same data file as its files, also when two data files list the token', () => {
		// The other data file comes first in the directory, so the widget data, which lists the token without a text, wins.
		const data = { ...OTHER, panels: [ { ...OTHER.panels[ 0 ], tokens: [
			...OTHER.panels[ 0 ].tokens, { name: '--ck-widget-outline', unset: 'the text of the other data file' }
		] } ] };

		write( otherDataPath, `module.exports = ${ JSON.stringify( data ) };\n`, 10 );

		const { context } = getCachedComponent( dataPath, themePath );

		expect( context.homeFiles.get( '--ck-widget-outline' ) ).toEqual( WIDGET.files );
		expect( context.pageUnsetTexts.has( '--ck-widget-outline' ) ).toBe( false );
	} );

	it( 'names a data file that cannot be loaded, also when another component loads it for the page tokens', () => {
		write( otherDataPath, 'module.exports = {\n', 10 );

		expect( () => getCachedComponent( dataPath, themePath ) ).toThrow(
			/^The token panel data in component-tokens\/other\.cjs cannot be loaded: /
		);

		write( otherDataPath, 'module.exports = null;\n', 20 );

		expect( () => getCachedComponent( dataPath, themePath ) ).toThrow(
			'The token panel data in component-tokens/other.cjs must export an object.'
		);
	} );

	it( 'renders the panels of a component when the panels of another data file have a wrong shape', () => {
		write( otherDataPath, `module.exports = ${ JSON.stringify( { ...OTHER, panels: {} } ) };\n`, 10 );

		expect( render( 'all' ) ).toContain( '<details class="ck-token-panel">' );
		expect( () => getCachedComponent( otherDataPath, themePath ) ).toThrow(
			'The other token panel data must list its panels in `panels`. The data is in component-tokens/other.cjs.'
		);
	} );

	it( 'shows the edits of the data files, also of a component rendered for the first time after the edit', () => {
		// The other component lists only its size token at first, so its border token is no page token of the widget panels.
		writeOtherData( [ '--ck-other-size' ], 10 );

		expect( getRow( render( 'container' ), '--ck-widget-context-border' ) ).toContain( 'follows <code>--ck-other-border</code>' );

		writeOtherData( [ '--ck-other-size', '--ck-other-border' ], 20 );

		expect( getRow( render( 'container' ), '--ck-widget-context-border' ) ).toMatch(
			/follows <a class="ck-token-panel__link" href="#--ck-other-border"/
		);

		// The widget loaded the data of the other component before its second edit.
		const other = getCachedComponent( otherDataPath, themePath );

		expect( other.component.panels[ 0 ].tokens.map( ( { name } ) => name ) ).toEqual( [ '--ck-other-size', '--ck-other-border' ] );
		expect( other.context.panelTokens ).toEqual( new Set( [ '--ck-other-size', '--ck-other-border' ] ) );
	} );
} );

describe( 'the popover of a link to a token with an `unset` text', () => {
	const FILE = 'components/widget/widget.css';
	const TEXT = 'depends on the part';
	const NEXT_TEXT = 'depends on the state';

	// The tokens of the fixture that the cases read: `--ck-widget-outline` and `--ck-widget-on-border` have an `unset` text
	// and two defaults, and the other two follow them.
	const FIRST = '--ck-widget-outline';
	const NEXT = '--ck-widget-on-border';
	const LINKED_FROM = '--ck-widget-active-border-color';
	const BEFORE = '--ck-widget-part-background';

	// A token of the widget that the CSS file of the other component reads in most cases.
	const OUTSIDE = '--ck-widget-context-border';
	const OTHER_FILE = 'components/other/other.css';

	// An alias of the token with an `unset` text, for the cases that ask for it.
	const ALIAS = '--ck-widget-outline-alias';

	// An alias of the token that the cases link from.
	const LINKED_FROM_ALIAS = '--ck-widget-active-border-color-alias';

	// An alias of a set token.
	const SET_ALIAS = '--ck-widget-border-radius-alias';

	// A token of the theme globals declared `initial`.
	const GLOBAL = '--ck-color-unset';

	// A token of the widget without a row, for a longer chain.
	const WITHOUT_ROW = '--ck-widget-without-row';

	// Two tokens of the theme globals that read each other.
	const CYCLE = [ '--ck-color-cycle-a', '--ck-color-cycle-b' ];

	// Returns the chain of the popover in the row of a token, with only the given declarations reading the five tokens, next
	// to the reads that give the two tokens their defaults. A declaration is a value of `border-color`, or an object.
	function getRowChain( declarations, { name = LINKED_FROM, isOtherRendered = false, replacement = undefined } = {} ) {
		const original = themeWithToken( FILE, LINKED_FROM, token => ( { ...token, deprecated: replacement } ) );
		const theme = {
			...original,
			declarations: new Map( [
				...original.declarations,
				[ ALIAS, `var(${ FIRST })` ], [ LINKED_FROM_ALIAS, `var(${ LINKED_FROM })` ],
				[ SET_ALIAS, 'var(--ck-widget-border-radius)' ], [ GLOBAL, 'initial' ],
				[ WITHOUT_ROW, 'initial' ], [ CYCLE[ 0 ], `var(${ CYCLE[ 1 ] })` ], [ CYCLE[ 1 ], `var(${ CYCLE[ 0 ] })` ]
			] ),
			declaredIn: new Map( [ ...original.declaredIn, [ GLOBAL, 'globals/_tokens.css' ], [ WITHOUT_ROW, FILE ] ] ),
			aliases: new Map( [
				...original.aliases,
				[ ALIAS, FIRST ], [ LINKED_FROM_ALIAS, LINKED_FROM ], [ SET_ALIAS, '--ck-widget-border-radius' ]
			] )
		};
		const component = { ...WIDGET, panels: WIDGET.panels.map( panel => ( {
			...panel,
			tokens: panel.tokens.map( token => ( {
				...token,
				...( token.name === FIRST && { unset: TEXT } ),
				...( token.name === NEXT && { unset: NEXT_TEXT } )
			} ) )
		} ) ) };
		const tokens = [ FIRST, NEXT, LINKED_FROM, BEFORE, OUTSIDE ];
		const usages = [
			...theme.usages.filter( ( { value } ) => !tokens.some( token => value.includes( token ) ) ),
			...[ FIRST, NEXT ].flatMap( token => [ '1px', '2px' ].map( value => (
				{ property: 'width', value: `var(${ token }, ${ value })`, file: FILE, line: 1 }
			) ) ),
			...declarations.map( ( declaration, index ) => ( {
				property: 'border-color', file: FILE, line: index + 2,
				...( typeof declaration === 'string' ? { value: declaration } : declaration )
			} ) )
		];

		if ( isOtherRendered ) {
			// The chain of the token starts at the token itself, whose step gives the reads to the next one.
			const context = collectComponentContext( OTHER, FIXTURE_THEME_PATH, { ...theme, usages }, {
				homeFiles: new Map( tokens.map( token => [ token, WIDGET.files ] ) ),
				pageUnsetTexts: new Map( [ [ FIRST, TEXT ], [ NEXT, NEXT_TEXT ] ] )
			} );
			const { steps, end } = getChain( name, context );

			return { steps: steps.slice( 1 ), end };
		}

		const context = collectComponentContext( component, FIXTURE_THEME_PATH, { ...theme, usages } );
		const { id } = component.panels.find( panel => panel.tokens.some( token => token.name === name ) );
		const row = getRow( createComponentTokenPanel( {
			component, panelId: id, themePath: FIXTURE_THEME_PATH, referenceTokens: REFERENCE_TOKENS, context
		} ), name );
		const { steps, end } = JSON.parse( row.match( /data-chain="([^"]*)"/ )[ 1 ].replaceAll( '&quot;', '"' ) );

		// The popover of the row shows what the chain of the token shows after the token.
		expect( getChain( name, context ) ).toMatchObject( { steps: [ name, ...steps ], end } );

		return { steps, end };
	}

	it.each( [
		[ 'a token', 'var(--ck-widget-border-radius)', [ FIRST, '--ck-widget-border-radius', '--ck-radius-control' ], '4px' ],
		[ 'an alias of a token, which shows as that token', `var(${ SET_ALIAS })`,
			[ FIRST, '--ck-widget-border-radius', '--ck-radius-control' ], '4px' ],
		[ 'a raw value', 'red', [ FIRST ], 'falls back to red' ],
		[ 'a compound value that reads a set token', '1px solid var(--ck-widget-border-radius)', [ FIRST ],
			'falls back to 1px solid var(--ck-widget-border-radius)' ],
		[ '`inherit`', 'inherit', [ FIRST ], 'inherits the border-color' ],
		[ 'a raw value in a helper', 'var(--_ck-widget-helper, red)', [ FIRST ], 'falls back to red' ],
		[ 'another token with a text and a further fallback', `var(${ NEXT }, red)`, [ FIRST, NEXT ], 'falls back to red' ],
		[ 'another token with a text and no further fallback', `var(${ NEXT })`, [ FIRST, NEXT ], NEXT_TEXT ]
	] )( 'follows a further fallback that is %s', ( _, fallback, steps, end ) => {
		expect( getRowChain( [ `var(${ LINKED_FROM }, var(${ FIRST }, ${ fallback }))` ] ) ).toEqual( { steps, end } );
	} );

	it.each( [
		[ 'there is no further fallback', [ `var(${ LINKED_FROM }, var(${ FIRST }))` ] ],
		[ 'the further fallback is empty', [ `var(${ LINKED_FROM }, var(${ FIRST },))` ] ],
		[ 'the further fallback is a helper without a fallback', [ `var(${ LINKED_FROM }, var(${ FIRST }, var(--_ck-widget-helper)))` ] ],
		[ 'the further fallback is a compound value that reads a token that is not set', [
			`var(${ LINKED_FROM }, var(${ FIRST }, 1px solid var(${ BEFORE })))`
		] ],
		[ 'the further fallback is a compound value that reads a set token whose value reads a token that is not set', [
			`var(${ LINKED_FROM }, var(${ FIRST }, 1px solid var(${ ALIAS })))`
		] ],
		[ 'only another read of the token in the declaration has a fallback', [
			`var(${ LINKED_FROM }, var(${ FIRST })), inset 0 0 0 1px var(${ FIRST }, red)`
		] ],
		[ 'one declaration reads it with different further fallbacks', [
			`var(${ LINKED_FROM }, var(${ FIRST }, red)), 0 0 0 1px var(${ LINKED_FROM }, var(${ FIRST }, blue))`
		] ],
		[ 'one of two reads in a declaration has no further fallback', [
			`var(${ LINKED_FROM }, var(${ FIRST }, red)), 0 0 0 1px var(${ LINKED_FROM }, var(${ FIRST }))`
		] ],
		[ 'two declarations have different further fallbacks', [
			`var(${ LINKED_FROM }, var(${ FIRST }, red))`, `var(${ LINKED_FROM }, var(${ FIRST }, blue))`
		] ],
		[ 'only one of two declarations has a further fallback', [
			`var(${ LINKED_FROM }, var(${ FIRST }, red))`, `var(${ LINKED_FROM }, var(${ FIRST }))`
		] ],
		[ 'the further fallback reads the token again', [ `var(${ LINKED_FROM }, var(${ FIRST }, var(${ FIRST }, red)))` ] ],
		[ 'the further fallback reads an alias of the token', [ `var(${ LINKED_FROM }, var(${ FIRST }, var(${ ALIAS }, red)))` ] ],
		[ 'the read goes through an alias of the token', [ `var(${ LINKED_FROM }, var(${ ALIAS }, red))` ] ]
	] )( 'ends with the text when %s', ( _, declarations ) => {
		expect( getRowChain( declarations ) ).toEqual( { steps: [ FIRST ], end: TEXT } );
	} );

	it.each( [
		[ 'two declarations with the same further fallback', [
			`var(${ LINKED_FROM }, var(${ FIRST }, red))`, `var(${ LINKED_FROM }, var(${ FIRST }, red))`
		] ],
		[ 'a helper that takes the value of the token of the row', [
			{ property: '--_ck-widget-helper', value: `var(${ LINKED_FROM })` }, `var(--_ck-widget-helper, var(${ FIRST }, red))`
		] ],
		[ 'a helper in the fallback before the token', [ `var(${ LINKED_FROM }, var(--_ck-widget-helper, var(${ FIRST }, red)))` ] ]
	] )( 'follows the further fallback through %s', ( _, declarations ) => {
		expect( getRowChain( declarations ) ).toEqual( { steps: [ FIRST ], end: 'falls back to red' } );
	} );

	it( 'follows the further fallback when a later step of the chain reaches the token', () => {
		expect( getRowChain( [
			`var(${ BEFORE }, var(${ LINKED_FROM }))`, `var(${ LINKED_FROM }, var(${ FIRST }, red))`
		], { name: BEFORE } ) ).toEqual( { steps: [ LINKED_FROM, FIRST ], end: 'falls back to red' } );
	} );

	it( 'ends with the text of the last token when the further fallback comes back to an earlier step', () => {
		expect( getRowChain( [ `var(${ LINKED_FROM }, var(${ FIRST }, var(${ NEXT }, var(${ FIRST }, red))))` ] ) )
			.toEqual( { steps: [ FIRST, NEXT ], end: NEXT_TEXT } );
	} );

	it( 'ends with the text when the token after the further fallback leads back to it', () => {
		expect( getRowChain( [
			`var(${ LINKED_FROM }, var(${ FIRST }, var(${ BEFORE })))`, `var(${ BEFORE }, var(${ FIRST }))`
		] ) ).toEqual( { steps: [ FIRST ], end: TEXT } );
	} );

	it( 'ends with the text when the further fallback is a token of the theme globals that is not set', () => {
		expect( getRowChain( [ `var(${ LINKED_FROM }, var(${ FIRST }, var(${ GLOBAL })))` ] ) ).toEqual( { steps: [ FIRST ], end: TEXT } );
	} );

	it( 'follows the further fallback of a read in a file of another component', () => {
		expect( getRowChain( [ { value: `var(${ OUTSIDE }, var(${ FIRST }, red))`, file: OTHER_FILE } ], { name: OUTSIDE } ) )
			.toEqual( { steps: [ FIRST ], end: 'falls back to red' } );
	} );

	it.each( [
		[ 'follows the further fallback of the read behind the link when the token between them is read in the same way', 'red', 'red',
			'falls back to red' ],
		[ 'ends with the text when only the read of the token between them has a further fallback', 'red', null, TEXT ],
		[ 'follows the read behind the link when the component of the token between them has no further fallback', null, 'red',
			'falls back to red' ],
		[ 'follows the read behind the link when the component of the token between them has another further fallback', 'blue', 'red',
			'falls back to red' ]
	] )( '%s', ( _, ownFallback, linkFallback, end ) => {
		const read = fallback => fallback ? `var(${ FIRST }, ${ fallback })` : `var(${ FIRST })`;

		expect( getRowChain( [
			`var(${ LINKED_FROM }, ${ read( ownFallback ) })`,
			{ value: `var(${ OUTSIDE }, var(${ LINKED_FROM }, ${ read( linkFallback ) }))`, file: OTHER_FILE }
		], { name: OUTSIDE } ) ).toEqual( { steps: [ LINKED_FROM, FIRST ], end } );
	} );

	it.each( [
		[ 'gives no default to the token after the text', `var(${ BEFORE })`, FILE ],
		[ 'gives another default to the token after the text than its own component', `var(${ BEFORE }, blue)`, OTHER_FILE ]
	] )( 'ends with the text when the read behind the link %s', ( _, further, file ) => {
		expect( getRowChain( [
			{ value: `var(${ OUTSIDE }, var(${ FIRST }, ${ further }))`, file },
			`var(${ BEFORE }, red)`
		], { name: OUTSIDE } ) ).toEqual( { steps: [ FIRST ], end: TEXT } );
	} );

	it( 'ends with the text when a deprecated token follows it', () => {
		expect( getRowChain( [ `var(${ BEFORE }, var(${ FIRST }, var(${ LINKED_FROM }, red)))` ], { name: BEFORE, replacement: NEXT } ) )
			.toEqual( { steps: [ FIRST ], end: TEXT } );
	} );

	it( 'ends with the text when only one of the reads behind the link gives the token between them a further fallback', () => {
		expect( getRowChain( [
			`var(${ BEFORE }, var(${ LINKED_FROM }, var(${ FIRST }, red)))`, `var(${ BEFORE }, var(${ LINKED_FROM }))`
		], { name: BEFORE } ) ).toEqual( { steps: [ LINKED_FROM, FIRST ], end: TEXT } );
	} );

	it( 'ends with the text when the read behind the link gives the token between them another default', () => {
		expect( getRowChain( [
			`var(${ LINKED_FROM }, var(${ FIRST }, red))`,
			{ value: `var(${ OUTSIDE }, var(${ LINKED_FROM }, blue))`, file: OTHER_FILE }
		], { name: OUTSIDE } ) ).toEqual( { steps: [ LINKED_FROM, FIRST ], end: TEXT } );
	} );

	it.each( [
		[ 'an empty fallback', `var(${ LINKED_FROM },)` ],
		[ 'a fallback that gives nothing', `var(${ LINKED_FROM }, var(--_ck-widget-helper))` ],
		[ 'another default through its alias', `var(${ LINKED_FROM_ALIAS }, blue)` ]
	] )( 'ends with the text when the read behind the link gives the token between them %s', ( _, fallback ) => {
		expect( getRowChain( [
			`var(${ LINKED_FROM }, var(${ FIRST }, red))`,
			{ value: `var(${ OUTSIDE }, ${ fallback })`, file: OTHER_FILE }
		], { name: OUTSIDE } ) ).toEqual( { steps: [ LINKED_FROM, FIRST ], end: TEXT } );
	} );

	it.each( [
		[ 'an alias of the token between them', `var(${ LINKED_FROM_ALIAS })` ],
		[ 'the token between them in the fallback of a helper', `var(--_ck-widget-helper, var(${ LINKED_FROM }))` ]
	] )( 'follows the further fallback when the read behind the link reads %s and gives it no fallback', ( _, fallback ) => {
		expect( getRowChain( [
			`var(${ LINKED_FROM }, var(${ FIRST }, red))`,
			{ value: `var(${ OUTSIDE }, ${ fallback })`, file: OTHER_FILE }
		], { name: OUTSIDE } ) ).toEqual( { steps: [ LINKED_FROM, FIRST ], end: 'falls back to red' } );
	} );

	it( 'ends with the text when another token comes after the one that the read behind the link gives another default', () => {
		expect( getRowChain( [
			`var(${ BEFORE }, var(${ LINKED_FROM }, var(${ FIRST }, red)))`,
			{ value: `var(${ OUTSIDE }, var(${ BEFORE }, blue))`, file: OTHER_FILE }
		], { name: OUTSIDE } ) ).toEqual( { steps: [ BEFORE, LINKED_FROM, FIRST ], end: TEXT } );
	} );

	it( 'ends with the text when two tokens come after the one that the read behind the link gives another default', () => {
		expect( getRowChain( [
			`var(${ BEFORE }, var(${ LINKED_FROM }, var(${ WITHOUT_ROW }, var(${ FIRST }, red))))`,
			{ value: `var(${ OUTSIDE }, var(${ BEFORE }, blue))`, file: OTHER_FILE }
		], { name: OUTSIDE } ) ).toEqual( { steps: [ BEFORE, LINKED_FROM, WITHOUT_ROW, FIRST ], end: TEXT } );
	} );

	it( 'ends with the text when a deprecated token and the token to use instead come before it', () => {
		expect( getRowChain( [
			`var(${ BEFORE }, var(${ FIRST }, red))`,
			{ value: `var(${ OUTSIDE }, var(${ LINKED_FROM }, blue))`, file: OTHER_FILE }
		], { name: OUTSIDE, replacement: BEFORE } ) ).toEqual( { steps: [ LINKED_FROM, BEFORE, FIRST ], end: TEXT } );
	} );

	it( 'ends with the text when the chain reaches the token through the token to use instead of a deprecated one', () => {
		expect( getRowChain( [ `var(${ BEFORE }, var(${ LINKED_FROM }, var(${ FIRST }, red)))` ], { name: BEFORE, replacement: FIRST } ) )
			.toEqual( { steps: [ LINKED_FROM, FIRST ], end: TEXT } );
	} );

	it( 'follows the further fallback while another component is rendered', () => {
		expect( getRowChain( [ `var(${ LINKED_FROM }, var(${ FIRST }, red))` ], { isOtherRendered: true } ) )
			.toEqual( { steps: [ FIRST ], end: 'falls back to red' } );
	} );

	it( 'throws an error with the token, the place and the cause for a compound further fallback that reads a cycle', () => {
		const fallback = `1px solid var(${ CYCLE[ 0 ] })`;

		expect( () => getRowChain( [ `var(${ LINKED_FROM }, var(${ FIRST }, ${ fallback }))` ] ) ).toThrow( expect.objectContaining( {
			message: expect.stringContaining(
				`${ FIRST } is read in ${ FILE }:2 with the fallback \`${ fallback }\`: its \`var()\` chain is deeper than 20 steps`
			),
			cause: expect.any( Error )
		} ) );
	} );

	it( 'throws for a further fallback that reads an undeclared token without a fallback', () => {
		// The token's own reads are in the file of the widget, so only the read behind the link has this fallback.
		expect( () => getRowChain( [
			{ value: `var(${ OUTSIDE }, var(${ FIRST }, var(--ck-widget-missing)))`, file: OTHER_FILE }
		], { name: OUTSIDE } ) ).toThrow(
			`${ FIRST } is read in ${ OTHER_FILE }:2 with the fallback \`var(--ck-widget-missing)\`, which reads --ck-widget-missing, a ` +
			'token that the theme does not declare, without a fallback'
		);
	} );

	it( 'ends with the text for the token to use instead of a deprecated token, because no read leads to it', () => {
		const theme = themeWithToken( FILE, LINKED_FROM, token => ( { ...token, deprecated: FIRST } ) );
		const declarations = [
			{ property: 'outline', value: `var(${ FIRST }, red)`, file: FILE, line: 1 },
			{ property: 'outline', value: `var(${ LINKED_FROM }, var(${ FIRST }, blue))`, file: FILE, line: 2 }
		];
		const component = withTokenEntry( FIRST, token => ( { ...token, unset: TEXT } ) );
		const row = getRow(
			renderWidgetPanel( 'all', component, PAGE_TOKENS, { ...theme, usages: [ ...theme.usages, ...declarations ] } ), LINKED_FROM
		);

		expect( row ).toContain( 'Use instead: ' );
		expect( row ).toContain( `&quot;steps&quot;:[&quot;${ FIRST }&quot;],&quot;end&quot;:&quot;${ TEXT }&quot;` );
	} );

	it( 'ends with the resolved color for a token read with three defaults, when the read behind the link leads to a set token', () => {
		const focus = '--ck-widget-focus-border-color';
		const declarations = [
			{ property: 'border-color', value: `var(${ FIRST }, var(${ focus }))`, file: FILE, line: 1 },
			{ property: 'border-color', value: `var(${ FIRST }, red)`, file: FILE, line: 2 },
			{ property: 'border-color', value: `var(${ BEFORE }, var(${ FIRST }, var(${ focus })))`, file: FILE, line: 3 }
		];
		const theme = collectThemeContext( FIXTURE_THEME_PATH );
		const usages = [ ...theme.usages.filter( ( { value } ) => !value.includes( BEFORE ) ), ...declarations ];
		const component = withTokenEntry( FIRST, token => ( { ...token, unset: TEXT } ) );
		const row = getRow( renderWidgetPanel( 'part', component, PAGE_TOKENS, { ...theme, usages } ), BEFORE );
		const chain = JSON.parse( row.match( /data-chain="([^"]*)"/ )[ 1 ].replaceAll( '&quot;', '"' ) );
		const color = theme.declarations.get( '--ck-color-base-action' );

		expect( row ).toContain( `follows <a class="ck-token-panel__link" href="#${ FIRST }"` );
		expect( chain.steps ).toEqual( [ FIRST, focus, '--ck-color-focus-border', '--ck-color-base-action' ] );
		expect( chain ).toMatchObject( { end: color, color } );
	} );
} );

describe( 'the error for a token with several defaults', () => {
	const HINT = ' Replace … with the text. The panel shows it after "Not set,", so write it as the rest of that phrase.';
	const RED_OUTLINE = '.ck-x { outline: var(--ck-widget-outline, red); }';

	let directory, themePath;

	beforeEach( () => {
		directory = mkdtempSync( path.join( tmpdir(), 'component-token-panel-error-' ) );
		themePath = path.join( directory, 'theme' );

		cpSync( FIXTURE_THEME_PATH, themePath, { recursive: true } );
		cpSync( FIXTURE_DATA_PATH, path.join( directory, 'component-tokens' ), { recursive: true } );
	} );

	afterEach( () => {
		rmSync( directory, { recursive: true, force: true } );
	} );

	function getDataPath( id ) {
		return path.join( directory, 'component-tokens', `${ id }.cjs` );
	}

	function writeData( id, data ) {
		writeFileSync( getDataPath( id ), `module.exports = ${ JSON.stringify( data ) };\n` );
	}

	// Adds tokens, as `:root` declarations, and rules to the CSS file of the widget that declares the outline token.
	function addCss( rules, declarations = '' ) {
		const cssPath = path.join( themePath, 'components', 'widget', 'widget.css' );

		writeFileSync( cssPath, `${ readFileSync( cssPath, 'utf-8' ) }\n:root {\n${ declarations }\n}\n${ rules }\n` );
	}

	// Returns the widget data with the entry of a token changed, or left out for `null`, and entries added to the last panel.
	function changeWidget( name, change, added = [] ) {
		const panels = WIDGET.panels.map( panel => ( {
			...panel,
			tokens: panel.tokens.map( token => token.name === name ? change && { ...token, ...change } : token ).filter( Boolean )
		} ) );

		panels.at( -1 ).tokens.push( ...added );

		return { ...WIDGET, panels };
	}

	function getContext( id ) {
		return getCachedComponent( getDataPath( id ), themePath ).context;
	}

	function renderWidget( panelId = 'all' ) {
		const { component, context, pageTokens } = getCachedComponent( getDataPath( 'widget' ), themePath );

		return createComponentTokenPanel( { component, panelId, themePath, referenceTokens: REFERENCE_TOKENS, context, pageTokens } );
	}

	function getError( callback ) {
		try {
			callback();
		} catch ( error ) {
			return error;
		}

		throw new Error( 'Expected an error.' );
	}

	// Returns what the error says after the list of the reads and the advice to give them one fallback.
	function getLastLine( callback ) {
		return getError( callback ).message.split( '\n' ).at( -1 );
	}

	it( 'names the data file and the entry to change when it is thrown for a row, and appears once', () => {
		addCss( RED_OUTLINE );

		const error = getError( () => renderWidget() );
		const lines = error.message.split( '\n' );

		expect( lines ).toHaveLength( 5 );
		expect( lines[ 0 ] ).toContain( '--ck-widget-outline is declared `initial` and read with 2 different defaults' );
		expect( lines[ 4 ] ).toBe(
			'To describe it, change its entry in component-tokens/widget.cjs to `{ name: \'--ck-widget-outline\', unset: \'…\' }`.' + HINT
		);
		expect( error.tokenWithSeveralDefaults ).toBe( '--ck-widget-outline' );
		// The test runner prints the message of a cause too.
		expect( error.cause ).toBeUndefined();
	} );

	it( 'keeps the other keys of the entry, with one state or a list of states', () => {
		addCss( RED_OUTLINE );

		for ( const [ state, text ] of [ [ 'on+hover', '\'on+hover\'' ], [ [ 'focus', 'active' ], '[ \'focus\', \'active\' ]' ] ] ) {
			const component = changeWidget( '--ck-widget-outline', { state } );
			const context = collectComponentContext( component, themePath );

			expect( getLastLine( () => createComponentTokenPanel( {
				component, panelId: 'all', themePath, referenceTokens: REFERENCE_TOKENS, context
			} ) ) ).toBe(
				`To describe it, change its entry to \`{ name: '--ck-widget-outline', state: ${ text }, unset: '…' }\`.${ HINT }`
			);
		}
	} );

	it( 'names the data file of the token, not of the rendered component, when it is thrown for a popover', () => {
		addCss( RED_OUTLINE );

		expect( getLastLine( () => getChain( '--ck-widget-outline', getContext( 'other' ) ) ) ).toBe(
			'To describe it, change its entry in component-tokens/widget.cjs to `{ name: \'--ck-widget-outline\', unset: \'…\' }`.' + HINT
		);
	} );

	it( 'describes the token with several defaults when the popover reaches it further down the chain', () => {
		addCss( '.ck-x { color: var(--ck-widget-text-color, red); }' );

		const message = getError( () => getChain( '--ck-widget-hover-text-color', getContext( 'other' ) ) ).message;

		expect( message ).toMatch( /^--ck-widget-text-color is declared `initial` and read with 2 different defaults/ );
		expect( message ).toContain( 'to `{ name: \'--ck-widget-text-color\', unset: \'…\' }`.' );
	} );

	it( 'names the data file of the CSS file when no panel lists the token', () => {
		addCss( RED_OUTLINE );
		writeData( 'widget', changeWidget( '--ck-widget-outline', null ) );

		expect( getLastLine( () => getChain( '--ck-widget-outline', getContext( 'other' ) ) ) ).toBe(
			'No panel lists the token yet. To describe it, add `{ name: \'--ck-widget-outline\', unset: \'…\' }` to a panel in ' +
			'component-tokens/widget.cjs, which lists components/widget/widget.css.' + HINT
		);
	} );

	it( 'says so when no data file lists the CSS file of the token', () => {
		addCss( RED_OUTLINE );
		rmSync( getDataPath( 'widget' ) );

		expect( getLastLine( () => getChain( '--ck-widget-outline', getContext( 'other' ) ) ) ).toBe(
			'No panel lists the token yet, and no data file lists components/widget/widget.css. To describe it, add this file to ' +
			'the `files` of a data file, and `{ name: \'--ck-widget-outline\', unset: \'…\' }` to one of its panels.' + HINT
		);
	} );

	it( 'says nothing about data files when the context is collected without them', () => {
		addCss( RED_OUTLINE );

		const entry = '`{ name: \'--ck-widget-outline\', unset: \'…\' }`.' + HINT;

		expect( getLastLine( () => getChain( '--ck-widget-outline', collectComponentContext( WIDGET, themePath ) ) ) )
			.toBe( `To describe it, change its entry to ${ entry }` );
		expect( getLastLine( () => getChain( '--ck-widget-outline', collectComponentContext( OTHER, themePath ) ) ) )
			.toBe( `Its entry would be ${ entry }` );
	} );

	it( 'names for a row its own data file, and for a popover the data file whose files and text it uses, when two list the token', () => {
		addCss( RED_OUTLINE );
		// This data file comes last in the directory, so the popovers of the other components use it.
		writeData( 'zebra', {
			id: 'zebra',
			files: WIDGET.files,
			panels: [ { id: 'all', label: 'Zebra', tokens: [ { name: '--ck-widget-outline', state: 'on' } ] } ]
		} );

		expect( getLastLine( () => renderWidget() ) ).toContain(
			'To describe it, change its entry in component-tokens/widget.cjs to `{ name: \'--ck-widget-outline\', unset: \'…\' }`.'
		);
		expect( getLastLine( () => getChain( '--ck-widget-outline', getContext( 'other' ) ) ) ).toContain(
			'To describe it, change its entry in component-tokens/zebra.cjs to ' +
			'`{ name: \'--ck-widget-outline\', state: \'on\', unset: \'…\' }`.'
		);
	} );

	it( 'replaces a blank text and escapes quotes in an entry of another data file, which is not validated', () => {
		addCss( RED_OUTLINE );
		writeData( 'widget', changeWidget( '--ck-widget-outline', { unset: ' ', state: 'it\'s \\' } ) );

		expect( getLastLine( () => getChain( '--ck-widget-outline', getContext( 'other' ) ) ) ).toContain(
			'to `{ name: \'--ck-widget-outline\', unset: \'…\', state: "it\'s \\\\" }`.'
		);
	} );

	it( 'names the one row whose popover ends with the same text', () => {
		addCss( `${ RED_OUTLINE } .ck-a { outline: var(--ck-widget-a, var(--ck-widget-outline)); }`,
			'/** Follows the outline. */\n--ck-widget-a: initial;' );
		writeData( 'widget', changeWidget( null, null, [ { name: '--ck-widget-a' } ] ) );

		expect( getLastLine( () => renderWidget() ) ).toBe(
			'To describe it, change its entry in component-tokens/widget.cjs to `{ name: \'--ck-widget-outline\', unset: \'…\' }`.' + HINT +
			' The popover in the row of --ck-widget-a ends with the same text, so it must be true there too.'
		);
	} );

	it( 'does not name a row whose popover follows a further fallback', () => {
		// The hovered text color reads the text color with the further fallback `inherit`.
		addCss( '.ck-x { color: var(--ck-widget-text-color, red); }' );

		expect( getLastLine( () => renderWidget() ) ).toBe(
			'To describe it, change its entry in ' +
			'component-tokens/widget.cjs to `{ name: \'--ck-widget-text-color\', unset: \'…\' }`.' + HINT
		);
	} );

	it( 'does not name a set token that is read with the token as its fallback', () => {
		addCss( `${ RED_OUTLINE } .ck-a { outline: var(--ck-widget-a, var(--ck-widget-outline)); }`,
			'/** Set, so its row links no token. */\n--ck-widget-a: 1px;' );
		writeData( 'widget', changeWidget( null, null, [ { name: '--ck-widget-a' } ] ) );

		expect( getLastLine( () => renderWidget() ) ).toBe(
			'To describe it, change its entry in component-tokens/widget.cjs to `{ name: \'--ck-widget-outline\', unset: \'…\' }`.' + HINT
		);
	} );

	it( 'does not name a token of the theme globals, which has no row in a panel', () => {
		const globalsPath = path.join( themePath, 'globals', '_tokens.css' );

		addCss( RED_OUTLINE );
		writeFileSync( globalsPath, `${ readFileSync( globalsPath, 'utf-8' ) }
			:root {
				/**
				 * Deprecated.
				 * @deprecated --ck-widget-outline
				 */
				--ck-global-outline: initial;
			}` );

		expect( getLastLine( () => renderWidget() ) ).toBe(
			'To describe it, change its entry in component-tokens/widget.cjs to `{ name: \'--ck-widget-outline\', unset: \'…\' }`.' + HINT
		);
	} );

	it( 'names every such row, also of deprecated tokens, and these are the rows whose popovers end with the text once it is added', () => {
		const added = [ '--ck-widget-a', '--ck-widget-b', '--ck-widget-old-set', '--ck-widget-old-unset', '--ck-widget-broken' ];

		addCss(
			`${ RED_OUTLINE }
			.ck-a { outline: var(--ck-widget-a, var(--ck-widget-outline)); }
			.ck-b { outline: var(--ck-widget-b, var(--ck-widget-a)); }
			.ck-old { outline: var(--ck-widget-old-unset, none); }
			.ck-broken { outline: var(--ck-widget-broken, var(--ck-widget-outline)); }
			.ck-broken-too { outline: var(--ck-widget-broken, blue); }`,
			`/** Follows the outline. */
			--ck-widget-a: initial;
			/** Follows it through another token. */
			--ck-widget-b: initial;
			/**
			 * Deprecated and set.
			 * @deprecated --ck-widget-outline
			 */
			--ck-widget-old-set: 1px;
			/**
			 * Deprecated and not set.
			 * @deprecated --ck-widget-outline
			 */
			--ck-widget-old-unset: initial;
			/** Has several defaults of its own, so its chain throws. */
			--ck-widget-broken: initial;`
		);
		writeData( 'widget', changeWidget( null, null, added.map( name => ( { name } ) ) ) );

		const expected = [ '--ck-widget-a', '--ck-widget-b', '--ck-widget-old-set', '--ck-widget-old-unset' ];

		expect( getLastLine( () => renderWidget() ) ).toContain(
			'The popovers in the rows of --ck-widget-a, --ck-widget-b, --ck-widget-old-set, and --ck-widget-old-unset end with the ' +
			'same text, so it must be true there too.'
		);

		// The same data with both missing texts.
		const component = changeWidget( '--ck-widget-outline', { unset: 'depends on the part' }, added.map( name => ( {
			name, ...( name === '--ck-widget-broken' && { unset: 'depends on the state' } )
		} ) ) );
		const context = collectComponentContext( component, themePath );
		const html = component.panels.map( ( { id: panelId } ) => createComponentTokenPanel( {
			component, panelId, themePath, referenceTokens: REFERENCE_TOKENS, context
		} ) ).join( '' );
		const names = component.panels.flatMap( panel => panel.tokens.map( token => token.name ) );

		expect( names.filter( name => getRow( html, name ).includes( '&quot;end&quot;:&quot;depends on the part&quot;' ) ).sort() )
			.toEqual( expected );
	} );

	it( 'names a row of another component', () => {
		const otherCssPath = path.join( themePath, 'components', 'other', 'other.css' );

		addCss( RED_OUTLINE );
		writeFileSync( otherCssPath, `${ readFileSync( otherCssPath, 'utf-8' ) }
			:root {
				/** Follows the outline of the widget. */
				--ck-other-outline: initial;
			}
			.ck-other-x { outline: var(--ck-other-outline, var(--ck-widget-outline)); }` );
		writeData( 'other', { ...OTHER, panels: [ {
			...OTHER.panels[ 0 ], tokens: [ ...OTHER.panels[ 0 ].tokens, { name: '--ck-other-outline' } ]
		} ] } );

		expect( getLastLine( () => renderWidget() ) ).toContain(
			'The popover in the row of --ck-other-outline ends with the same text, so it must be true there too.'
		);
	} );

	it( 'lists a declaration once when it reads the token twice with the same default and different further fallbacks', () => {
		addCss(
			`${ RED_OUTLINE }
			.ck-a { outline: var(--ck-widget-a, var(--ck-widget-outline)) var(--ck-widget-a, var(--ck-widget-outline, red)); }
			.ck-b { outline: var(--ck-widget-a, blue); }`,
			'/** Read twice in one declaration. */\n--ck-widget-a: initial;'
		);

		const { message } = getError( () => getChain( '--ck-widget-a', getContext( 'other' ) ) );

		expect( message ).toMatch( /^\* follows --ck-widget-outline, at components\/widget\/widget\.css:\d+ \(outline\)\.$/m );
	} );

	it( 'leaves other errors as they are', () => {
		addCss(
			'.ck-u { outline: var(--ck-widget-u, var(--ck-widget-undeclared)); }',
			'/** Reads an undeclared token. */\n--ck-widget-u: initial;'
		);

		const { message } = getError( () => getChain( '--ck-widget-u', getContext( 'other' ) ) );

		expect( message ).toContain( '--ck-widget-undeclared' );
		expect( message ).not.toContain( 'unset' );
	} );
} );

describe( 'findComponentFileHomes()', () => {
	it( 'returns the shared files, the token files without a home, the shared tokens, and the data files without panels', () => {
		const homes = path.join( FIXTURES_PATH, 'component-homes' );

		expect( findComponentFileHomes( path.join( homes, 'component-tokens' ), path.join( homes, 'theme' ) ) ).toEqual( {
			sharedFiles: [
				{
					file: 'components/shared-file/shared-file.css',
					dataFiles: [ 'lists-shared-file-and-token.cjs', 'lists-shared-file.cjs' ]
				}
			],
			filesWithoutHome: [ 'components/without-home.css' ],
			// The tokens of a shared file are shared too, because their rows would share an id on the page.
			sharedTokens: [
				{ token: '--ck-shared', dataFiles: [ 'declares-shared-token.cjs', 'lists-shared-file-and-token.cjs' ] },
				{ token: '--ck-a', dataFiles: [ 'lists-shared-file-and-token.cjs', 'lists-shared-file.cjs' ] }
			],
			dataFilesWithoutPanels: [ 'without-panels.cjs' ]
		} );
	} );

	it( 'accepts relative paths', () => {
		const relative = path.relative( process.cwd(), FIXTURES_PATH );

		expect( findComponentFileHomes( path.join( relative, 'component-tokens' ), path.join( relative, 'component-theme' ) ) )
			.toEqual( findComponentFileHomes( FIXTURE_DATA_PATH, FIXTURE_THEME_PATH ) );
	} );

	it( 'gives no tokens to a listed path that is not a CSS file of the theme, and throws for data without a list of files', () => {
		const directory = mkdtempSync( path.join( tmpdir(), 'component-token-homes-' ) );
		const write = ( name, files ) => writeFileSync( path.join( directory, name ),
			`module.exports = ${ JSON.stringify( { ...OTHER, files } ) };\n` );

		try {
			cpSync( FIXTURE_DATA_PATH, directory, { recursive: true } );
			write( 'other.cjs', [ 'components/other/other.css', 'components/other', 'components/missing.css' ] );

			expect( findComponentFileHomes( directory, FIXTURE_THEME_PATH ).sharedTokens ).toEqual( [] );

			// A new file, because a rewritten one could keep its modification time and stay in the cache of `require()`.
			write( 'broken.cjs', 'components/other/other.css' );

			expect( () => findComponentFileHomes( directory, FIXTURE_THEME_PATH ) ).toThrow(
				`The token panel data in ${ path.basename( directory ) }/broken.cjs must list its CSS files in \`files\`.`
			);
		} finally {
			rmSync( directory, { recursive: true, force: true } );
		}
	} );

	it( 'finds no problem in the fixture of the panels', () => {
		expect( findComponentFileHomes( FIXTURE_DATA_PATH, FIXTURE_THEME_PATH ) ).toEqual( {
			sharedFiles: [],
			filesWithoutHome: [],
			sharedTokens: [],
			dataFilesWithoutPanels: []
		} );
	} );
} );

describe( 'the component token panels', () => {
	const components = loadComponentData();
	const guide = readFileSync( GUIDE_PATH, 'utf-8' );
	const expressions = [ ...guide.matchAll( /\{@exec ([^}]+)\}/g ) ].map( match => match[ 1 ].trim() );
	const modulePaths = components.flatMap( component => component.panels.map( panel => getPanelModulePath( component.id, panel.id ) ) );

	it( 'have one data file per component, named after its id', () => {
		expect( components.map( ( { id } ) => `${ id }.cjs` ) ).toEqual( globSync( '*.cjs', { cwd: DATA_PATH } ).sort() );
	} );

	it( 'render every panel of every data file', () => {
		for ( const component of components ) {
			for ( const panel of component.panels ) {
				expect( renderComponentTokenPanel( component.id, panel.id ), `${ component.id }-${ panel.id }` )
					.toContain( '<details class="ck-token-panel">' );
			}
		}
	} );

	it( 'have a module for every panel and no module without a panel', () => {
		const modules = globSync( '*.cjs', { cwd: path.join( SCRIPTS_PATH, 'panels' ) } )
			.filter( file => file !== 'assets.cjs' )
			.map( file => `${ PANEL_MODULE_PREFIX }${ file }` );

		// Two pairs of a component and a panel could give one module name, such as `a-b` and `b` against `a` and `b-b`.
		expect( new Set( modulePaths ).size ).toBe( modulePaths.length );
		expect( modules.sort() ).toEqual( [ ...modulePaths ].sort() );

		for ( const component of components ) {
			for ( const panel of component.panels ) {
				const render = require( path.join( SCRIPTS_PATH, 'panels', `${ component.id }-${ panel.id }.cjs` ) );

				expect( render() ).toBe( renderComponentTokenPanel( component.id, panel.id ) );
			}
		}
	} );

	it( 'are inserted in the UI components guide after the assets, which are inserted once', () => {
		expect( expressions[ 0 ] ).toBe( ASSETS_EXPRESSION );
		expect( expressions.filter( expression => expression === ASSETS_EXPRESSION ) ).toHaveLength( 1 );
	} );

	it( 'are each inserted once in the UI components guide, and every other `{@exec}` expression is a panel module', () => {
		const panels = expressions.slice( 1 );

		for ( const expression of panels ) {
			expect( modulePaths, `${ expression } is not the module of a panel` ).toContain( expression );
		}

		for ( const modulePath of modulePaths ) {
			expect( panels.filter( expression => expression === modulePath ), modulePath ).toHaveLength( 1 );
		}
	} );

	it( 'are inserted in the UI components guide in the order of their data file', () => {
		const panels = expressions.slice( 1 );

		for ( const component of components ) {
			const positions = component.panels.map( panel => panels.indexOf( getPanelModulePath( component.id, panel.id ) ) );

			expect( positions, component.id ).toEqual( [ ...positions ].sort( ( a, b ) => a - b ) );
		}
	} );

	it( 'give every token file of the theme one home', () => {
		const { sharedFiles, filesWithoutHome, sharedTokens, dataFilesWithoutPanels } = findComponentFileHomes( DATA_PATH, UI_THEME_PATH );

		expect( sharedFiles, 'A CSS file is listed by more than one data file in component-tokens/. Every file has one home ' +
			'section, and its tokens are shown only there: remove the file from the other data files.' ).toEqual( [] );
		expect( sharedTokens, 'A token is declared in the files of more than one data file in component-tokens/, so its rows ' +
			'would share an id on the page. Declare it in one file, or list both files in one data file.' ).toEqual( [] );
		expect( dataFilesWithoutPanels, 'A data file in component-tokens/ has no panels. Add a panel entry, its module in ' +
			'panels/, and its {@exec} line in ui-components.md, or remove the data file.' ).toEqual( [] );
		expect( filesWithoutHome, 'A CSS file with :root tokens has no home. Give it a home: add it to the files of a data file ' +
			'in component-tokens/ (or add a data file with a section of its own in the guide, or a panel in other-components.cjs ' +
			'for a component without one), list its tokens in a panel, and add the panel modules and their {@exec} lines in ' +
			'ui-components.md.' ).toEqual( [] );
	} );
} );

describe( 'renderComponentTokenPanel()', () => {
	it( 'throws for a component without a data file, and for an id that is not a file name', () => {
		expect( () => renderComponentTokenPanel( 'missing', 'all' ) ).toThrow(
			'There is no token panel data for the "missing" component in component-tokens/missing.cjs.'
		);
		expect( () => renderComponentTokenPanel( '../panels/assets', 'all' ) ).toThrow(
			'There is no token panel data for the "../panels/assets" component'
		);
	} );
} );

describe( 'renderComponentTokenPanelAssets()', () => {
	it( 'returns the styles and the script of the panels on one line', () => {
		const html = renderComponentTokenPanelAssets();

		expect( html ).toMatch( /^<style>.*\.ck-token-panel\{.*<\/style><script>.*<\/script>$/s );
		expect( html ).not.toMatch( /\n/ );
	} );
} );
