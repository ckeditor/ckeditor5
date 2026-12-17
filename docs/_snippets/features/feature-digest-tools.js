/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * Search and license filter for the Feature digest pages.
 *
 * The digest pages lay the same list out in different markup (docs cards, custom cards, chips), so the script reads
 * the list from its titles rather than from any one layout:
 *
 * - `<h2>` is a capability, `<h3>` is a feature, and any other title with an ID (a card title, a chip) is a sub-feature.
 * - An item's "box" is the largest element around its title that holds no other title. Hiding the item hides the box.
 * - An item's "zone" is its box plus the untitled siblings that go with it: an icon row above, a description and
 *   a "Feature page" link below. On the page level, the paragraphs and buttons after a heading belong to that heading.
 * - Every other element around the boxes is a container (a grid, a card group) and hides once all items inside it are hidden.
 */

import './feature-digest-tools.css';

const HIDDEN_CLASS = 'feature-digest-tools-hidden';
const HIGHLIGHT_NAME = 'feature-digest-match';

const TITLE_SELECTOR = 'h2[id], h3[id], h4[id], .c-card__title-heading';
const DESCRIPTION_SELECTOR = '.c-card__description, [class*="__desc"], [class*="-desc"]';
const NOISE_SELECTOR = '.c-badge, .c-tooltip-popover, .a11y-sr-only, [aria-hidden="true"]';
const LEVELS = { H2: 'capability', H3: 'feature' };
const COPY_MD_URL_LABEL = 'Copy .md URL';
const COPY_ICON = `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">
	<rect x="7" y="7" width="10" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/>
	<path d="M13 4.5V4.25A1.25 1.25 0 0 0 11.75 3h-7.5A1.25 1.25 0 0 0 3 4.25v7.5A1.25 1.25 0 0 0 4.25 13h.25"
		fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
</svg>`;

const tools = document.querySelector( '#feature-digest-tools' );

if ( tools ) {
	replaceContributeButton();
	init( tools );
}

