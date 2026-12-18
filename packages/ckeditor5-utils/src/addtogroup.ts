/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module utils/addtogroup
 */

/**
 * Adds `item` to the array kept under `key` in `groups`. When `groups` has no array under `key` yet, the function creates one.
 *
 * ```ts
 * const groups = new Map<string, Array<number>>();
 *
 * addToGroup( groups, 'odd', 1 );
 * addToGroup( groups, 'even', 2 );
 * addToGroup( groups, 'odd', 3 );
 *
 * // Now `groups` holds `[ 1, 3 ]` under 'odd' and `[ 2 ]` under 'even'.
 * ```
 */
export function addToGroup<K, T>( groups: Map<K, Array<T>>, key: K, item: T ): void {
	const group = groups.get( key );

	if ( group ) {
		group.push( item );
	} else {
		groups.set( key, [ item ] );
	}
}
