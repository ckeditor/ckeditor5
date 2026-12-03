/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const require = createRequire( import.meta.url );
const {
	renderComponentTokenPanel,
	renderComponentTokenPanelAssets,
	createComponentTokenPanel,
	collectComponentContext,
	getPointOfUse,
	getChain
} = require( '../../../scripts/docs/theme-tokens/build-component-token-panel.cjs' );
const buttonTokens = require( '../../../scripts/docs/theme-tokens/component-tokens/button.cjs' );

const FIXTURE_THEME_PATH = fileURLToPath( new URL( './fixtures/component-theme/', import.meta.url ) );
const SCRIPTS_PATH = fileURLToPath( new URL( '../../../scripts/docs/theme-tokens/', import.meta.url ) );
const GUIDE_PATH = fileURLToPath( new URL( '../../../docs/framework/architecture/ui-components.md', import.meta.url ) );

const WIDGET = {
	id: 'widget',
	file: 'components/widget/widget.css',
	footer: 'Override a widget token to restyle only widgets.',
	panels: [
		{
			id: 'all',
			label: 'WidgetView',
			tokens: [
				{ name: '--ck-widget-background', description: 'The background. It reads `--ck-widget-padding` too.' },
				{ name: '--ck-widget-padding', description: 'The padding.' },
				{ name: '--ck-widget-border-radius', description: 'The corner radius.' },
				{ name: '--ck-widget-gap', description: 'The gap.' },
				{ name: '--ck-widget-focus-border-color', description: 'The border color of a focused widget.', state: 'focus' },
				{ name: '--ck-widget-active-border-color', description: 'The border color of a pressed widget.', state: 'active' },
				{ name: '--ck-widget-text-color', description: 'The text color.' },
				{ name: '--ck-widget-hover-text-color', description: 'The text color of a hovered widget.', state: 'hover' },
				{ name: '--ck-widget-outline', description: 'The outline.' },
				{ name: '--ck-widget-border', description: 'The border.' }
			],
			note: 'See the {@link framework/theme-customization theme customization} guide.'
		},
		{
			id: 'on',
			label: 'isOn: true',
			tokens: [
				{ name: '--ck-widget-on-border', description: 'The border of a toggled-on widget.' }
			]
		}
	]
};

const REFERENCE_TOKENS = new Set( [ '--ck-color-surface-action', '--ck-color-focus-border', '--ck-spacing-sm', '--ck-radius-control' ] );

// The selectors of the Markdown converter of the documentation website, as in the test of the theme token reference.
const REMOVED_PARTS = /<(button)[\s>]|\saria-label="|\srole="presentation"/;

