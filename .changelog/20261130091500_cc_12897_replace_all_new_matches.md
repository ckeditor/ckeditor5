---
type: Fix
scope:
  - ckeditor5-find-and-replace
---

**Replace all** no longer leaves highlighted matches inside the replacement text right after replacing, for example, when replacing "cat" with "cats". Such matches could be replaced again by accident with the next **Replace** click.
