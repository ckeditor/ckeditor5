---
type: Feature
scope:
  - ckeditor5-link
closes:
  - https://github.com/ckeditor/ckeditor5/issues/20292
---

The autolink feature can now link URLs with other protocols than web and email addresses, for example `tel:+123456` or `gemini://example.org`, when you type them or paste them over selected text. List the protocols to link in the new `link.autoLinkProtocols` configuration option, for example `[ 'http', 'https', 'ftp', 'mailto', 'tel', 'gemini' ]`, or set it to `true` to link all protocols from `link.allowedProtocols`. Your list replaces the default `[ 'http', 'https', 'ftp', 'mailto' ]`, so keep these protocols in it to go on linking web and email addresses.
