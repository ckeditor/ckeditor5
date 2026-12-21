/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module list/listconfig
 */

import { type ArrayOrItem } from '@ckeditor/ckeditor5-utils';

/**
 * The configuration of the {@link module:list/list~List list} feature
 * and the {@link module:list/legacylist~LegacyList legacy list} feature.
 *
 * ```ts
 * ClassicEditor
 * 	.create( {
 * 		list:  ... // The list feature configuration.
 * 	} )
 * 	.then( ... )
 * 	.catch( ... );
 * ```
 *
 * See {@link module:core/editor/editorconfig~EditorConfig all editor options}.
 *
 * @interface ListConfig
 */
export interface ListConfig {

	/**
	 * The configuration of the {@link module:list/listproperties~ListProperties} feature and the
	 * {@link module:list/legacylistproperties~LegacyListProperties legacy list properties} feature.
	 *
	 * Read more in {@link module:list/listconfig~ListPropertiesConfig}.
	 */
	properties?: ListPropertiesConfig;

	/**
	 * Allows multiple blocks in single list item.
	 *
	 * With this option enabled you can have block widgets, for example images or even tables, within a list item.
	 *
	 * **Note:** This is enabled by default.
	 *
	 * @default true
	 */
	multiBlock?: boolean;

	/**
	 * Enables list item marker formatting. Current list of integrated formatting plugins includes:
	 * * {@link module:list/listformatting/listitemfontfamilyintegration~ListItemFontFamilyIntegration Font family}
	 * * {@link module:list/listformatting/listitemfontsizeintegration~ListItemFontSizeIntegration Font size}
	 * * {@link module:list/listformatting/listitemfontcolorintegration~ListItemFontColorIntegration Font color}
	 * * {@link module:list/listformatting/listitemboldintegration~ListItemBoldIntegration Bold}
	 * * {@link module:list/listformatting/listitemitalicintegration~ListItemItalicIntegration Italic}
	 * * {@link module:list/listformatting/listitemheadingintegration~ListItemHeadingIntegration Heading}
	 *   (requires {@link #enableListItemMarkerFromFirstBlock})
	 *
	 * **Note:** This is enabled by default.
	 *
	 * @default true
	 */
	enableListItemMarkerFormatting?: boolean;

	/**
	 * When set to `true`, the marker of a bulleted or numbered list item that starts with a heading (or with a block
	 * that has a style from the style feature) is rendered by that block instead of the `<li>` element, so the marker
	 * looks like the block. Such `<li>` elements get the `ck-list-marker-from-first-block` class.
	 *
	 * ```ts
	 * ClassicEditor
	 * 	.create( {
	 * 		attachTo: document.querySelector( '#editor' ),
	 * 		list: {
	 * 			enableListItemMarkerFromFirstBlock: true
	 * 		}
	 * 	} )
	 * 	.then( ... )
	 * 	.catch( ... );
	 * ```
	 *
	 * **Note:** This option requires {@link #enableListItemMarkerFormatting} to be enabled. When it is enabled, custom
	 * `li::marker` styles no longer apply to such list items. Target `li.ck-list-marker-from-first-block > :first-child::marker` instead.
	 *
	 * @default false
	 */
	enableListItemMarkerFromFirstBlock?: boolean;

	/**
	 * When set to `true`, list items can be indented by more than one level relative to their parent.
	 * By default, the editor enforces that each nested list item is only one level deeper than its parent.
	 *
	 * ```ts
	 * ClassicEditor
	 * 	.create( editorElement, {
	 * 		list: {
	 * 			enableSkipLevelLists: true
	 * 		}
	 * 	} )
	 * 	.then( ... )
	 * 	.catch( ... );
	 * ```
	 *
	 * @default false
	 */
	enableSkipLevelLists?: boolean;
}

