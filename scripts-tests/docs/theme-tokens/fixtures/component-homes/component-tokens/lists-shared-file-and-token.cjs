/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

// Lists the shared file and a file with a token that `declares-shared-token.cjs` declares too.
module.exports = {
	id: 'lists-shared-file-and-token',
	files: [ 'components/shared-file/shared-file.css', 'components/shared-token-first.css' ],
	panels: [ { id: 'all', label: 'ListsSharedFileAndToken', tokens: [ { name: '--ck-a' }, { name: '--ck-shared' } ] } ]
};
