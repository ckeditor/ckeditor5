---
type: Fix
scope:
  - ckeditor5-basic-styles
  - ckeditor5-ckbox
  - ckeditor5-ckfinder
  - ckeditor5-html-support
  - ckeditor5-image
  - ckeditor5-indent
  - ckeditor5-list
  - ckeditor5-style
  - ckeditor5-table
---

Added the missing `PluginsMap` entries for exported plugins. Now `editor.plugins.get()` called with their names returns the plugin type instead of the generic `PluginInterface`.
