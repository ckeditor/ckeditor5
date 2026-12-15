/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module typing/typingconfig
 */

import type { ModelElement, ModelText } from '@ckeditor/ckeditor5-engine';

/**
 * The configuration of the typing features. Used by the typing features in `@ckeditor/ckeditor5-typing` package.
 *
 * ```ts
 * ClassicEditor
 * 	.create( {
 * 		typing: ... // Typing feature options.
 * 	} )
 * 	.then( ... )
 * 	.catch( ... );
 * ```
 *
 * See {@link module:core/editor/editorconfig~EditorConfig all editor options}.
 */
export interface TypingConfig {

	/**
	 * The granularity of undo/redo for typing and deleting. The value `20` means (more or less) that a new undo step
	 * is created every 20 characters are inserted or deleted.
	 *
	 * @default 20
	 */
	undoStep?: number;

	/**
	 * The configuration of the {@link module:typing/texttransformation~TextTransformation} feature.
	 *
	 * Read more in {@link module:typing/typingconfig~TextTransformationConfig}.
	 */
	transformations?: TextTransformationConfig;

	/**
	 * The configuration of the {@link module:typing/autocapitalization~AutoCapitalization} feature.
	 *
	 * Read more in {@link module:typing/typingconfig~AutoCapitalizationConfig}.
	 */
	autoCapitalization?: AutoCapitalizationConfig;
}

/**
 * The configuration of the {@link module:typing/autocapitalization~AutoCapitalization automatic capitalization} feature.
 *
 * ```ts
 * ClassicEditor
 * 	.create( {
 * 		typing: {
 * 			autoCapitalization: {
 * 				afterSoftBreak: true,
 * 				exceptions: [ 'contentTableCells' ]
 * 			}
 * 		}
 * 	} )
 * 	.then( ... )
 * 	.catch( ... );
 * ```
 */
export interface AutoCapitalizationConfig {

	/**
	 * Whether to capitalize the first word of a line that starts after a soft break (<kbd>Shift</kbd>+<kbd>Enter</kbd>).
	 *
	 * It is off by default because a soft break often continues a sentence on a new line.
	 *
	 * @default false
	 */
	afterSoftBreak?: boolean;

	/**
	 * The cases in which the first word stays as typed, in addition to code blocks, inline code, and the other words that the feature
	 * never changes.
	 *
	 * Each item is either the name of a built-in exception or a callback:
	 *
	 * * `'contentTableCells'` &ndash; The cells of content tables. Cells of layout tables, and image captions and other nested
	 * editable fields inside cells, follow the general rule.
	 * * A {@link module:typing/typingconfig~AutoCapitalizationExceptionCallback callback} that returns `true` for a word
	 * that should stay as typed.
	 *
	 * ```ts
	 * exceptions: [
	 * 	'contentTableCells',
	 * 	( { block } ) => block.name.startsWith( 'heading' )
	 * ]
	 * ```
	 *
	 * @default []
	 */
	exceptions?: Array<AutoCapitalizationExceptionName | AutoCapitalizationExceptionCallback>;
}

/**
 * The name of a built-in exception of the {@link module:typing/typingconfig~AutoCapitalizationConfig#exceptions
 * `typing.autoCapitalization.exceptions`} option.
 */
export type AutoCapitalizationExceptionName = 'contentTableCells';

/**
 * A callback of the {@link module:typing/typingconfig~AutoCapitalizationConfig#exceptions `typing.autoCapitalization.exceptions`}
 * option. It returns `true` if the word should stay as typed.
 *
 * The feature calls it when the user finishes the word, and only for a word that it would capitalize otherwise. The callback
 * must be synchronous and must not change the model.
 */
export type AutoCapitalizationExceptionCallback = ( data: AutoCapitalizationExceptionData ) => boolean;

/**
 * The data passed to an {@link module:typing/typingconfig~AutoCapitalizationExceptionCallback exception callback}.
 */
export interface AutoCapitalizationExceptionData {

	/**
	 * The element that directly contains the word, for example, a paragraph, a heading, or a caption.
	 */
	block: ModelElement;

	/**
	 * The text node that contains the first letter of the word. Use it to check the attributes of the letter.
	 */
	textNode: ModelText;

	/**
	 * The word: the text from the first letter up to the first whitespace or inline element. It does not contain the opening
	 * punctuation before the letter, but it contains the punctuation after the word, for example, `npm,`.
	 */
	word: string;
}

