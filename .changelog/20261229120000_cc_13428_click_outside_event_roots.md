---
type: Feature
scope:
  - ckeditor5-ui
---

The `clickOutsideHandler()` helper has two new options for clicks in other documents, for example an iframe document. With the `shadowRootRegistry` option, the helper also listens to the documents that host the editor UI and follows the registry when they change. Code without a registry can pass the `getEventRoots` option instead, and call the function that the helper returns when the roots change. Without these options, the helper listens to the global document only, as before.
