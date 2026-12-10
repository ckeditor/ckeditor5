/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

// Umberto calls an `{@exec …}` module without arguments, so each token panel has its own module.
const { renderComponentTokenPanel } = require( '../build-component-token-panel.cjs' );

module.exports = () => renderComponentTokenPanel( 'other-components', 'responsive-form' );
