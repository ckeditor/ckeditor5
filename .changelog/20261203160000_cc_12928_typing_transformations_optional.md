---
type: Minor breaking change
scope:
  - ckeditor5-typing
---

The `TypingConfig#transformations` property is now optional, so a `typing` configuration that sets only other options, for example `undoStep`, passes the type check. Code that reads the `transformations` property from a `TypingConfig` value must now handle `undefined`.
