/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

// Lists a file that `lists-shared-file-and-token.cjs` lists too.
module.exports = {
	id: 'lists-shared-file',
	files: [ 'components/shared-file/shared-file.css' ],
	panels: [ { id: 'all', label: 'ListsSharedFile', tokens: [ { name: '--ck-a' } ] } ]
};