function renderWidgetPanel( panelId = 'all', component = WIDGET ) {
	return createComponentTokenPanel( {
		component,
		panelId,
		themePath: FIXTURE_THEME_PATH,
		referenceTokens: REFERENCE_TOKENS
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

describe( 'createComponentTokenPanel()', () => {
	it( 'renders a row per token, in the order of the data, with the name and the description', () => {
		const html = renderWidgetPanel();
		const ids = [ ...html.matchAll( /class="ck-token-panel__row" id="([^"]+)"/g ) ].map( match => match[ 1 ] );

		expect( ids ).toEqual( WIDGET.panels[ 0 ].tokens.map( ( { name } ) => name ) );
		expect( getRow( html, '--ck-widget-padding' ) ).toContain( '<span class="ck-token-panel__description">The padding.</span>' );
	} );

	it( 'renders the summary with the label, the number of tokens, and the colors', () => {
		const html = renderWidgetPanel();

		expect( html ).toContain( '<code class="ck-token-panel__scope">WidgetView</code>' );
		expect( html ).toContain( '<span class="ck-token-panel__count">10<span class="ck-token-panel__sep"> tokens</span>' );
		expect( html ).toMatch( /<span class="ck-token-panel__dots"[^>]*><i style="background: hsl\(228 63% 56%\)"><\/i><\/span>/ );
		expect( renderWidgetPanel( 'on' ) ).toContain( '1<span class="ck-token-panel__sep"> token</span>' );
	} );

	it( 'renders the state of a token as a badge', () => {
		const html = renderWidgetPanel();

		expect( getRow( html, '--ck-widget-hover-text-color' ) ).toContain( '<span class="ck-token-panel__state">Hover</span>' );
		expect( getRow( html, '--ck-widget-active-border-color' ) ).toContain( '<span class="ck-token-panel__state">Pressed</span>' );
		expect( getRow( html, '--ck-widget-padding' ) ).not.toContain( 'ck-token-panel__state' );
	} );

	it( 'renders the resolved value with a preview and the tokens it comes from', () => {
		const html = renderWidgetPanel();
		const background = getRow( html, '--ck-widget-background' );

		expect( background ).toContain( '<i style="background: hsl(228 63% 56%)">' );
		expect( background ).toContain( '<code title="hsl(228 63% 56%)">hsl(228 63% 56%)</code>' );
		expect( background ).toContain(
			'from <span class="ck-token-panel__link" data-chain="' +
			'{&quot;steps&quot;:[&quot;--ck-color-surface-action&quot;,&quot;--ck-color-base-action&quot;],' +
			'&quot;end&quot;:&quot;hsl(228 63% 56%)&quot;,&quot;color&quot;:&quot;hsl(228 63% 56%)&quot;}">' +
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
		const component = withPanels( [ { ...WIDGET.panels[ 0 ], tokens: WIDGET.panels[ 0 ].tokens.map( token =>
			token.name === '--ck-widget-hover-text-color' ? { ...token, state: 'hovr' } : token
		) }, ...WIDGET.panels.slice( 1 ) ] );

		expect( () => renderWidgetPanel( 'all', component ) ).toThrow(
			'--ck-widget-hover-text-color in the "all" widget token panel has the unknown state "hovr"'
		);
	} );

	it( 'throws for a token declared `initial` that the component file does not read, or reads only inside another `var()`', () => {
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );
		const usages = context.usages
			.filter( ( { value } ) => !value.includes( '--ck-widget-outline' ) )
			.concat( { property: 'outline', value: 'var(--ck-legacy-outline, var(--ck-widget-outline))' } );

		expect( () => createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context: { ...context, usages }
		} ) ).toThrow( '--ck-widget-outline is declared `initial`, but components/widget/widget.css does not read it' );
	} );

	it( 'throws for a token that reads an undeclared token without a fallback', () => {
		const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );
		const tokens = new Map( context.tokens );

		tokens.set( '--ck-widget-padding', { ...tokens.get( '--ck-widget-padding' ), value: 'var(--ck-other-component-padding)' } );

		expect( () => createComponentTokenPanel( {
			component: WIDGET,
			panelId: 'all',
			themePath: FIXTURE_THEME_PATH,
			referenceTokens: REFERENCE_TOKENS,
			context: { ...context, tokens }
		} ) ).toThrow( '--ck-widget-padding does not resolve to a value' );
	} );

	it( 'throws for a panel that the component does not have', () => {
		expect( () => renderWidgetPanel( 'missing' ) ).toThrow( 'The widget component has no "missing" token panel.' );
	} );

	it( 'throws for a token that the component file does not declare', () => {
		const missing = { name: '--ck-widget-missing', description: 'Missing.' };
		const panels = [ { ...WIDGET.panels[ 0 ], tokens: [ ...WIDGET.panels[ 0 ].tokens, missing ] }, WIDGET.panels[ 1 ] ];

		expect( () => renderWidgetPanel( 'all', withPanels( panels ) ) ).toThrow(
			'--ck-widget-missing is listed in the widget token panels, but components/widget/widget.css does not declare it'
		);
	} );

	it( 'throws for a token listed in two panels', () => {
		const panels = [ WIDGET.panels[ 0 ], { ...WIDGET.panels[ 1 ], tokens: [ ...WIDGET.panels[ 1 ].tokens,
			{ name: '--ck-widget-padding', description: 'Again.' } ] } ];

		expect( () => renderWidgetPanel( 'all', withPanels( panels ) ) ).toThrow(
			'--ck-widget-padding is listed in more than one widget token panel.'
		);
	} );

	it( 'throws for a declared token that no panel lists', () => {
		expect( () => renderWidgetPanel( 'all', withPanels( [ WIDGET.panels[ 0 ] ] ) ) ).toThrow(
			'--ck-widget-on-border is declared in components/widget/widget.css, but no widget token panel lists it.'
		);
	} );
} );

