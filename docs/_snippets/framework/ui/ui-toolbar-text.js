/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { ToolbarView, View, Locale } from 'ckeditor5';
import './ui-canvas.css';

const locale = new Locale();

const text = new View();
text.element = document.createElement( 'span' );
text.element.textContent = 'Toolbar text';

// A plain element inherits the font size of the page, so match the font size of the toolbar buttons.
text.element.style.fontSize = 'var(--ck-button-font-size)';

const toolbarText = new ToolbarView( locale );
toolbarText.items.add( text );
toolbarText.render();

document.querySelector( '.ui-toolbar-text' ).append( toolbarText.element );
