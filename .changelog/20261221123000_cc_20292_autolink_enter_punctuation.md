---
type: Fix
scope:
  - ckeditor5-link
---

When you press <kbd>Enter</kbd> or <kbd>Shift</kbd>+<kbd>Enter</kbd> after a URL or an email address that ends with punctuation, the autolink feature now links it without the punctuation, as it does on <kbd>Space</kbd>. Before, the punctuation became a part of the link (`https://example.com/page.`), or the text was not linked at all (`https://example.com.`, `hello@example.com.`).
