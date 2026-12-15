---
type: Feature
scope:
  - ckeditor5-typing
---

Introduced the `AutoCapitalization` plugin. It is not loaded by default. When the user types a lowercase word in a new list item or another empty text block, and finishes the word with a space, <kbd>Enter</kbd>, <kbd>Shift</kbd>+<kbd>Enter</kbd>, or by moving the caret to another block, the first letter becomes uppercase. Words with uppercase letters, URLs, email addresses, code, and content that the user did not type stay unchanged. The `typing.autoCapitalization` configuration controls capitalization after soft breaks and lists the cases in which the first word stays as typed, such as content table cells.