describe( 'getPointOfUse()', () => {
	const usages = collectComponentContext( WIDGET, FIXTURE_THEME_PATH ).usages;

	it( 'skips the internal helpers in the fallback', () => {
		expect( getPointOfUse( '--ck-widget-text-color', usages ) ).toEqual( [ { kind: 'inherits', property: 'color' } ] );
	} );

	it( 'follows a helper that takes the value of the token to where the helper is read', () => {
		expect( getPointOfUse( '--ck-widget-on-border', usages ) ).toEqual( [ { kind: 'follows', token: '--ck-widget-border' } ] );
	} );

	it( 'follows a helper that reads the token with spaces inside `var()`', () => {
		const spaced = [
			{ property: '--_ck-widget-helper', value: 'var( --ck-widget-on-border )' },
			{ property: 'border', value: 'var(--_ck-widget-helper, var(--ck-widget-border))' }
		];

		expect( getPointOfUse( '--ck-widget-on-border', spaced ) ).toEqual( [ { kind: 'follows', token: '--ck-widget-border' } ] );
	} );

	it( 'returns a plain fallback', () => {
		expect( getPointOfUse( '--ck-widget-outline', usages ) ).toEqual( [ { kind: 'fallback', value: 'none' } ] );
	} );

	it( 'returns a compound fallback as it is instead of following its first token', () => {
		const compound = [ { property: 'border', value: 'var(--ck-widget-outline, var(--ck-a) solid var(--ck-b))' } ];

		expect( getPointOfUse( '--ck-widget-outline', compound ) ).toEqual( [
			{ kind: 'fallback', value: 'var(--ck-a) solid var(--ck-b)' }
		] );
	} );

	it( 'keeps the text after a skipped helper in the fallback', () => {
		const helper = [ { property: 'border', value: 'var(--ck-widget-outline, var(--_ck-widget-helper, 1px) solid red)' } ];

		expect( getPointOfUse( '--ck-widget-outline', helper ) ).toEqual( [ { kind: 'fallback', value: '1px solid red' } ] );
	} );

	it( 'follows a fallback that is a single `var()` with its own fallback', () => {
		const single = [ { property: 'color', value: 'var(--ck-widget-text-color, var(--ck-a, red))' } ];

		expect( getPointOfUse( '--ck-widget-text-color', single ) ).toEqual( [ { kind: 'follows', token: '--ck-a' } ] );
	} );

	it( 'throws when the places that read a token give different fallbacks', () => {
		const conflicting = [
			{ property: 'color', value: 'var(--ck-widget-text-color, inherit)' },
			{ property: 'color', value: 'var(--ck-widget-text-color, red)' }
		];

		expect( () => getPointOfUse( '--ck-widget-text-color', conflicting ) ).toThrow(
			'--ck-widget-text-color is read with different fallbacks'
		);
	} );

	it( 'throws when a helper that takes the value of the token is read with different fallbacks', () => {
		const conflicting = [
			{ property: '--_ck-widget-helper', value: 'var(--ck-widget-text-color)' },
			{ property: 'color', value: 'var(--_ck-widget-helper, inherit)' },
			{ property: 'outline', value: 'var(--_ck-widget-helper, none)' }
		];

		expect( () => getPointOfUse( '--ck-widget-text-color', conflicting ) ).toThrow(
			'--ck-widget-text-color is read with different fallbacks'
		);
	} );
} );