/**
 * The configuration of the {@link module:list/listproperties~ListProperties list properties} feature and the
 * {@link module:list/legacylistproperties~LegacyListProperties legacy list properties} feature.
 *
 * This configuration controls the individual list properties. For instance, it enables or disables specific editor commands
 * operating on lists ({@link module:list/listproperties/liststylecommand~ListStyleCommand `'listStyle'`},
 * {@link module:list/listproperties/liststartcommand~ListStartCommand `'listStart'`},
 * {@link module:list/listproperties/listreversedcommand~ListReversedCommand `'listReversed'`}, or on the legacy lists
 * {@link module:list/legacylistproperties/legacyliststylecommand~LegacyListStyleCommand `'listStyle'`},
 * {@link module:list/legacylistproperties/legacyliststartcommand~LegacyListStartCommand `'listStart'`},
 * {@link module:list/legacylistproperties/legacylistreversedcommand~LegacyListReversedCommand `'listReversed'`}), the look of the UI
 * (`'numberedList'` and `'bulletedList'` dropdowns), and the editor data pipeline (allowed HTML attributes).
 *
 * ```ts
 * ClassicEditor
 * 	.create( {
 * 		list: {
 * 			properties: {
 * 				styles: true,
 * 				startIndex: true,
 * 				reversed: true
 * 			}
 * 		}
 * 	} )
 * 	.then( ... )
 * 	.catch( ... );
 * ```
 */
export interface ListPropertiesConfig {

	/**
	 * When set, the list style feature will be enabled.
	 * It allows changing the `list-style-type` style or the `type` HTML attribute of a list.
	 *
	 * **Note**: Styling using the `type` HTML attribute is only available in
	 * {@link module:list/listproperties~ListProperties list properties}
	 * ({@link module:list/listconfig~ListPropertiesStyleConfig learn more}).
	 *
	 * @default true
	 */
	styles?: boolean | ListPropertiesStyleConfig | ArrayOrItem<ListPropertiesStyleListType>;

	/**
	 * When set, the list start index feature will be enabled. It allows changing the `start` HTML attribute of the numbered lists. As a
	 * result, it will be possible to specify the start value of the first item in an ordered list.
	 *
	 * **Note**: This configuration does not affect bulleted and to-do lists.
	 *
	 * @default false
	 */
	startIndex?: boolean;

	/**
	 * When set, the reversed list feature will be enabled. It allows changing the `reversed` HTML attribute of the numbered lists. As a
	 * result, it will be possible to make the list order descending instead of ascending.
	 *
	 * **Note**: This configuration does not affect bulleted and to-do lists.
	 *
	 * @default false
	 */
	reversed?: boolean;

	/**
	 * When set, a numbered list can continue the numbering of the previous numbered list, even if other content
	 * (paragraphs, tables, images, etc.) separates both lists. It adds the "Continue previous list" switch to the numbered
	 * list properties. A continued list stays linked with the previous list: when items are added to or removed from
	 * the previous list, the numbering of the continued list is updated automatically. In a paragraph after a list, the switch
	 * turns the paragraph into the first item of a new list that continues the previous list. A new list created right after
	 * objects (for example, a table or an image) continues the previous list automatically if only objects separate them.
	 *
	 * The previous list is the closest preceding list of the same type at the same indentation level. A nested list
	 * continues only a list nested in the same parent list item. With {@link module:list/listconfig~ListConfig#enableSkipLevelLists
	 * skip-level lists}, a list can start with a nested item after other content. Such a nested list continues the numbering
	 * as if the content before it was not there: it continues the last nested list in the last item of the previous list,
	 * or starts a new nested list in that item. The list that such a nested list starts (in its hidden first item)
	 * continues the numbering too. A reversed list continues the numbering of a reversed list.
	 *
	 * In the editor data, a continued list gets the `data-list-continue` attribute and the `start` attribute with the
	 * calculated start index, so its numbering stays correct also in applications that do not support linked lists:
	 *
	 * ```html
	 * <ol><li>One</li><li>Two</li></ol>
	 * <p>A paragraph between the lists.</p>
	 * <ol start="3" data-list-continue="true"><li>Three</li></ol>
	 * ```
	 *
	 * **Note**: This configuration requires {@link #startIndex} to be enabled. It does not affect bulleted and to-do lists.
	 *
	 * @default false
	 */
	continueNumbering?: boolean;
}

