/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { ButtonView } from '../../src/button/buttonview.js';

// These tests assert the look of toggled-on buttons against the real theme stylesheets, which the test runner loads
// into the document for every test in this package.

const FEEDBACK_VARIANTS = [
	{ name: 'save', className: 'ck-button-save', token: '--ck-button-save-color', legacyToken: '--ck-color-button-save' },
	{ name: 'cancel', className: 'ck-button-cancel', token: '--ck-button-cancel-color', legacyToken: '--ck-color-button-cancel' }
];

describe( 'button theme', () => {
	const overridden = [];
	const appended = [];
	const views = [];

	let isPointerUsed = false;

	afterEach( async () => {
		while ( overridden.length ) {
			document.documentElement.style.removeProperty( overridden.pop() );
		}

		while ( views.length ) {
			views.pop().destroy();
		}

		while ( appended.length ) {
			appended.pop().remove();
		}

		if ( isPointerUsed ) {
			isPointerUsed = false;
			await parkPointer();
		}
	} );

	describe( 'toggled-on action button', () => {
		it( 'should have the background of a hovered action button', () => {
			const button = createButton( { class: 'ck-button-action', isOn: true } );
			const offButton = createButton( { class: 'ck-button-action' } );

			expect( getStyle( button ).backgroundColor ).to.equal( resolveColor( 'var(--ck-button-action-hover-background-color)' ) );
			expect( getStyle( button ).backgroundColor ).to.not.equal( getStyle( offButton ).backgroundColor );
		} );

		it( 'should keep the text color of an action button', () => {
			const button = createButton( { class: 'ck-button-action', isOn: true } );

			expect( getStyle( button ).color ).to.equal( resolveColor( 'var(--ck-button-action-text-color)' ) );
		} );

		it( 'should look like an untoggled one when disabled', () => {
			const button = createButton( { class: 'ck-button-action', isOn: true, isEnabled: false } );
			const offButton = createButton( { class: 'ck-button-action', isEnabled: false } );

			expect( getStyle( button ).backgroundColor ).to.equal( getStyle( offButton ).backgroundColor );
		} );

		for ( const prefix of [ '--ck-button-action-', '--ck-color-button-action-' ] ) {
			const suffix = prefix.includes( 'color' ) ? '' : '-color';

			it( `should follow the hover color when only the resting and hover colors are set (${ prefix }*)`, () => {
				override( `${ prefix }background${ suffix }`, 'rgb(0, 128, 0)' );
				override( `${ prefix }hover-background${ suffix }`, 'rgb(0, 100, 0)' );

				const button = createButton( { class: 'ck-button-action', isOn: true } );

				expect( getStyle( button ).backgroundColor ).to.equal( 'rgb(0, 100, 0)' );
			} );
		}

		it( 'should keep its background on hover', async () => {
			const button = createButton( { class: 'ck-button-action', isOn: true } );
			const restingBackground = getStyle( button ).backgroundColor;

			await hover( button );

			expect( getStyle( button ).backgroundColor ).to.equal( restingBackground );
		} );

		it( 'should let a custom rule with the specificity of the action rule win', () => {
			addStyle( '.ck.ck-button.ck-button-action { --ck-button-background: rgb(7, 8, 9); }' );

			const button = createButton( { class: 'ck-button-action', isOn: true } );

			expect( getStyle( button ).backgroundColor ).to.equal( 'rgb(7, 8, 9)' );
		} );

		it( 'should keep its background when a custom rule turns off the hover background', async () => {
			addStyle( '.ck.ck-button.ck-button-action { --ck-button-hover-background: var(--ck-button-background); }' );

			const button = createButton( { class: 'ck-button-action', isOn: true } );
			const expectedBackground = resolveColor( 'var(--ck-button-action-hover-background-color)' );

			expect( getStyle( button ).backgroundColor ).to.equal( expectedBackground );

			await hover( button );

			expect( getStyle( button ).backgroundColor ).to.equal( expectedBackground );
		} );

		it( 'should have the surface background when it is also a surface button', () => {
			override( '--ck-button-surface-background', 'rgb(1, 2, 3)' );

			const button = createButton( { class: 'ck-button-action ck-button_surface', isOn: true } );

			expect( getStyle( button ).backgroundColor ).to.equal( 'rgb(1, 2, 3)' );
		} );

		it( 'should use the active color while pressed', async () => {
			override( '--ck-button-action-active-background-color', 'rgb(1, 2, 3)' );

			const button = createButton( { class: 'ck-button-action', isOn: true } );

			expect( await getPressedBackground( button ) ).to.equal( 'rgb(1, 2, 3)' );
		} );
	} );

	describe( 'surface button', () => {
		for ( const className of [ '', ...FEEDBACK_VARIANTS.map( variant => variant.className ) ] ) {
			it( `should have no visible border when it is not toggled on (${ className || 'no color variant' })`, () => {
				const button = createButton( { class: `ck-button_surface ${ className }` } );

				expect( getStyle( button ).borderTopColor ).to.equal( 'rgba(0, 0, 0, 0)' );
			} );
		}

		it( 'should have the border color at 50% when toggled on', () => {
			const button = createButton( { class: 'ck-button_surface', isOn: true } );

			expect( getStyle( button ).borderTopColor ).to.equal( resolveHalfColor( 'var(--ck-button-surface-border-color)' ) );
		} );

		it( 'should have an overridden border color at 50% when toggled on', () => {
			override( '--ck-button-surface-border-color', 'rgb(10, 20, 30)' );

			const button = createButton( { class: 'ck-button_surface', isOn: true } );

			expect( getStyle( button ).borderTopColor ).to.equal( resolveHalfColor( 'rgb(10, 20, 30)' ) );
		} );

		it( 'should have its own border color at 50% when it is also an outline button', () => {
			override( '--ck-button-surface-border-color', 'rgb(10, 20, 30)' );

			const button = createButton( { class: 'ck-button_surface ck-button_outline', isOn: true } );

			expect( getStyle( button ).borderTopColor ).to.equal( resolveHalfColor( 'rgb(10, 20, 30)' ) );
		} );

		it( 'should have the full border color when toggled on and hovered', async () => {
			override( '--ck-button-surface-border-color', 'rgb(10, 20, 30)' );

			const button = createButton( { class: 'ck-button_surface', isOn: true } );

			await hover( button );

			expect( getStyle( button ).borderTopColor ).to.equal( 'rgb(10, 20, 30)' );
		} );

		it( 'should keep the border color at 50% when toggled on, disabled, and hovered', async () => {
			override( '--ck-button-surface-border-color', 'rgb(10, 20, 30)' );

			const button = createButton( { class: 'ck-button_surface', isOn: true, isEnabled: false } );

			await hover( button );

			expect( getStyle( button ).borderTopColor ).to.equal( resolveHalfColor( 'rgb(10, 20, 30)' ) );
		} );

		it( 'should have the focus border when toggled on and focused, also when hovered', async () => {
			override( '--ck-button-surface-border-color', 'rgb(10, 20, 30)' );
			override( '--ck-button-focus-border-color', 'rgb(40, 50, 60)' );

			const button = createButton( { class: 'ck-button_surface', isOn: true } );

			button.focus();

			expect( getStyle( button ).borderTopColor ).to.equal( 'rgb(40, 50, 60)' );

			await hover( button );

			expect( getStyle( button ).borderTopColor ).to.equal( 'rgb(40, 50, 60)' );
		} );

		it( 'should let a custom rule with the specificity of the toggled-on border rule win in every variant', async () => {
			addStyle( '.ck.ck-button.ck-button_surface.ck-on:not(:focus) { border-color: rgb(7, 8, 9); }' );

			for ( const className of [ '', ...FEEDBACK_VARIANTS.map( variant => variant.className ) ] ) {
				const button = createButton( { class: `ck-button_surface ${ className }`, isOn: true } );

				expect( getStyle( button ).borderTopColor, className ).to.equal( 'rgb(7, 8, 9)' );

				await hover( button );

				expect( getStyle( button ).borderTopColor, `${ className } hovered` ).to.equal( 'rgb(7, 8, 9)' );
			}
		} );

		for ( const { name, className, token, legacyToken } of FEEDBACK_VARIANTS ) {
			describe( `with the ${ name } color`, () => {
				it( 'should have the border in the text color when toggled on', () => {
					const button = createButton( { class: `ck-button_surface ${ className }`, isOn: true } );

					expect( getStyle( button ).borderTopColor ).to.equal( resolveColor( `var(${ token })` ) );
					expect( getStyle( button ).borderTopColor ).to.equal( getStyle( button ).color );
				} );

				it( 'should have the border in the text color when toggled on and disabled', () => {
					const button = createButton( { class: `ck-button_surface ${ className }`, isOn: true, isEnabled: false } );

					expect( getStyle( button ).borderTopColor ).to.equal( resolveColor( `var(${ token })` ) );
				} );

				for ( const overriddenToken of [ token, legacyToken ] ) {
					it( `should have the border in the text color overridden with ${ overriddenToken }`, () => {
						override( overriddenToken, 'rgb(70, 80, 90)' );

						const button = createButton( { class: `ck-button_surface ${ className }`, isOn: true } );

						expect( getStyle( button ).borderTopColor ).to.equal( 'rgb(70, 80, 90)' );
					} );
				}

				it( 'should keep the border in the text color when toggled on and hovered', async () => {
					const button = createButton( { class: `ck-button_surface ${ className }`, isOn: true } );

					await hover( button );

					expect( getStyle( button ).borderTopColor ).to.equal( resolveColor( `var(${ token })` ) );
				} );

				it( 'should have the focus border when toggled on and focused', () => {
					override( '--ck-button-focus-border-color', 'rgb(40, 50, 60)' );

					const button = createButton( { class: `ck-button_surface ${ className }`, isOn: true } );

					button.focus();

					expect( getStyle( button ).borderTopColor ).to.equal( 'rgb(40, 50, 60)' );
				} );
			} );
		}
	} );

	describe( 'other toggled-on buttons', () => {
		it( 'should use the toggled-on colors on a plain button', () => {
			const button = createButton( { isOn: true } );

			expect( getStyle( button ).backgroundColor ).to.equal( resolveColor( 'var(--ck-button-on-background-color)' ) );
			expect( getStyle( button ).borderTopColor ).to.equal( 'rgba(0, 0, 0, 0)' );
		} );

		it( 'should use the outline colors on an outline button', () => {
			const button = createButton( { class: 'ck-button_outline', isOn: true } );

			expect( getStyle( button ).backgroundColor ).to.equal( resolveColor( 'var(--ck-button-outline-active-background)' ) );
			expect( getStyle( button ).borderTopColor ).to.equal( resolveColor( 'var(--ck-button-outline-color)' ) );
		} );
	} );

	function override( token, value ) {
		document.documentElement.style.setProperty( token, value );
		overridden.push( token );
	}

	function addStyle( css ) {
		const style = document.createElement( 'style' );

		style.textContent = css;
		document.head.appendChild( style );
		appended.push( style );
	}

	function createButton( properties ) {
		const view = new ButtonView();

		view.set( { label: 'Button', withText: true, ...properties } );
		view.render();
		document.body.appendChild( view.element );

		views.push( view );
		appended.push( view.element );

		return view.element;
	}

	// Returns the final style. Buttons animate their border, so a style read during the transition is an in-between one.
	function getStyle( element ) {
		for ( const animation of element.getAnimations() ) {
			animation.finish();
		}

		return window.getComputedStyle( element );
	}

	function resolveColor( value ) {
		const element = document.createElement( 'div' );

		element.style.color = value;
		document.body.appendChild( element );
		appended.push( element );

		return window.getComputedStyle( element ).color;
	}

	function resolveHalfColor( value ) {
		return resolveColor( `color-mix(in srgb, ${ value } 50%, transparent)` );
	}

	async function hover( element ) {
		isPointerUsed = true;

		await userEvent.hover( element );

		expect( element.matches( ':hover' ) ).to.equal( true );
	}

	// Reads the background while the mouse button is down.
	async function getPressedBackground( element ) {
		let pressedBackground;

		isPointerUsed = true;

		element.addEventListener( 'mousedown', () => {
			expect( element.matches( ':active' ) ).to.equal( true );

			pressedBackground = getStyle( element ).backgroundColor;
		} );

		await userEvent.click( element );

		return pressedBackground;
	}

	// The test files of the package share one page, so the pointer goes to the bottom right corner, where it does not
	// hover elements that other tests add.
	async function parkPointer() {
		const element = document.createElement( 'div' );

		element.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 2px; height: 2px;';
		document.body.appendChild( element );

		await userEvent.hover( element );

		element.remove();
	}
} );
