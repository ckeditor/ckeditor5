---
category: features
menu-title: Automatic text transformation
meta-title: Automatic text transformation (autocorrect) | CKEditor 5 Documentation
modified_at: 2026-12-03
---

# Automatic text transformation (autocorrect)

The text transformation feature enables autocorrection. It automatically changes predefined text fragments into their improved forms. The automatic capitalization feature changes the first letter of a new list item or another text block to uppercase.

## Demo

Type snippets such as `(c)`, `3/4`, `!=`, `---`, `"foo"` into the editor below and see how they get transformed into their typographically nicer forms. Text emoticons such as `:)` followed by a space change into emoji. You can see the complete list of predefined transformations in the {@link module:typing/typingconfig~TextTransformationConfig} documentation.

The demo also uses the [automatic capitalization](#automatic-capitalization) feature. Start a new list item or another empty block, type a lowercase word, and then type a space or press <kbd>Enter</kbd>. The first letter of the word becomes uppercase. This also applies to the snippets above: typing `"foo"` and a space in an empty block gives `“Foo”`.

{@snippet features/text-transformation}

<snippet-footer>
	This demo presents a limited set of features. Visit the {@link examples/builds/full-featured-editor feature-rich editor example} to see more in action.
</snippet-footer>

## Additional feature information

Here are some examples of snippets changed by the text transformation feature:

<table style="width: unset">
	<thead>
		<tr>
		<th>From</th>
		<th>To</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td>(tm)</td>
			<td>™</td>
		</tr>
		<tr>
			<td>1/2</td>
			<td>½</td>
		</tr>
		<tr>
			<td>-&gt;</td>
			<td>→</td>
		</tr>
		<tr>
			<td>--</td>
			<td>–</td>
		</tr>
		<tr>
			<td>"foo"</td>
			<td>“foo”</td>
		</tr>
	</tbody>
</table>

This feature comes pre-configured with a set of the most popular transformations. You can, however, remove existing ones or add your own autocorrect entries.

While most often this feature is used to insert special characters that are not present on your keyboard, you can also use it to achieve other goals. For instance, you can improve the users' productivity by configuring it to expand some abbreviations (like team or company names) into their full forms.

You may find interesting details and usage examples in the [Automatic text transformation in CKEditor&nbsp;5](https://ckeditor.com/blog/feature-of-the-month-automatic-text-transformation-in-ckeditor-5/) blog post after reading this guide.

## Installation

After {@link getting-started/integrations-cdn/quick-start installing the editor}, add the feature to your plugin list and toolbar configuration:

<code-switcher>
```js
import { ClassicEditor, TextTransformation } from 'ckeditor5';

ClassicEditor
	.create( {
		licenseKey: '<YOUR_LICENSE_KEY>', // Or 'GPL'.
		plugins: [ TextTransformation, /* ... */ ],
		typing: {
			// Configuration.
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```
</code-switcher>

## Configuring transformations

This feature comes pre-configured with a set of transformations. You can find the list of them in the {@link module:typing/typingconfig~TextTransformationConfig} documentation.

By using the options defined below you can extend, limit, or override this list:

* {@link module:typing/typingconfig~TextTransformationConfig#include `typing.transformations.include`} &ndash; Overrides the default configuration. When overriding the default configuration you can reuse the predefined transformations (by using their names that you can find in the {@link module:typing/typingconfig~TextTransformationConfig} documentation) and write custom transformations.
* {@link module:typing/typingconfig~TextTransformationConfig#remove `typing.transformations.remove`} &ndash; Removes predefined transformations.
* {@link module:typing/typingconfig~TextTransformationConfig#extra `typing.transformations.extra`} &ndash; Adds your custom transformations to the predefined ones.

### Example: Using `transformations.include`

For instance, to use the transformations from the "quotes" and "typography" groups and to turn `CKE` into `CKEditor`, you can use the `transformations.include` property like this:

```js
ClassicEditor
	.create( {
		// ... Other configuration options ...
		typing: {
			transformations: {
				include: [
					// Use only the 'quotes' and 'typography' groups.
					'quotes',
					'typography',

					// Plus some custom transformation.
					{ from: 'CKE', to: 'CKEditor' }
				],
			}
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

### Example: Using `transformations.remove` and `extra`

Another example, removing some transformations and adding some extra ones:

```js
ClassicEditor
	.create( {
		// ... Other configuration options ...
		typing: {
			transformations: {
				remove: [
					// Do not use the transformations from the
					// 'symbols' and 'quotes' groups.
					'symbols',
					'quotes',

					// As well as the following transformations.
					'arrowLeft',
					'arrowRight'
				],

				extra: [
					// Add some custom transformations, for example, for emojis.
					{ from: ':+1:', to: '👍' },
					{ from: ':tada:', to: '🎉' },

					// You can also define patterns using regular expressions.
					// Note: The pattern must end with `$` and all its fragments must be wrapped
					// with capturing groups.
					// The following rule replaces ` "foo"` with ` «foo»`.
					{
						from: /(^|\s)(")([^"]*)(")$/,
						to: [ null, '«', null, '»' ]
					},

					// Finally, you can define `to` as a callback.
					// This (naive) rule will auto-capitalize the first word after a period, question mark, or an exclamation mark.
					{
						from: /([.?!] )([a-z])$/,
						to: matches => [ null, matches[ 1 ].toUpperCase() ]
					}
				],
			}
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

You can read more about the format of transformation rules in {@link module:typing/typingconfig~TextTypingTransformationDescription}.

The last rule capitalizes words after a sentence ends. To capitalize the first word of a list item or another text block, use the [automatic capitalization](#automatic-capitalization) feature. The rule and the feature never change the same letter.

You can test these custom rules in the demo. Try typing `:+1:` or `:tada:` and see how the text gets transformed into emojis. You can also write some sentences to test how the editor capitalizes words after a period, a quotation mark, or an exclamation mark.

{@snippet features/text-transformation-extended}

### Example: Disabling emoticons

The `emoticons` group transforms text emoticons such as `:)` or `<3` into emoji. This group is enabled by default. To disable it, add `emoticons` to the `transformations.remove` property:

```js
ClassicEditor
	.create( {
		// ... Other configuration options ...
		typing: {
			transformations: {
				remove: [ 'emoticons' ]
			}
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

You can also disable individual emoticons by their names, for example `remove: [ 'sunglasses', 'anguished' ]`.

Here are some examples of emoticons from this group:

<table style="width: unset">
	<thead>
		<tr>
			<th>From</th>
			<th>To</th>
			<th>Name</th>
		</tr>
	</thead>
	<tbody>
		<tr>
			<td><code>:)</code></td>
			<td>🙂</td>
			<td><code>slightlySmilingFace</code></td>
		</tr>
		<tr>
			<td><code>;)</code></td>
			<td>😉</td>
			<td><code>wink</code></td>
		</tr>
		<tr>
			<td><code>:D</code></td>
			<td>😀</td>
			<td><code>grinning</code></td>
		</tr>
		<tr>
			<td><code>XD</code></td>
			<td>😆</td>
			<td><code>laughing</code></td>
		</tr>
		<tr>
			<td><code>&lt;3</code></td>
			<td>❤️</td>
			<td><code>heart</code></td>
		</tr>
	</tbody>
</table>

You can find the complete list of emoticons and their names in the {@link module:typing/typingconfig~TextTransformationConfig} documentation.

To avoid unwanted transformations, an emoticon is transformed only when:

* It is typed at the beginning of a line, after a whitespace, or right after an inline element, such as an inline image.
* It is followed by a space. You can type punctuation marks before the space: `.`, `,`, `:`, `;`, `!`, `?`, or `…`. For example, typing `:).` and a space gives `🙂.`.
* Its letters have the exact case. For example, `:D` and `XD` are transformed, but `:d` and `xd` are not.

This way, fragments such as `https:/`, `1:3`, `ratio8)`, or `:Docs` stay untouched. However, some regular text may still match these rules. For example, typing `Plan D:` and a space gives `Plan 😧`, and typing `Windows XP.` and a space gives `Windows 😜.`. You can disable the affected emoticons with the `transformations.remove` option. As with other transformations, you can press <kbd>Backspace</kbd> right after the transformation to revert it.

## Automatic capitalization

The {@link module:typing/autocapitalization~AutoCapitalization} plugin capitalizes the first letter of an empty text block when the user types a lowercase word in it and finishes the word. For example, typing `apple` and a space in a new list item gives `Apple`. Word processors, such as Microsoft Word and Google Docs, have a similar feature.

The feature works in paragraphs, headings, list items, block quotes, table cells, and image captions. The user finishes the word by typing a space, pressing <kbd>Enter</kbd> or <kbd>Shift</kbd>+<kbd>Enter</kbd>, or moving the caret to another block. Clicking outside the editor does not finish the word, and the word stays as typed.

Opening punctuation before the letter is allowed. For example, `(apple` gives `(Apple`, and `¿qué tal?` gives `¿Qué tal?`. A space between the punctuation and the word, as in `« bonjour`, leaves the word unchanged. The feature uses the {@link getting-started/setup/ui-language#setting-the-language-of-the-content content language}, or the language of the text set with the {@link features/language text part language} feature, so in Turkish, `i` becomes `İ`.

The feature does not change:

* Words that contain an uppercase letter, such as `iPhone` or `NASA`.
* URLs and email addresses, such as `https://example.com`, `www.example.com`, or `john@example.com`.
* List markers typed by hand: a single letter followed by `)` or `.`, such as `a)` or `b.`.
* Letters that do not get a capital at the start of a sentence: Georgian letters, letters that belong to no script, such as the micro sign `µ`, and letters without a single uppercase form, such as `ß`.
* Content that the user did not type: pasted, dropped, or inserted content, content changed by undo or redo, and changes made by other users in real-time collaboration.
* Code blocks and inline code.
* Words that do not start the block, for example, after an inline image, a space, or a digit.
* Words that are inserted or replaced as a whole, for example, by a text transformation rule that changes `teh` into `the`, by the autocorrection of the operating system, or by a word picked from the keyboard suggestions.

Other words with punctuation are capitalized like any other word. For example, `e.g.` gives `E.g.`, and `example.com` gives `Example.com`, because a domain without `https://` or `www.` looks like a regular word.

The capitalization is a separate undo step. To revert it, press <kbd>Ctrl</kbd>+<kbd>Z</kbd> (<kbd>Cmd</kbd>+<kbd>Z</kbd> on macOS), or press <kbd>Backspace</kbd> right after the space.

### Installation

The automatic capitalization feature is not loaded by default. Add the plugin to your plugin list:

<code-switcher>
```js
import { ClassicEditor, AutoCapitalization } from 'ckeditor5';

ClassicEditor
	.create( {
		licenseKey: '<YOUR_LICENSE_KEY>', // Or 'GPL'.
		plugins: [ AutoCapitalization, /* ... */ ],
		typing: {
			autoCapitalization: {
				// Configuration.
			}
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```
</code-switcher>

### Configuration

You can change the default behavior with the following options:

* {@link module:typing/typingconfig~AutoCapitalizationConfig#afterSoftBreak `typing.autoCapitalization.afterSoftBreak`} &ndash; Also capitalizes the first word after a soft break (<kbd>Shift</kbd>+<kbd>Enter</kbd>). It is useful for addresses and poems, or when your integration maps <kbd>Enter</kbd> to a soft break. The default value is `false`, because a soft break often continues a sentence on a new line.
* {@link module:typing/typingconfig~AutoCapitalizationConfig#exceptions `typing.autoCapitalization.exceptions`} &ndash; The cases in which the first word stays as typed, in addition to the words listed above. The default value is an empty array. Each item is one of the following:
	* `'contentTableCells'` &ndash; The cells of content tables. Tables often hold data, such as codes, units, or identifiers, that should stay lowercase. Cells of {@link features/layout-tables layout tables}, and image captions inside cells, follow the general rule.
	* A {@link module:typing/typingconfig~AutoCapitalizationExceptionCallback callback} that returns `true` for a word that should stay as typed. The feature calls it when the user finishes the word, with the block, the text node of the first letter, and the word itself. The word does not contain the opening punctuation before it, but it contains the punctuation after it, for example, `npm,`.

```js
ClassicEditor
	.create( {
		// ... Other configuration options ...
		typing: {
			autoCapitalization: {
				afterSoftBreak: true,
				exceptions: [
					'contentTableCells',
					// Leave the first word of headings as typed.
					( { block } ) => block.name.startsWith( 'heading' )
				]
			}
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

## Related features

In addition to enabling automatic text transformations, you may want to check the following productivity features:

* {@link features/autoformat Autoformatting} &ndash; Quickly apply formatting to the content you are writing.
* {@link features/link#autolink-feature Autolink} &ndash; Turns the links and email addresses typed or pasted into the editor into active URLs.
* {@link features/slash-commands Slash commands} &ndash; Execute a predefined command by writing its name or alias directly in the editor.
* {@link features/mentions Mentions} &ndash; Brings support for smart autocompletion.
* {@link features/emoji Emoji} &ndash; Insert emoji from the toolbar or while typing, after the `:` marker.

## Contribute

The source code of the feature is available on GitHub at [https://github.com/ckeditor/ckeditor5/tree/master/packages/ckeditor5-typing](https://github.com/ckeditor/ckeditor5/tree/master/packages/ckeditor5-typing).
