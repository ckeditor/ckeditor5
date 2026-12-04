---
type: Fix
scope:
  - ckeditor5-clipboard
closes:
  - https://github.com/ckeditor/ckeditor5/issues/20287
see:
  - https://github.com/ckeditor/ckeditor5/issues/10527
communityCredits:
  - jiri001meitner
---

Pasting no longer does nothing in Firefox with the `dom.event.clipboardevents.enabled` preference set to `false`. The browser does not fire the `paste` event then, so the editor now lets it paste into a hidden element and inserts that content through the clipboard pipeline.