function init( tools ) {
	const firstCapabilityHeading = Array.from( document.querySelectorAll( 'h2' ) )
		.find( heading => tools.compareDocumentPosition( heading ) & Node.DOCUMENT_POSITION_FOLLOWING );

	if ( !firstCapabilityHeading ) {
		return;
	}

	// Headings are wrapped in `.b-heading` blocks (with a "Copy link" button), which are the siblings to walk.
	const firstBlock = firstCapabilityHeading.closest( '.b-heading' ) || firstCapabilityHeading;
	const contentRoot = firstBlock.parentElement;
	const digest = parseDigest( contentRoot, firstBlock );
	const countableItems = digest.items.filter( item => item.level !== 'capability' );

	const input = tools.querySelector( '#feature-digest-tools-input' );
	const tierButtons = Array.from( tools.querySelectorAll( '[data-tier]' ) );
	const empty = document.querySelector( '#feature-digest-tools-empty' );
	const emptyQuery = document.querySelector( '#feature-digest-tools-empty-query' );
	const tocLinks = getTocLinks( contentRoot );

	// A zero-height marker where the toolbar sits before it sticks. Used to tell whether it is stuck and where the list starts.
	const sentinel = document.createElement( 'div' );
	sentinel.className = 'feature-digest-tools__sentinel';

	// The docs wrap every snippet in a `.live-snippet` box. A sticky element cannot leave its parent's box,
	// so move the toolbar up to the page content and drop the empty wrapper.
	const snippetWrapper = tools.parentElement;

	if ( snippetWrapper !== contentRoot && snippetWrapper.parentElement === contentRoot ) {
		snippetWrapper.before( sentinel, tools, empty );

		if ( !snippetWrapper.children.length ) {
			snippetWrapper.remove();
		}
	} else {
		tools.before( sentinel );
	}

	const params = new URLSearchParams( window.location.search );
	const state = {
		query: params.get( 'q' ) || '',
		tier: [ 'oss', 'premium' ].includes( params.get( 'license' ) ) ? params.get( 'license' ) : 'all'
	};

	input.value = state.query;
	tools.hidden = false;

	input.addEventListener( 'input', () => {
		state.query = input.value;
		update( { keepListInView: true } );
	} );

	input.addEventListener( 'keydown', event => {
		if ( event.key !== 'Escape' ) {
			return;
		}

		if ( input.value ) {
			input.value = '';
			state.query = '';
			update( { keepListInView: true } );
		} else {
			input.blur();
		}

		event.preventDefault();
	} );

	for ( const button of tierButtons ) {
		button.addEventListener( 'click', () => {
			state.tier = button.dataset.tier;
			update( { keepListInView: true } );
		} );
	}

	document.querySelector( '#feature-digest-tools-clear' ).addEventListener( 'click', () => {
		input.value = '';
		state.query = '';
		state.tier = 'all';
		update();
		input.focus();
	} );

	document.addEventListener( 'keydown', event => {
		if ( event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || isEditable( event.target ) ) {
			return;
		}

		event.preventDefault();
		input.focus();
		input.select();
	} );

	trackStuckState( tools, sentinel );
	trackToolbarHeight( tools );
	handleHashNavigation( tools, contentRoot );
	update();

	function update( { keepListInView = false } = {} ) {
		const tokens = tokenize( state.query );
		const isFiltered = tokens.length > 0 || state.tier !== 'all';

		applyFilter( digest.capabilities, tokens, state.tier );
		render( digest );

		for ( const item of digest.items ) {
			for ( const link of tocLinks.get( item.id ) || [] ) {
				link.classList.toggle( HIDDEN_CLASS, !item.visible );
			}
		}

		for ( const button of tierButtons ) {
			button.setAttribute( 'aria-pressed', String( button.dataset.tier === state.tier ) );
		}

		const hasMatches = countableItems.some( item => item.matched );

		empty.hidden = !isFiltered || hasMatches;
		emptyQuery.textContent = state.query.trim() ? `“${ state.query.trim() }”` : 'these filters';

		highlight( digest.items, tokens );
		syncUrl( state );

		// Filtering shortens the list. When the toolbar is stuck, jump back to the top of the list so the results are in view.
		if ( keepListInView && isStuck( tools, sentinel ) ) {
			window.scrollTo( { top: window.scrollY + sentinel.getBoundingClientRect().top - getHeaderHeight() } );
		}
	}
}

/**
 * Reads the list from the page. Returns the capability > feature > sub-feature tree, all items in page order,
 * and the containers to hide when everything inside them is hidden.
 */
/**
 * An experiment: replaces the "Contribute to this guide" button next to the page title with a "Copy .md URL" button.
 */
function replaceContributeButton() {
	const contributeButton = document.querySelector( '#contribute-to-this-guide-button' );

	if ( !contributeButton ) {
		return;
	}

	const copyButton = document.createElement( 'button' );

	copyButton.type = 'button';
	// Desktop only, like the button it replaces. On narrow screens it does not fit next to the title.
	copyButton.className = 'c-button c-button--secondary c-button--sm l-show-desktop-only feature-digest-tools__copy-md';
	copyButton.innerHTML = `${ COPY_ICON }<span class="c-button__label" aria-live="polite">${ COPY_MD_URL_LABEL }</span>`;
	copyButton.addEventListener( 'click', () => copyMarkdownUrl( copyButton ) );

	document.querySelector( '#contribute-to-this-guide-button-tooltip' )?.remove();
	contributeButton.replaceWith( copyButton );
}

/**
 * Copies the URL of the Markdown version of the page. It is the URL of the page with `.md` in place of `.html`.
 */
