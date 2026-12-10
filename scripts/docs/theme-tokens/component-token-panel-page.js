/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * The browser script of the theme token panels. It copies token names, opens the popover of a source link with the chain
 * of the token, and opens a collapsed panel when the address points to one of its rows.
 * `panels/assets.cjs` inlines it once per page, minified to one line.
 */

( function() {
	const COPIED_TIME = 1200;
	const CHECK_ICON =
		'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3 3 7-7" fill="none" stroke="currentColor" ' +
		'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
	const POPOVER_ID = 'ck-token-panel-popover';
	let popover = null;
	let status = null;
	let popoverAnchor = null;

	// A link to another guide is an `<a>` inside the element with the chain, because Umberto renders it. A build of
	// some guides only, such as with `--guides`, leaves a link to a guide outside of the build as text, without an `<a>`.
	const getAnchor = link => link.matches( 'a' ) ? link : link.querySelector( 'a' );

	// A source link without an `<a>` gets no popover, so it does not stop the script for the other links.
	const getSourceLink = element => {
		const link = element.closest( '.ck-token-panel__link[data-chain]' );

		return link && getAnchor( link ) ? link : null;
	};

	document.addEventListener( 'click', event => {
		const copyButton = event.target.closest( '.ck-token-panel__action[data-name]' );
		const sourceLink = getSourceLink( event.target );

		const hasModifier = event.metaKey || event.ctrlKey || event.shiftKey;

		if ( sourceLink && !hasModifier ) {
			event.preventDefault();

			if ( popoverAnchor === sourceLink ) {
				closePopover();
			} else {
				openPopover( sourceLink );
			}

			return;
		}

		// Any other click outside the popover closes it, also a click on a copy button: Safari does not focus a clicked
		// button, so the `focusout` of the popover does not close it there.
		if ( popover && !popover.contains( event.target ) ) {
			closePopover( { restoreFocus: false } );
		}

		if ( copyButton ) {
			copy( copyButton );

			return;
		}

		// A link to a row, such as the anchor of a row or a token name in a description, opens the collapsed panel of
		// the row before the browser scrolls to it. The address may already point to the row, so no `hashchange` comes,
		// and not every browser opens a collapsed `<details>` for its target.
		const hashLink = event.target.closest( 'a[href^="#"]' );

		if ( hashLink && !hasModifier ) {
			openPanelOf( getElementByHash( hashLink.getAttribute( 'href' ) ) );
		}
	} );

	document.addEventListener( 'keydown', event => {
		if ( event.key === 'Escape' && popover ) {
			// The focus goes back to the source link only from the popover. Elsewhere, such as outside of the page, it stays.
			closePopover( { restoreFocus: popover.contains( document.activeElement ) } );
		}
	} );

	window.addEventListener( 'hashchange', openTargetPanel );

	// The script comes before the panels, so the rows exist only once the page is parsed.
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init );
	} else {
		init();
	}

	function init() {
		// A screen reader announces the result of a copy from a live region, as on the theme token reference page. It exists
		// before the first copy, because some screen readers do not announce a live region added together with its text.
		status = document.createElement( 'span' );
		status.className = 'ck-token-panel-status';
		status.setAttribute( 'role', 'status' );
		document.body.append( status );

		for ( const link of document.querySelectorAll( '.ck-token-panel__link[data-chain]' ) ) {
			getAnchor( link )?.setAttribute( 'aria-haspopup', 'dialog' );
		}

		openTargetPanel();
	}

	function copy( button ) {
		// A second click while the check mark shows would keep the check mark as the icon to restore.
		if ( button.classList.contains( 'ck-token-panel__action_copied' ) ) {
			return;
		}

		const icon = button.innerHTML;
		const name = button.dataset.name;

		// Without the Clipboard API, such as on a page served over HTTP from another host than `localhost`,
		// `navigator.clipboard` is undefined. The error then rejects the promise and shows the message of a refused copy.
		Promise.resolve()
			.then( () => navigator.clipboard.writeText( name ) )
			.then( () => {
				button.innerHTML = CHECK_ICON;
				button.classList.add( 'ck-token-panel__action_copied' );
				status.textContent = `Copied ${ name }`;

				setTimeout( () => {
					button.innerHTML = icon;
					button.classList.remove( 'ck-token-panel__action_copied' );
				}, COPIED_TIME );
			}, () => {
				status.textContent = 'Copying is not available in this browser.';
			} );
	}

	function openPopover( link ) {
		closePopover( { restoreFocus: false } );

		const anchor = getAnchor( link );
		const { steps, layers, end, color } = JSON.parse( link.dataset.chain );
		const name = steps[ 0 ];
		const isOnPage = anchor.getAttribute( 'href' ).startsWith( '#' );

		popover = document.createElement( 'div' );
		popover.className = 'ck-token-panel-popover';
		popover.id = POPOVER_ID;
		popover.setAttribute( 'role', 'dialog' );
		popover.setAttribute( 'aria-label', `How ${ name } resolves` );
		popover.tabIndex = -1;

		const title = document.createElement( 'p' );
		title.className = 'ck-token-panel-popover__title';
		title.textContent = 'How it resolves';

		const chain = document.createElement( 'ol' );
		chain.className = 'ck-token-panel-popover__chain';

		for ( const [ index, step ] of [ ...steps, end ].entries() ) {
			const item = document.createElement( 'li' );

			item.textContent = step;

			// The end has no layer: it is a value, not a token.
			if ( layers[ index ] ) {
				const layer = document.createElement( 'span' );

				layer.className = 'ck-token-panel-popover__layer';
				layer.textContent = layers[ index ];
				item.append( ' ', layer );
			}

			chain.append( item );
		}

		if ( color ) {
			const swatch = document.createElement( 'span' );
			const fill = document.createElement( 'i' );

			swatch.className = 'ck-token-panel__swatch';
			swatch.setAttribute( 'aria-hidden', 'true' );
			fill.style.background = color;
			swatch.append( fill );
			chain.lastChild.prepend( swatch );
		}

		const target = document.createElement( 'a' );
		target.className = 'ck-token-panel-popover__link';
		target.href = anchor.href;
		target.textContent = isOnPage ? 'Go to the token' : 'Open in the theme token reference';
		target.addEventListener( 'click', () => {
			closePopover( { restoreFocus: false } );

			// The address may already point to the row, so no `hashchange` comes. The panel opens before the browser
			// scrolls to the row, because not every browser opens a collapsed `<details>` for its target.
			if ( isOnPage ) {
				openPanelOf( document.getElementById( name ) );
			}
		} );

		popover.append( title, chain, target );
		document.body.append( popover );

		// The popover is not modal, so moving the focus to another element, such as with Tab, closes it. The focus can go
		// back to its link, because a click on the link toggles the popover, and closing it here would open it again.
		// A focus that goes to no element is left to the click handler: Safari does not focus a clicked link, so its click
		// blurs the popover first, and switching to another tab or window must not close it either.
		popover.addEventListener( 'focusout', event => {
			if ( !popover || !event.relatedTarget || popover.contains( event.relatedTarget ) || event.relatedTarget === anchor ) {
				return;
			}

			closePopover( { restoreFocus: false } );
		} );

		// The popover comes last in the page, so the browser would move the focus from it to the end or the start of the page.
		// Tab from its last control focuses the source link first, so the browser continues from there. Shift+Tab stops on
		// the source link, which comes right before the popover in the reading order.
		popover.addEventListener( 'keydown', event => {
			if ( event.key !== 'Tab' ) {
				return;
			}

			if ( event.shiftKey ) {
				event.preventDefault();
				closePopover();
			} else if ( document.activeElement === target ) {
				closePopover();
			}
		} );

		const rect = anchor.getBoundingClientRect();
		const left = Math.max( 8, Math.min( rect.left, document.documentElement.clientWidth - popover.offsetWidth - 8 ) );

		popover.style.left = `${ window.scrollX + left }px`;
		popover.style.top = `${ window.scrollY + rect.bottom + 8 }px`;

		popoverAnchor = link;
		anchor.setAttribute( 'aria-expanded', 'true' );
		anchor.setAttribute( 'aria-controls', POPOVER_ID );
		popover.focus();
	}

	function closePopover( { restoreFocus = true } = {} ) {
		if ( !popover ) {
			return;
		}

		const anchor = getAnchor( popoverAnchor );
		const closedPopover = popover;

		// Cleared first, so the `focusout` of the removed popover does not close it again.
		popover = null;
		closedPopover.remove();
		anchor.removeAttribute( 'aria-expanded' );
		anchor.removeAttribute( 'aria-controls' );

		if ( restoreFocus ) {
			anchor.focus();
		}

		popoverAnchor = null;
	}

	// A link to a row, such as the anchor of a row or a source token on the page, must show the row in a collapsed panel.
	function openTargetPanel() {
		const target = getElementByHash( window.location.hash );

		if ( openPanelOf( target ) ) {
			target.scrollIntoView();
		}
	}

	// Returns the element that a hash, such as `#--ck-button-padding`, points to, or `null`.
	function getElementByHash( hash ) {
		try {
			return hash && hash.length > 1 ? document.getElementById( decodeURIComponent( hash.slice( 1 ) ) ) : null;
		} catch {
			// A malformed hash points to nothing.
			return null;
		}
	}

	// Opens the collapsed panel of a row. Returns `true` when the panel was collapsed.
	function openPanelOf( row ) {
		const panel = row && row.closest( '.ck-token-panel' );

		if ( !panel || panel.open ) {
			return false;
		}

		panel.open = true;

		return true;
	}
}() );