/**
 * The configuration of the text transformation feature.
 *
 * ```ts
 * ClassicEditor
 * 	.create( {
 * 		typing: {
 * 			transformations: ... // Text transformation feature options.
 * 		}
 * 	} )
 * 	.then( ... )
 * 	.catch( ... );
 * ```
 *
 * By default, the feature comes pre-configured
 * (via {@link module:typing/typingconfig~TextTransformationConfig#include `config.typing.transformations.include`}) with the
 * following groups of transformations:
 *
 * * Typography (group name: `typography`)
 *   - `ellipsis`: transforms `...` to `…`
 *   - `enDash`: transforms ` -- ` to ` – `
 *   - `emDash`: transforms ` --- ` to ` — `
 * * Quotations (group name: `quotes`)
 *   - `quotesPrimary`: transforms `"Foo bar"` to `“Foo bar”`
 *   - `quotesSecondary`: transforms `'Foo bar'` to `‘Foo bar’`
 * * Symbols (group name: `symbols`)
 *   - `trademark`: transforms `(tm)` to `™`
 *   - `registeredTrademark`: transforms `(r)` to `®`
 *   - `copyright`: transforms `(c)` to `©`
 * * Mathematical (group name: `mathematical`)
 *   - `oneHalf`: transforms `1/2` to: `½`
 *   - `oneThird`: transforms `1/3` to: `⅓`
 *   - `twoThirds`: transforms `2/3` to: `⅔`
 *   - `oneForth`: transforms `1/4` to: `¼`
 *   - `threeQuarters`: transforms `3/4` to: `¾`
 *   - `lessThanOrEqual`: transforms `<=` to: `≤`
 *   - `greaterThanOrEqual`: transforms `>=` to: `≥`
 *   - `notEqual`: transforms `!=` to: `≠`
 *   - `arrowLeft`: transforms `<-` to: `←`
 *   - `arrowRight`: transforms `->` to: `→`
 * * Emoticons (group name: `emoticons`)
 *   - `slightlySmilingFace`: transforms `:)` to `🙂`
 *   - `slightlyFrowningFace`: transforms `:(` to `🙁`
 *   - `grinning`: transforms `:D` to `😀`
 *   - `openMouth`: transforms `:O` to `😮`
 *   - `wink`: transforms `;)` to `😉`
 *   - `stuckOutTongue`: transforms `:P` to `😛`
 *   - `confused`: transforms `:/` to `😕`
 *   - `confusedBackslash`: transforms `:\` to `😕`
 *   - `neutralFace`: transforms `:|` to `😐`
 *   - `sunglasses`: transforms `8)` to `😎`
 *   - `kissing`: transforms `:*` to `😗`
 *   - `cry`: transforms `:'(` to `😢`
 *   - `crySemicolon`: transforms `;(` to `😢`
 *   - `joy`: transforms `:')` to `😂`
 *   - `laughing`: transforms `XD` to `😆`
 *   - `stuckOutTongueWinkingEye`: transforms `XP` to `😜`
 *   - `sob`: transforms `T_T` to `😭`
 *   - `expressionless`: transforms `-_-` to `😑`
 *   - `dizzyFace`: transforms `x_x` to `😵`
 *   - `smileCat`: transforms `:3` to `😸`
 *   - `heart`: transforms `<3` to `❤️`
 *   - `brokenHeart`: transforms `</3` to `💔`
 *   - `angry`: transforms `>:(` to `😠`
 *   - `anguished`: transforms `D:` to `😧`
 *   - `zanyFace`: transforms `:^D` to `🤪`
 *   - `victoryHand`: transforms `:v` to `✌️`
 *   - `grin`: transforms `=D` to `😁`
 *   - `tiredFace`: transforms `8(` to `😫`
 * * Misc:
 *   - `quotesPrimaryEnGb`: transforms `'Foo bar'` to `‘Foo bar’`
 *   - `quotesSecondaryEnGb`: transforms `"Foo bar"` to `“Foo bar”`
 *   - `quotesPrimaryPl`: transforms `"Foo bar"` to `„Foo bar”`
 *   - `quotesSecondaryPl`:  transforms `'Foo bar'` to `‚Foo bar’`
 *
 * An emoticon is transformed only when it is typed at the beginning of a line, after a whitespace, or right after an inline element
 * (such as an inline image), and then followed by a space.
 * Punctuation marks (`.`, `,`, `:`, `;`, `!`, `?`, or `…`) can come before this space, for example `:). `.
 * Emoticons are case-sensitive.
 *
 * In order to load additional transformations, use the
 * {@link module:typing/typingconfig~TextTransformationConfig#extra `transformations.extra` option}.
 *
 * In order to narrow down the list of transformations, use the
 * {@link module:typing/typingconfig~TextTransformationConfig#remove `transformations.remove` option}.
 *
 * In order to completely override the supported transformations, use the
 * {@link module:typing/typingconfig~TextTransformationConfig#include `transformations.include` option}.
 *
 * Examples:
 *
 * ```ts
 * const transformationsConfig = {
 * 	include: [
 * 		// Use only the 'quotes' and 'typography' groups.
 * 		'quotes',
 * 		'typography',
 *
 * 		// Plus, some custom transformation.
 * 		{ from: 'CKE', to: 'CKEditor' }
 * 	]
 * };
 *
 * const transformationsConfig = {
 * 	// Remove the 'ellipsis' transformation loaded by the 'typography' group.
 * 	remove: [ 'ellipsis' ]
 * }
 *
 * const transformationsConfig = {
 * 	// Disable the 'emoticons' group that is enabled by default.
 * 	remove: [ 'emoticons' ]
 * };
 * ```
 */