async function copyMarkdownUrl( button ) {
	const label = button.querySelector( '.c-button__label' );
	const url = window.location.origin + window.location.pathname.replace( /(\.html)?$/, '.md' );

	label.textContent = await copyText( url ) ? 'Copied' : 'Could not copy';

	clearTimeout( button.resetTimeout );
	button.resetTimeout = setTimeout( () => {
		label.textContent = COPY_MD_URL_LABEL;
	}, 2000 );
}

/**
 * Copies text with the Clipboard API. When the browser refuses it, it falls back to copying from a temporary text field.
 */
async function copyText( text ) {
	try {
		await navigator.clipboard.writeText( text );

		return true;
	} catch {
		const field = document.createElement( 'textarea' );

		field.value = text;
		field.setAttribute( 'readonly', '' );
		field.style.position = 'fixed';
		field.style.opacity = '0';
		document.body.append( field );
		field.select();

		// The deprecated API is the only fallback when the Clipboard API is blocked.
		const copied = document.execCommand( 'copy' );

		field.remove();

		return copied;
	}
}

function parseDigest( contentRoot, firstBlock ) {
	const blocks = [];

	for ( let block = firstBlock; block; block = block.nextElementSibling ) {
		blocks.push( block );
	}

	const titles = blocks.flatMap( block => [ block, ...block.querySelectorAll( '*' ) ].filter( isTitle ) );
	const titleCounts = new Map();
	const countTitles = element => {
		if ( !titleCounts.has( element ) ) {
			titleCounts.set( element, titles.filter( title => element.contains( title ) ).length );
		}

		return titleCounts.get( element );
	};

	const items = titles.map( title => {
		let box = title;

		while ( box.parentElement !== contentRoot && countTitles( box.parentElement ) === 1 ) {
			box = box.parentElement;
		}

		return {
			level: LEVELS[ title.tagName ] || 'sub-feature',
			id: title.id,
			title,
			box,
			zone: getZone( box, contentRoot, countTitles ),
			visible: true,
			matched: false
		};
	} );

	// On the page level, the paragraphs and buttons after a heading describe that heading.
	const itemsByBox = new Map( items.map( item => [ item.box, item ] ) );
	let heading = null;

	for ( const block of blocks ) {
		const item = itemsByBox.get( block );

		if ( item && item.level !== 'sub-feature' ) {
			heading = item;
		} else if ( heading && !countTitles( block ) ) {
			heading.zone.push( block );
		}
	}

	for ( const item of items ) {
		const descriptionElements = getDescriptionElements( item );

		item.name = getText( item.title );
		item.description = descriptionElements.map( getText ).join( ' ' );
		// Search ignores capability descriptions (see `applyFilter()`), so do not highlight them either.
		item.textElements = item.level === 'capability' ? [ item.title ] : [ item.title, ...descriptionElements ];
		item.premium = isPremium( item );
	}

	// Build the tree in page order.
	const capabilities = [];
	let capability = null;
	let feature = null;

	for ( const item of items ) {
		if ( item.level === 'capability' ) {
			capability = Object.assign( item, { features: [], cards: [] } );
			feature = null;
			capabilities.push( capability );
		} else if ( !capability ) {
			continue;
		} else if ( item.level === 'feature' ) {
			feature = Object.assign( item, { capability, cards: [] } );
			capability.features.push( feature );
		} else {
			Object.assign( item, { capability, feature } );
			( feature || capability ).cards.push( item );

			// Sub-features of a premium feature are premium too, even when the layout badges only the feature.
			item.premium = item.premium || !!feature?.premium;
		}
	}

	const treeItems = items.filter( item => item.capability || item.level === 'capability' );
	const containers = new Map();

	for ( const item of treeItems ) {
		for ( let element = item.box.parentElement; element && element !== contentRoot; element = element.parentElement ) {
			if ( !containers.has( element ) ) {
				containers.set( element, [] );
			}

			containers.get( element ).push( item );
		}
	}

	return { capabilities, items: treeItems, containers };
}

