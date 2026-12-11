---
type: Feature
scope:
  - ckeditor5-code-block
closes:
  - https://github.com/ckeditor/ckeditor5/issues/9774
---

Code blocks now have a button that copies their plain text to the clipboard. It makes one element with the language label of a code block and works in the read-only mode, too, where the <kbd>Tab</kbd> key moves the focus to it. The language label is now light with a border, and the label and the button show when you hover the code block, place the selection in it, or focus the button. Set the new `config.codeBlock.labelVisibility` option to `'always'` to show them all the time. Set the new `config.codeBlock.copyButton` option to `false` to turn the button off. To hide it in a single code block, set `data-copyable="false"` on its `<pre>` element (the `copyable` attribute of the `codeBlock` model element). The new `CodeBlockEditing#copyCodeBlock()` method copies any code block and fires the `copyCodeBlock` event, which lets you change the copied text or copy the content in another way. The new `'copyCodeBlock'` command copies the code block with the selection, for example, for a toolbar button.
