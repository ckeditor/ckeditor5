---
type: Fix
scope:
  - ckeditor5-link
---

The `link.defaultProtocol` value is no longer added in front of a link that starts with a protocol from the `link.allowedProtocols` configuration option when the protocol contains a hyphen or a plus sign, for example `view-source:` or `svn+ssh:`. Before, the link form and pasting turned `view-source:example.com` into `https://view-source:example.com`.