function isTitle( element ) {
	return element.matches( TITLE_SELECTOR ) && !element.closest( '.c-tooltip-popover, svg, #feature-digest-tools' );
}

/**
 * Returns the box with its untitled siblings: the ones before it when it is the first titled child (an icon row),
 * and the ones after it up to the next titled sibling (a description, a link). Page-level siblings are handled separately.
 */
function getZone( box, contentRoot, countTitles ) {
	if ( box.parentElement === contentRoot ) {
		return [ box ];
	}

	const siblings = Array.from( box.parentElement.children );
	const index = siblings.indexOf( box );
	const before = siblings.slice( 0, index );
	const zone = before.some( sibling => countTitles( sibling ) ) ? [ box ] : [ ...before, box ];

	for ( const sibling of siblings.slice( index + 1 ) ) {
		if ( countTitles( sibling ) ) {
			break;
		}

		zone.push( sibling );
	}

	return zone;
}

/**
 * Prefers an element marked as a description. Falls back to the plain paragraphs that follow a page-level heading.
 */
function getDescriptionElements( item ) {
	for ( const element of item.zone ) {
		const description = [ element, ...element.querySelectorAll( DESCRIPTION_SELECTOR ) ]
			.find( candidate => candidate.matches( DESCRIPTION_SELECTOR ) && !candidate.contains( item.title ) );

		if ( description ) {
			return [ description ];
		}
	}

	return item.zone.filter( element => element.tagName === 'P' && !element.querySelector( 'a.c-button' ) );
}

/**
 * An item is premium when its zone holds a premium badge or a "Premium" label.
 */
function isPremium( item ) {
	return item.zone.some( element => [ element, ...element.querySelectorAll( '*' ) ].some( node =>
		node.matches( '.c-badge--premium' ) || ( !node.children.length && node.textContent.trim() === 'Premium' )
	) );
}

/**
 * Marks every item as visible or not.
 *
 * - A capability matches on its name only. Its description is too broad to be useful for search.
 * - A feature or sub-feature matches on its own name and description, plus the names of its parents.
 * - When a capability or feature matches, everything inside it shows (subject to the license filter).
 * - A parent with a visible child stays visible, so each match keeps its context.
 */
function applyFilter( capabilities, tokens, tier ) {
	const passesTier = item => tier === 'all' || ( tier === 'premium' ) === item.premium;
	const matchesText = ( ...parts ) => matches( tokens, parts );
	const filterCards = ( owner, isHit ) => {
		for ( const card of owner.cards ) {
			card.matched = card.visible = isHit( card ) && passesTier( card );
		}
	};

	for ( const capability of capabilities ) {
		const capabilityHit = matchesText( capability.name );

		filterCards( capability, card => capabilityHit || matchesText( card.name, card.description, capability.name ) );

		for ( const feature of capability.features ) {
			const featureHit = capabilityHit || matchesText( feature.name, feature.description, capability.name );

			filterCards( feature, card => featureHit || matchesText( card.name, card.description, feature.name, capability.name ) );

			feature.matched = featureHit && passesTier( feature );
			feature.visible = feature.matched || feature.cards.some( card => card.visible );
		}

		capability.visible = capability.cards.some( card => card.visible ) ||
			capability.features.some( feature => feature.visible );
	}
}

function render( digest ) {
	for ( const item of digest.items ) {
		for ( const element of item.zone ) {
			element.classList.toggle( HIDDEN_CLASS, !item.visible );
		}
	}

	for ( const [ container, items ] of digest.containers ) {
		container.classList.toggle( HIDDEN_CLASS, !items.some( item => item.visible ) );
	}
}

/**
 * Highlights the search terms in visible names and descriptions with the CSS Custom Highlight API.
 * It does not touch the DOM, so badges, tooltips, and links keep working. Browsers without the API show no highlight.
 */
