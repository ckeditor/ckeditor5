---
type: Minor breaking change
scope:
  - ckeditor5-code-block
---

The language label of code blocks has a new look and, by default, shows only when you hover the code block, place the selection in it, or focus the copy button. In the editing view, the `<pre>` element of a code block now contains the copy button and has the `ck-code-block_label-on-hover` class, and the `ck-code-block_selected` class while the editor has focus and the selection is in it. This can change the result of tests that compare the editing view. To show the label all the time and without the button, set `codeBlock: { copyButton: false, labelVisibility: 'always' }`. The label is light with dark text, so if you set only its background with `--ck-code-block-label-background` or the legacy `--ck-color-code-block-label-background`, set `--ck-code-block-label-text-color` too. Its corner radius comes from `--ck-code-block-label-border-radius` instead of `--ck-widget-label-border-radius`.
