---
type: Fix
scope:
  - ckeditor5-ui
---

The balloon toolbar no longer appears below the next block when a selection ends at the start of that block, for example after a triple click on a paragraph. This happened in Firefox when the next block started with a bookmark, a link, or formatted text, and also in Chrome when it was a to-do list item.
