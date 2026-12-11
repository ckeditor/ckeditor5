---
type: Fix
scope:
  - ckeditor5-ui
---

An open tooltip now shows the new text when the `data-cke-tooltip-text` attribute of its element changes, for example, when a button changes its label after it was clicked. Before, the tooltip kept the old text until it was shown again.