export interface ListPropertiesStyleConfig {

	/**
	 * Enable style feature for the given list type only.
	 *
	 * ```ts
	 * {
	 * 	list: {
	 * 		properties: {
	 * 			styles: {
	 * 				listTypes: 'numbered'
	 * 			}
	 *
	 * 			// ...
	 * 		}
	 * 	},
	 *
	 * 	// ...
	 * }
	 * ```
	 *
     *
	 * **Note**: This configuration works only with
	 * {@link module:list/listproperties~ListProperties list properties}.
	 *
	 * @default ['bulleted','numbered']
	 */
	listTypes?: ArrayOrItem<ListPropertiesStyleListType>;

	/**
	 * When set `true`, the list style feature will use the `type` attribute of `<ul>` and `<ol>` elements instead of the `list-style-type`
	 * style.
	 *
	 * ```ts
	 * {
	 * 	list: {
	 * 		properties: {
	 * 			styles: {
	 * 				useAttribute: true
	 * 			},
	 *
	 * 			// ...
	 * 		}
	 * 	},
	 *
	 * 	// ...
	 * }
	 * ```
	 *
	 * **Note**: Due to limitations of HTML, the "Decimal with leading zero" style is impossible to set using the `type` attribute.
	 *
	 * **Note**: This configuration works only with
	 * {@link module:list/listproperties~ListProperties list properties}.
	 *
	 * @default false
	 */
	useAttribute?: boolean;

	/**
	 * Defines which list styles should be available in the UI.
	 * Accepts a configuration object with numbered and bulleted styles.
	 *
	 * ```ts
	 * {
	 *   list: {
	 *     properties: {
	 *       styles: {
	 *         listStyleTypes: {
	 *           numbered: [ 'decimal', 'lower-roman', 'upper-roman' ],
	 *           bulleted: [ 'disc', 'circle' ]
	 *         }
	 *       }
	 *     }
	 *   }
	 * }
	 * ```
	 *
	 * When the `listTypes` configuration is set, `listStyleTypes` will only take effect for the enabled list types.
	 * For example, with the following configuration:
	 *
	 * ```ts
	 * {
	 *   list: {
	 *     properties: {
	 *       styles: {
	 *         listTypes: 'numbered',
	 *         listStyleTypes: {
	 *           numbered: [ 'decimal', 'lower-roman' ],
	 *           bulleted: [ 'disc', 'circle' ]
	 *         }
	 *       }
	 *     }
	 *   }
	 * }
	 * ```
	 *
	 * Only the numbered list styles will be available in the UI, as the `listTypes` property limits style selection to numbered lists only.
	 *
	 * **Note**: This configuration works only with
	 * {@link module:list/listproperties~ListProperties list properties}.
	 *
	 * @default `{
	 *   numbered: [ 'decimal', 'decimal-leading-zero', 'lower-roman', 'upper-roman', 'lower-latin', 'upper-latin' ],
	 *   bulleted: [ 'disc', 'circle', 'square' ]
	 * }`
	 */
	listStyleTypes?: ListStyleTypesConfig;
}

export interface ListStyleTypesConfig {
	numbered?: Array<NumberedListStyleType>;
	bulleted?: Array<BulletedListStyleType>;
}

export type ListPropertiesStyleListType = 'numbered' | 'bulleted';

export type NumberedListStyleType =
	| 'decimal'
	| 'decimal-leading-zero'
	| 'lower-roman'
	| 'upper-roman'
	| 'lower-latin'
	| 'upper-latin'
	| 'arabic-indic';

export type BulletedListStyleType =
	| 'disc'
	| 'circle'
	| 'square';
