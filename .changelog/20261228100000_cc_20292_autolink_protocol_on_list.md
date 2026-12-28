---
type: Minor breaking change
scope:
  - ckeditor5-link
---

The autolink feature now links a URL only when its protocol is on the new `link.autoLinkProtocols` list, which has `http`, `https`, `ftp`, and `mailto` by default. Before, it also linked text such as `sip:john@example.com` or `xmpp:john@example.com`, because it looked like an email address. Text such as `ssh://git@github.com` or `user:pass@example.com` is no longer linked either. The same applies to a web address such as `www.example.com` when `link.defaultProtocol` has a protocol that is not on the list, for example `ftps://`.

To keep linking such URLs, add their protocols to `link.autoLinkProtocols`, for example `[ 'http', 'https', 'ftp', 'mailto', 'sip', 'ftps' ]`. The `link.allowedProtocols` option must allow them too.
