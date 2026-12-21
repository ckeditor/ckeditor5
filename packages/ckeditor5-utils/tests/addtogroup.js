/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, expect, it } from 'vitest';
import { addToGroup } from '../src/addtogroup.js';

describe( 'utils', () => {
	describe( 'addToGroup()', () => {
		it( 'should add the item to the array under the key, and create the array when the key has none', () => {
			const groups = new Map();

			addToGroup( groups, 'a', 1 );
			addToGroup( groups, 'b', 2 );
			addToGroup( groups, 'a', 3 );

			expect( [ ...groups ] ).toEqual( [ [ 'a', [ 1, 3 ] ], [ 'b', [ 2 ] ] ] );
		} );

		it( 'should accept keys of any type', () => {
			const groups = new Map();
			const key = {};

			addToGroup( groups, key, 1 );
			addToGroup( groups, key, 2 );

			expect( groups.get( key ) ).toEqual( [ 1, 2 ] );
		} );
	} );
} );