export interface TextTransformationConfig {

	/**
	 * The standard list of text transformations supported by the editor. By default it comes pre-configured with a couple dozen of them
	 * (see {@link module:typing/typingconfig~TextTransformationConfig} for the full list). You can override this list completely
	 * by setting this option or use the other two options
	 * ({@link module:typing/typingconfig~TextTransformationConfig#extra `transformations.extra`},
	 * {@link module:typing/typingconfig~TextTransformationConfig#remove `transformations.remove`}) to fine-tune the default list.
	 */
	include: Array<TextTypingTransformationDescription | string>;

	/**
	 * Additional text transformations that are added to the transformations defined in
	 * {@link module:typing/typingconfig~TextTransformationConfig#include `transformations.include`}.
	 *
	 * ```ts
	 * const transformationsConfig = {
	 * 	extra: [
	 * 		{ from: 'CKE', to: 'CKEditor' }
	 * 	]
	 * };
	 * ```
	 */
	extra?: Array<TextTypingTransformationDescription | string>;

	/**
	 * The text transformation names that are removed from transformations defined in
	 * {@link module:typing/typingconfig~TextTransformationConfig#include `transformations.include`} or
	 * {@link module:typing/typingconfig~TextTransformationConfig#extra `transformations.extra`}.
	 *
	 * ```ts
	 * const transformationsConfig = {
	 * 	remove: [
	 * 		'ellipsis',    // Remove only 'ellipsis' from the 'typography' group.
	 * 		'mathematical' // Remove all transformations from the 'mathematical' group.
	 * 	]
	 * }
	 * ```
	 */
	remove?: Array<TextTypingTransformationDescription | string>;
}

/**
 * The text transformation definition object. It describes what should be replaced with what.
 *
 * The input value (`from`) can be passed either as a string or as a regular expression.
 *
 * * If a string is passed, it will be simply checked if the end of the input matches it.
 * * If a regular expression is passed, its entire length must be covered with capturing groups (e.g. `/(foo)(bar)$/`).
 * Also, since it is compared against the end of the input, it has to end with  `$` to be correctly matched.
 * See examples below.
 *
 * The output value (`to`) can be passed as a string, as an array or as a function.
 *
 * * If a string is passed, it will be used as a replacement value as-is. Note that a string output value can be used only if
 * the input value is a string, too.
 * * If an array is passed, it has to have the same number of elements as there are capturing groups in the input value regular expression.
 * Each capture group will be replaced with a corresponding string from the passed array. If a given capturing group should not be replaced,
 * use `null` instead of passing a string.
 * * If a function is used, it should return an array as described above. The function is passed one parameter &ndash; an array with matches
 * by the regular expression. See the examples below.
 *
 * A simple string-to-string replacement:
 *
 * ```ts
 * { from: '(c)', to: '©' }
 * ```
 *
 * Change quote styles using a regular expression. Note how all the parts are in separate capturing groups and the space at the beginning
 * and the text inside quotes are not replaced (`null` passed as the first and the third value in the `to` parameter):
 *
 * ```ts
 * {
 * 	from: /(^|\s)(")([^"]*)(")$/,
 * 	to: [ null, '“', null, '”' ]
 * }
 * ```
 *
 * Automatic uppercase after a dot using a callback:
 *
 * ```ts
 * {
 * 	from: /(\. )([a-z])$/,
 * 	to: matches => [ null, matches[ 1 ].toUpperCase() ]
 * }
 * ```
 */
export interface TextTypingTransformationDescription {

	/**
	 * The string or regular expression to transform.
	 */
	from: string | RegExp;

	/**
	 * The text to transform compatible with `String.replace()`.
	 */
	to: string | Array<string | null> | ( ( matches: Array<string> ) => Array<string | null> );
}