function highlight( items, tokens ) {
	if ( !window.CSS?.highlights || typeof window.Highlight !== 'function' ) {
		return;
	}

	CSS.highlights.delete( HIGHLIGHT_NAME );

	if ( !tokens.length ) {
		return;
	}

	const ranges = [];

	for ( const item of items ) {
		if ( !item.visible ) {
			continue;
		}

		for ( const element of item.textElements ) {
			const walker = document.createTreeWalker( element, NodeFilter.SHOW_TEXT, {
				acceptNode: node => node.parentElement.closest( NOISE_SELECTOR ) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
			} );

			for ( let node = walker.nextNode(); node; node = walker.nextNode() ) {
				const text = node.data.toLowerCase();

				for ( const token of tokens ) {
					for ( const index of findWordStarts( text, token ) ) {
						const range = new Range();

						range.setStart( node, index );
						range.setEnd( node, index + token.length );
						ranges.push( range );
					}
				}
			}
		}
	}

	CSS.highlights.set( HIGHLIGHT_NAME, new window.Highlight( ...ranges ) );
}

/**
 * Maps item IDs to the table of contents entries that point at them, so hidden items leave the TOC as well.
 */
function getTocLinks( contentRoot ) {
	const links = new Map();

	for ( const link of document.querySelectorAll( 'a[href*="#"]' ) ) {
		if ( contentRoot.contains( link ) ) {
			continue;
		}

		const url = new URL( link.href, window.location.href );

		if ( url.pathname !== window.location.pathname || !url.hash ) {
			continue;
		}

		const id = decodeURIComponent( url.hash.slice( 1 ) );
		const target = link.closest( 'li' ) || link;

		if ( !links.has( id ) ) {
			links.set( id, [] );
		}

		links.get( id ).push( target );
	}

	return links;
}

function syncUrl( state ) {
	const url = new URL( window.location.href );
	const query = state.query.trim();

	setOrDelete( url.searchParams, 'q', query );
	setOrDelete( url.searchParams, 'license', state.tier === 'all' ? '' : state.tier );

	if ( url.href !== window.location.href ) {
		window.history.replaceState( window.history.state, '', url );
	}
}

function setOrDelete( searchParams, key, value ) {
	if ( value ) {
		searchParams.set( key, value );
	} else {
		searchParams.delete( key );
	}
}

function trackStuckState( tools, sentinel ) {
	let frame = null;
	const refresh = () => {
		frame = null;
		tools.classList.toggle( 'is-stuck', isStuck( tools, sentinel ) );
	};

	window.addEventListener( 'scroll', () => {
		frame = frame || window.requestAnimationFrame( refresh );
	}, { passive: true } );

	refresh();
}

/**
 * The toolbar is stuck when it sits lower than its natural place, which is right below the sentinel plus its top margin.
 */
function isStuck( tools, sentinel ) {
	const offset = tools.getBoundingClientRect().top - sentinel.getBoundingClientRect().top;

	return offset > parseFloat( getComputedStyle( tools ).marginTop ) + 1;
}

/**
 * The theme scrolls `#` links (the table of contents, heading links) to just below the site header. On the digest,
 * the sticky toolbar would cover the target, so this scrolls digest targets below the toolbar instead. A card title
 * brings its whole card into view.
 *
 * The theme skips clicks that are already handled, so the click listener runs in the capture phase. The theme also
 * scrolls on page load and on hash changes; the listeners below are added after its own, so they correct the position.
 *
 * On mobile, the table of contents is an overlay that locks the page scroll. Its own click handler runs after the
 * capture phase and restores the scroll position it saved when it opened, so the scroll starts once that is done.
 */
