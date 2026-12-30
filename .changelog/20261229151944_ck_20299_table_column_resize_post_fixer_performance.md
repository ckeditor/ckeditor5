---
type: Fix
scope:
  - ckeditor5-table
closes:
  - https://github.com/ckeditor/ckeditor5/issues/20299
---

Changing many cells of a large table at once, for example with the remove format feature, no longer freezes the editor when the `TableColumnResize` plugin is enabled.
