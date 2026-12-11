---
category: features
meta-title: Code blocks | CKEditor 5 Documentation
---

# Code blocks

The code block feature lets you insert and edit blocks of pre-formatted code. It is perfect for presenting programming-related content in an attractive, easy-to-read form.

## Demo

Use the code block toolbar button {@icon @ckeditor/ckeditor5-icons/theme/icons/code-block.svg Insert code block} and the type dropdown to insert a desired code block. Alternatively, start a line with a backtick, and the {@link features/autoformat autoformatting feature} will format it as a code block. To add a paragraph under a code block, simply press <kbd>Enter</kbd> three times.

{@snippet features/code-block}

<snippet-footer>
	This demo presents a limited set of features. Visit the {@link examples/builds/full-featured-editor feature-rich editor example} to see more in action.
</snippet-footer>

Each code block has a [specific programming language assigned](#configuring-code-block-languages) (like "Java" or "CSS"; this is configurable) and supports basic editing tools, for instance, [changing the line indentation](#changing-line-indentation) using the keyboard.

## Installation

After {@link getting-started/integrations-cdn/quick-start installing the editor}, add the feature to your plugin list and toolbar configuration:

<code-switcher>
```js
import { ClassicEditor, CodeBlock } from 'ckeditor5';

ClassicEditor
	.create( {
		licenseKey: '<YOUR_LICENSE_KEY>', // Or 'GPL'.
		plugins: [ CodeBlock, /* ... */ ],
		toolbar: [ 'codeBlock', /* ... */ ]
		codeBlock: {
			// Configuration.
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```
</code-switcher>

## Configuring code block languages

Each code block can be assigned a programming language. The language of the code block is represented as a CSS class of the `<code>` element, both when editing and in the editor data:

```html
<pre><code class="language-javascript">window.alert( 'Hello world!' )</code></pre>
```

It is possible to configure which languages are available to the users. You can use the {@link module:code-block/codeblockconfig~CodeBlockConfig#languages `codeBlock.languages`} configuration and define your own languages. For example, the following editor supports only two languages (CSS and HTML):

```js
ClassicEditor
	.create( {
		// ... Other configuration options ...
		codeBlock: {
			languages: [
				{ language: 'css', label: 'CSS' },
				{ language: 'html', label: 'HTML' }
			]
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

{@snippet features/code-block-custom-languages}

By default, the CSS class of the `<code>` element in the data and editing is generated using the `language` property (prefixed with "language-"). You can customize it by specifying an optional `class` property. You can set **multiple classes** but **only the first one** will be used as defining language class:

```js
ClassicEditor
	.create( {
		// ... Other configuration options ...
		codeBlock: {
			languages: [
				// Do not render the CSS class for the plain text code blocks.
				{ language: 'plaintext', label: 'Plain text', class: '' },

				// Use the "php-code" class for PHP code blocks.
				{ language: 'php', label: 'PHP', class: 'php-code' },

				// Use the "js" class for JavaScript code blocks.
				// Note that only the first ("js") class will determine the language of the block when loading data.
				{ language: 'javascript', label: 'JavaScript', class: 'js javascript js-code' },

				// Python code blocks will have the default "language-python" CSS class.
				{ language: 'python', label: 'Python' }
			]
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

<info-box>
	The first language defined in the configuration is considered the default one. This means it will be applied to code blocks loaded from the data that have no CSS `class` specified (or no `class` matching the {@link module:code-block/codeblockconfig~CodeBlockConfig#languages configuration}). It will also be used when creating new code blocks using the toolbar button. By default, it is "Plain text" (the `language-plaintext` CSS class).
</info-box>

### Integration with code highlighters

Although live code block highlighting ***is impossible when editing*** in CKEditor&nbsp;5 ([learn more](https://github.com/ckeditor/ckeditor5/issues/436#issuecomment-548399675)), the content can be highlighted when displayed in the frontend (for example, in blog posts or website content).

The code language {@link module:code-block/codeblockconfig~CodeBlockConfig#languages configuration} helps to integrate with external code highlighters (for example, [highlight.js](https://highlightjs.org/) or [Prism](https://prismjs.com/)). Refer to the documentation of the highlighter of your choice and make sure the CSS classes configured in `codeBlock.languages` correspond with the code syntax autodetection feature of the highlighter.

## Copying code blocks

Each code block has a copy button {@icon @ckeditor/ckeditor5-icons/theme/icons/copy.svg Copy code} next to its language label. The label and the button show when you hover the code block or place the selection in it. Click the button to copy the plain text of the entire code block to the clipboard, with its indentation and line breaks. After copying, the button shows a check mark for a moment. Inline elements of other features, for example, merge fields, are copied the same way as with <kbd>Ctrl</kbd>+<kbd>C</kbd>. Features that change the content copied with <kbd>Ctrl</kbd>+<kbd>C</kbd>, for example, track changes that accept suggestions in the copied content, do not change the text copied with the button. The button works both when editing and in the read-only mode. In the read-only mode, you can also reach it with the <kbd>Tab</kbd> key and press it with <kbd>Enter</kbd> or <kbd>Space</kbd>. The <kbd>Tab</kbd> key reaches the buttons only when the whole editor is read-only, not in content that cannot be edited for another reason, for example, a read-only root of a multi-root editor.

The button needs the [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API), which browsers offer only in a secure context (HTTPS or `localhost`). If the browser does not allow copying, the button shows a message about it.

### Turning the copy button off

To remove the copy button from all code blocks, set the {@link module:code-block/codeblockconfig~CodeBlockConfig#copyButton `codeBlock.copyButton`} configuration option to `false`:

```js
ClassicEditor
	.create( {
		/* ... */
		codeBlock: {
			copyButton: false
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

### Showing the language label all the time

By default, the language label and the copy button show only when you hover the code block, place the selection in it, or focus the button. On devices that cannot hover, for example, touch screens, they always show. To show them all the time on every device, set the {@link module:code-block/codeblockconfig~CodeBlockConfig#labelVisibility `codeBlock.labelVisibility`} configuration option to `'always'`:

```js
ClassicEditor
	.create( {
		/* ... */
		codeBlock: {
			labelVisibility: 'always'
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

### Hiding the button in a particular code block

To hide the button in one code block, set `data-copyable="false"` on its `<pre>` element. The editor keeps this attribute in the HTML data. The {@link features/markdown Markdown output} does not keep it:

```html
<pre data-copyable="false"><code class="language-plaintext">This code block has no copy button.</code></pre>
```

In the editor model, it is the `copyable` attribute of the `codeBlock` element, so your code can also set it. Other features can read it, too, to decide whether to offer copying the code block:

```js
editor.model.change( writer => {
	writer.setAttribute( 'copyable', false, codeBlock );
} );
```

The attribute does not stop users from selecting the code and copying it with <kbd>Ctrl</kbd>+<kbd>C</kbd>. It does not stop the `'copyCodeBlock'` command or the `CodeBlockEditing#copyCodeBlock()` method either.

### Customizing the copied content

The copy button and the `'copyCodeBlock'` command copy a code block with the {@link module:code-block/codeblockediting~CodeBlockEditing#copyCodeBlock `CodeBlockEditing#copyCodeBlock()`} method. Before the method writes to the clipboard, it fires the {@link module:code-block/codeblockediting~CodeBlockEditing#event:copyCodeBlock `copyCodeBlock`} event. Listen to this event to change the copied text, or stop it to copy the content in another way. For example, this removes the `$ ` prompts from shell commands:

```js
editor.plugins.get( 'CodeBlockEditing' ).on( 'copyCodeBlock', ( evt, data ) => {
	data.text = data.text.replace( /^\$ /gm, '' );
} );
```

## Tips and tweaks

### Editing text around code blocks

There could be situations when there is no obvious way to set the caret before or after a block of code and type. This can happen when the code block is preceded or followed by a widget (like a table) or when the code block is the first or the last child of the document (or both).

* To type **before the code block**: Put the selection at the beginning of the first line of the code block and press <kbd>Enter</kbd>. Move the selection to the empty line that has been created and press <kbd>Enter</kbd> again. A new paragraph that you can type in will be created before the code block.

	{@img assets/img/code-blocks-typing-before.gif The animation shows typing before the code blocks in CKEditor&nbsp;5 rich text editor.}

* To type **after the code block**: Put the selection at the end of the last line of the code block and press <kbd>Enter</kbd> three times. A new paragraph that you can type in will be created after the code block.

	{@img assets/img/code-blocks-typing-after.gif The animation shows typing after the code blocks in CKEditor&nbsp;5 rich text editor.}

### Changing line indentation

You can change the indentation of the code using keyboard shortcuts and toolbar buttons:

* To **increase** indentation: Select the line (or lines) you want to indent. Hit the <kbd>Tab</kbd> key or press the "Increase indent" button in the toolbar.
* To **decrease** indentation: Select the line (or lines) the indent should decrease. Hit the <kbd>Shift</kbd>+<kbd>Tab</kbd> keys or press the "Decrease indent" button in the toolbar.

{@img assets/img/code-blocks-outdent-indent.gif The animation shows changing indentation inside code blocks in CKEditor&nbsp;5 rich text editor.}

<info-box>
	The indentation created this way can be changed. Use the {@link module:code-block/codeblockconfig~CodeBlockConfig#indentSequence `codeBlock.indentSequence`} configuration to choose some other character (or characters) of your preference (for example, four spaces). By default, the indentation changes by a single tab (`\t`) character.
</info-box>

<info-box>
	You can turn off the indentation tools and their associated keystrokes altogether by setting the {@link module:code-block/codeblockconfig~CodeBlockConfig#indentSequence `codeBlock.indentSequence`}  configuration to `false`.
</info-box>

### Disabled features inside code blocks

Code blocks are designed to contain plain code, so several editor features are automatically disabled when the cursor is inside a code block:

* **Text formatting** &ndash; Attributes such as bold, italic, and other formatting styles cannot be applied.
* **Mentions, slash commands, and emoji** &ndash; The {@link features/mentions mention} autocompletion (and features built on top of it, such as {@link features/slash-commands slash commands} and {@link features/emoji emoji}) will not trigger inside code blocks.

### Preserving line indentation

To speed up the editing, when typing in a code block, the indentation of the current line is preserved when you hit <kbd>Enter</kbd> and create a new line. If you want to change the indentation of the new line, take a look at [some easy ways to do that](#changing-line-indentation).

{@img assets/img/code-blocks-preserve-indentation.gif The animation shows preserving indentation inside code blocks in CKEditor&nbsp;5 rich text editor.}

## Related features

Here are some similar CKEditor&nbsp;5 features that you may find helpful:
* {@link features/basic-styles Basic text styles} &ndash; Use the `code` formatting for short inline code chunks.
* {@link features/block-quote Block quote} &ndash; Include block quotations or pull quotes in your rich-text content.
* {@link features/indent Block indentation} &ndash; Set indentation for text blocks such as paragraphs or lists.
* {@link features/autoformat Autoformatting} &ndash; Format the content on the go with Markdown code.

<info-box>
	If you would like to use inline code formatting in your WYSIWYG editor, check out the {@link features/basic-styles basic text styles feature} with its support for inline `<code>` element.
</info-box>

## Common API

The {@link module:code-block/codeblock~CodeBlock} plugin registers:

* The `'codeBlock'` split button with a dropdown allowing to choose the language of the block.
* The copy button in each code block. See [Copying code blocks](#copying-code-blocks).
* The {@link module:code-block/codeblockcommand~CodeBlockCommand `'codeBlock'`} command.

	The command converts selected WYSIWYG editor content into a code block. If no content is selected, it creates a new code block at the place of the selection.

	You can choose which language the code block is written in when executing the command. The language will be set in the editor model and reflected as a CSS class visible in the editing view and the editor (data) output:

	```js
	editor.execute( 'codeBlock', { language: 'css' } );
	```

	When executing the command, you can use languages defined by the {@link module:code-block/codeblockconfig~CodeBlockConfig#languages `codeBlock.languages`} configuration. The default list of languages is as follows:

	```js
	codeBlock.languages: [
		{ language: 'plaintext', label: 'Plain text' }, // The default language.
		{ language: 'c', label: 'C' },
		{ language: 'cs', label: 'C#' },
		{ language: 'cpp', label: 'C++' },
		{ language: 'css', label: 'CSS' },
		{ language: 'diff', label: 'Diff' },
		{ language: 'go', label: 'Go' },
		{ language: 'html', label: 'HTML' },
		{ language: 'java', label: 'Java' },
		{ language: 'javascript', label: 'JavaScript' },
		{ language: 'php', label: 'PHP' },
		{ language: 'python', label: 'Python' },
		{ language: 'ruby', label: 'Ruby' },
		{ language: 'typescript', label: 'TypeScript' },
		{ language: 'xml', label: 'XML' }
	]
	```

	**Note**: If you execute the command with a specific `language` when the selection is anchored in a code block, and use the additional `forceValue: true` parameter, it will update the language of this particular block.

	```js
	editor.execute( 'codeBlock', { language: 'java', forceValue: true } );
	```

	**Note**: If the selection is already in a code block, executing the command will convert the block back into plain paragraphs.
* The {@link module:code-block/indentcodeblockcommand~IndentCodeBlockCommand `'indentCodeBlock'`} and {@link module:code-block/outdentcodeblockcommand~OutdentCodeBlockCommand `'outdentCodeBlock'`} commands.

	Both commands are used by the <kbd>Tab</kbd> and <kbd>Shift</kbd>+<kbd>Tab</kbd> keystrokes as described in the [section about indentation](#changing-line-indentation):

	* The `'indentCodeBlock'` command is enabled when the selection is anchored anywhere in the code block and it allows increasing the indentation of the lines of code. The indentation character (sequence) is configurable using the {@link module:code-block/codeblockconfig~CodeBlockConfig#indentSequence `codeBlock.indentSequence`} configuration.
	* The `'outdentCodeBlock'` command is enabled when the indentation of any code lines within the selection can be decreased. Executing it will remove the indentation character (sequence) from these lines, as configured by {@link module:code-block/codeblockconfig~CodeBlockConfig#indentSequence `codeBlock.indentSequence`}.
* The {@link module:code-block/copycodeblockcommand~CopyCodeBlockCommand `'copyCodeBlock'`} command.

	The command copies the plain text of the code block with the selection to the clipboard. It is enabled when the selection is in a code block, so you can use it for a toolbar button or a keystroke. It does not change the content, so it works in the read-only mode, too. It returns a promise that tells whether the copying succeeded, or `undefined` when nothing was copied, for example, because the command is disabled:

	```js
	editor.execute( 'copyCodeBlock' )
		?.then( () => console.log( 'Copied.' ) )
		.catch( () => console.log( 'Copying failed.' ) );
	```

	When you run the command from a keystroke, handle the rejected promise, so a failed copying does not end up as an unhandled rejection in the console. Run it only when the command is enabled, so outside code blocks the keystroke still reaches the browser and other features:

	```js
	editor.keystrokes.set( 'Ctrl+Shift+Alt+K', ( keyEventData, cancel ) => {
		if ( !editor.commands.get( 'copyCodeBlock' ).isEnabled ) {
			return;
		}

		editor.execute( 'copyCodeBlock' )?.catch( () => {
			// For example, show a notification.
		} );

		cancel();
	} );
	```

	Pick a keystroke that does not collide with the browser or with characters typed with <kbd>AltGr</kbd> in the keyboard layouts of your users. On Windows, <kbd>AltGr</kbd> arrives as <kbd>Ctrl</kbd>+<kbd>Alt</kbd>, and on macOS, <kbd>Ctrl</kbd> becomes <kbd>Cmd</kbd>.

	To copy any other code block, use the {@link module:code-block/codeblockediting~CodeBlockEditing#copyCodeBlock `CodeBlockEditing#copyCodeBlock()`} method:

	```js
	editor.plugins.get( 'CodeBlockEditing' ).copyCodeBlock( codeBlock );
	```

<info-box>
	We recommend using the official {@link framework/development-tools/inspector CKEditor&nbsp;5 inspector} for development and debugging. It will give you tons of useful information about the state of the editor such as internal data structures, selection, commands, and many more.
</info-box>

## Contribute

The source code of the feature is available on GitHub at [https://github.com/ckeditor/ckeditor5/tree/master/packages/ckeditor5-code-block](https://github.com/ckeditor/ckeditor5/tree/master/packages/ckeditor5-code-block).
