---
type: Fix
scope:
  - ckeditor5-table
---

Loading a resized table no longer drops its columns and their widths when its `<col>` elements or first row hold the start or end of a marker (for example, a comment or a suggestion), or when HTML comments separate its `<col>` elements.
