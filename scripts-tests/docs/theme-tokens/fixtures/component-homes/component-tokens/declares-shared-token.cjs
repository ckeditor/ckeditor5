/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

// Declares a token that `lists-shared-file-and-token.cjs` declares too.
module.exports = {
	id: 'declares-shared-token',
	files: [ 'components/shared-token-second.css' ],
	panels: [ { id: 'all', label: 'DeclaresSharedToken', tokens: [ { name: '--ck-shared' }, { name: '--ck-d' } ] } ]
};
