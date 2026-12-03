/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

// The styles and the script of the token panels. A page with panels inserts it once, before the first panel.
const { renderComponentTokenPanelAssets } = require( '../build-component-token-panel.cjs' );

module.exports = () => renderComponentTokenPanelAssets();
