---
type: Other
scope:
  - ckeditor5-ui
---

The color selector no longer declares the `--ck-color-selector-uniform-border-radius` CSS custom property. No style has read it since it was added in v49.0.0, so setting it never had any effect. You can remove it from your styles.
