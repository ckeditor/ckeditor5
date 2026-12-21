---
type: Feature
scope:
  - ckeditor5-list
see:
  - https://github.com/ckeditor/ckeditor5/issues/16225
---

A numbered list can now continue the numbering of the previous list, even if other content, such as a paragraph, a table, or an image, separates both lists. Enable it with the new `list.properties.continueNumbering` configuration option (disabled by default, requires `list.properties.startIndex`). It adds the "Continue previous list" switch to the numbered list properties and the new `listContinue` command.

The lists stay linked: when items are added to or removed from the previous list, the numbering of the continued list updates automatically. A reversed list continues the numbering of a reversed list by counting down. In a paragraph after a list, for example below a table, the switch turns the paragraph into an item of a list that continues the previous list. A new list created right after a table, an image, or another object continues the previous list automatically if only objects separate them. The new list gets the style and the order of the list it continues. In the editor data, a continued list gets the new `data-list-continue` attribute and the `start` attribute with the calculated value.
