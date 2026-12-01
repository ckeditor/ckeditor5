---
type: Fix
scope:
  - ckeditor5-markdown-gfm
---

Paste from Markdown no longer inserts raw Markdown after a key was pressed with <kbd>Shift</kbd>, for example a capital letter typed before a paste from the context menu. Markdown is now pasted as plain text only with the plain-text paste shortcut (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>V</kbd>, or <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>Shift</kbd>+<kbd>V</kbd> in Safari on macOS), and only for that one paste.
