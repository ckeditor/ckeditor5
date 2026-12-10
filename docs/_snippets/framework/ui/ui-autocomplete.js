/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import {
	AutocompleteView,
	ButtonView,
	ListItemView,
	ListView,
	Locale
} from 'ckeditor5';
import './ui-canvas.css';

const locale = new Locale();

const filteredView = new ListView( locale );
const fruits = [ 'Apple', 'Banana', 'Cherry', 'Grape', 'Orange' ];

for ( const fruit of fruits ) {
	const item = new ListItemView( locale );
	const button = new ButtonView( locale );

	button.set( { label: fruit, withText: true } );
	button.on( 'execute', () => filteredView.fire( 'execute', { value: fruit } ) );
	item.children.add( button );
	filteredView.items.add( item );
}

// Shows the items whose label matches the query and returns the numbers that the search displays.
filteredView.filter = regExp => {
	let resultsCount = 0;

	for ( const item of filteredView.items ) {
		const button = item.children.first;

		// The search passes a global regular expression, so use `match()`, which does not keep the position of the last match.
		item.isVisible = !regExp || button.label.match( regExp ) !== null;
		resultsCount += item.isVisible ? 1 : 0;
	}

	return { resultsCount, totalItemsCount: filteredView.items.length };
};

const autocompleteView = new AutocompleteView( locale, {
	filteredView,
	queryView: {
		label: 'Fruit'
	}
} );

autocompleteView.render();

document.querySelector( '.ui-autocomplete' ).append( autocompleteView.element );