function handleHashNavigation( tools, contentRoot ) {
	const margin = 24;
	let userScrolled = false;

	const getTarget = hash => {
		let id;

		try {
			id = decodeURIComponent( hash.replace( /^#/, '' ) );
		} catch {
			return null;
		}

		const element = id && document.getElementById( id );
		const isInDigest = element && contentRoot.contains( element ) &&
			tools.compareDocumentPosition( element ) & Node.DOCUMENT_POSITION_FOLLOWING;

		return isInDigest ? element.closest( '.c-card' ) || element : null;
	};

	const scrollToTarget = target => {
		// The header part that stays on screen. `--header-height` also counts the bars above it at the top of the page.
		const header = document.querySelector( '.js-header' );
		const offset = ( header ? header.clientHeight : getHeaderHeight() ) + tools.offsetHeight + margin;

		window.scrollTo( {
			top: target.getBoundingClientRect().top + window.scrollY - offset,
			behavior: window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 'instant' : 'smooth'
		} );
	};

	const scrollToCurrentHash = () => {
		const target = getTarget( window.location.hash );

		if ( target ) {
			scrollToTarget( target );
		}
	};

	document.addEventListener( 'click', event => {
		// Leave modified clicks (open in a new tab or window) and non-primary buttons to the browser.
		if ( event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ) {
			return;
		}

		const link = event.target.closest( 'a[href^="#"]' );
		const target = link && !event.defaultPrevented && getTarget( link.getAttribute( 'href' ) );

		if ( !target ) {
			return;
		}

		event.preventDefault();
		history.pushState( true, '', link.getAttribute( 'href' ) );
		setTimeout( () => scrollToTarget( target ) );
	}, true );

	window.addEventListener( 'hashchange', scrollToCurrentHash );

	// Like the theme, do not jump on load once the user has started scrolling.
	window.addEventListener( 'wheel', () => {
		userScrolled = true;
	}, { once: true, passive: true } );

	if ( document.readyState === 'complete' ) {
		scrollToCurrentHash();
	} else {
		window.addEventListener( 'load', () => {
			if ( !userScrolled ) {
				scrollToCurrentHash();
			}
		}, { once: true } );
	}
}

function getHeaderHeight() {
	return parseFloat( getComputedStyle( document.documentElement ).getPropertyValue( '--header-height' ) ) || 0;
}

/**
 * Keeps `--feature-digest-tools-height` up to date, so anchor jumps land below the sticky toolbar.
 */
function trackToolbarHeight( tools ) {
	const observer = new ResizeObserver( () => {
		document.documentElement.style.setProperty( '--feature-digest-tools-height', `${ tools.offsetHeight }px` );
	} );

	observer.observe( tools );
}

function tokenize( query ) {
	return normalize( query ).split( /\s+/ ).filter( Boolean );
}

function matches( tokens, parts ) {
	if ( !tokens.length ) {
		return true;
	}

	const haystack = normalize( parts.join( ' ' ) );

	return tokens.every( token => findWordStarts( haystack, token ).length > 0 );
}

/**
 * Returns the indexes where `token` starts a word in `text`, so "table" finds "tables" but not "editable".
 */
function findWordStarts( text, token ) {
	const indexes = [];

	for ( let index = text.indexOf( token ); index !== -1; index = text.indexOf( token, index + 1 ) ) {
		if ( index === 0 || !/[\p{L}\p{N}]/u.test( text[ index - 1 ] ) ) {
			indexes.push( index );
		}
	}

	return indexes;
}

/**
 * Lowercases and strips diacritics, so "resume" finds "résumé".
 */
function normalize( text ) {
	return text.toLowerCase().normalize( 'NFD' ).replace( /\p{M}/gu, '' );
}

function getText( element ) {
	const clone = element.cloneNode( true );

	clone.querySelectorAll( NOISE_SELECTOR ).forEach( noise => noise.remove() );

	return clone.textContent.replace( /\s+/g, ' ' ).trim();
}

function isEditable( element ) {
	return element instanceof HTMLElement && (
		element.isContentEditable ||
		[ 'INPUT', 'TEXTAREA', 'SELECT' ].includes( element.tagName )
	);
}