describe( 'getChain()', () => {
	const context = collectComponentContext( WIDGET, FIXTURE_THEME_PATH );

	it( 'lists the tokens read one by one and the resolved value', () => {
		expect( getChain( '--ck-widget-background', context ) ).toEqual( {
			steps: [ '--ck-widget-background', '--ck-color-surface-action', '--ck-color-base-action' ],
			end: 'hsl(228 63% 56%)',
			color: 'hsl(228 63% 56%)'
		} );
	} );

	it( 'follows a token declared `initial` through its point of use, to the value of the token that it follows', () => {
		expect( getChain( '--ck-widget-active-border-color', context ) ).toEqual( {
			steps: [
				'--ck-widget-active-border-color', '--ck-widget-focus-border-color', '--ck-color-focus-border', '--ck-color-base-action'
			],
			end: 'hsl(228 63% 56%)',
			color: 'hsl(228 63% 56%)'
		} );
	} );

	it( 'follows a token whose value is a single `var()` with nested fallbacks', () => {
		const declarations = new Map( [
			...context.declarations,
			[ '--ck-color-nested', 'var(--ck-color-surface-action, var(--ck-color-missing, var(--ck-color-other, red)))' ]
		] );

		expect( getChain( '--ck-color-nested', { ...context, declarations } ) ).toEqual( {
			steps: [ '--ck-color-nested', '--ck-color-surface-action', '--ck-color-base-action' ],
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
			end: '4px solid hsl(228 63% 56%)',
			color: null
		} );
	} );

	it( 'ends with "Not set" at a token of the theme globals declared `initial`', () => {
		const declarations = new Map( [ ...context.declarations, [ '--ck-color-unset', 'initial' ] ] );

		expect( getChain( '--ck-color-unset', { ...context, declarations } ) ).toEqual( {
			steps: [ '--ck-color-unset' ],
			end: 'Not set',
			color: null
		} );
	} );

	it( 'ends with the point of use of a token that is not set', () => {
		expect( getChain( '--ck-widget-hover-text-color', context ) ).toEqual( {
			steps: [ '--ck-widget-hover-text-color', '--ck-widget-text-color' ],
			end: 'inherits the UI text color',
			color: null
		} );
	} );
} );

describe( 'the button token panels', () => {
	const guide = readFileSync( GUIDE_PATH, 'utf-8' );
	const panelIds = buttonTokens.panels.map( ( { id } ) => id );

	it( 'list every token of the button theme and render each panel', () => {
		for ( const panelId of panelIds ) {
			expect( renderComponentTokenPanel( 'button', panelId ) ).toContain( '<details class="ck-token-panel">' );
		}
	} );

	it( 'have a module for every panel and no module without a panel', () => {
		const modules = globSync( 'button-*.cjs', { cwd: path.join( SCRIPTS_PATH, 'panels' ) } )
			.map( file => file.replace( /^button-|\.cjs$/g, '' ) );

		expect( modules.sort() ).toEqual( [ ...panelIds ].sort() );

		for ( const panelId of panelIds ) {
			const render = require( path.join( SCRIPTS_PATH, 'panels', `button-${ panelId }.cjs` ) );

			expect( render() ).toBe( renderComponentTokenPanel( 'button', panelId ) );
		}
	} );

	it( 'are each inserted once in the UI components guide, after the assets', () => {
		const expressions = [ ...guide.matchAll( /\{@exec \.\.\/scripts\/docs\/theme-tokens\/panels\/([\w-]+)\.cjs\}/g ) ]
			.map( match => match[ 1 ] );

		expect( expressions[ 0 ] ).toBe( 'assets' );
		expect( expressions.slice( 1 ) ).toEqual( panelIds.map( panelId => `button-${ panelId }` ) );
	} );
} );

describe( 'renderComponentTokenPanelAssets()', () => {
	it( 'returns the styles and the script of the panels on one line', () => {
		const html = renderComponentTokenPanelAssets();

		expect( html ).toMatch( /^<style>.*\.ck-token-panel\{.*<\/style><script>.*<\/script>$/s );
		expect( html ).not.toMatch( /\n/ );
	} );
} );
