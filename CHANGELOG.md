Changelog
=========

## [49.3.2](https://github.com/ckeditor/ckeditor5/compare/v49.3.1...v49.3.2) (December 21, 2026)

### Bug fixes

* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai), [track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: Accepting AI suggestions that remove whole table columns now removes the columns instead of only clearing their cells.

### Other changes

* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: Made suggesting all proposed changes at once faster on long documents. All the changes now go in as one patch, which is transformed and validated once.
* **[engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine)**: Improved the performance of editing documents with many markers. Live ranges, including the ranges of markers, are no longer transformed by operations that cannot move them, such as attribute, rename and marker operations. Previously, every such operation was checked against every live range in the document.
* **[track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: Creating many suggestions at once is now faster. The content goes in first, and the suggestions are created after it. Each new suggestion is also compared only with the suggestions next to it, instead of with every other suggestion.

  Editing a document that holds many suggestions is faster too, for example adding a paragraph above many suggestions.

### Released packages

Check out the [Versioning policy](https://ckeditor.com/docs/ckeditor5/latest/framework/guides/support/versioning-policy.html) guide for more information.

<details>
<summary>Released packages (summary)</summary>

Other releases:

* [@ckeditor/ckeditor5-adapter-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-adapter-ckfinder/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-alignment](https://www.npmjs.com/package/@ckeditor/ckeditor5-alignment/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-autoformat](https://www.npmjs.com/package/@ckeditor/ckeditor5-autoformat/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-autosave](https://www.npmjs.com/package/@ckeditor/ckeditor5-autosave/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-basic-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-basic-styles/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-block-quote](https://www.npmjs.com/package/@ckeditor/ckeditor5-block-quote/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-bookmark](https://www.npmjs.com/package/@ckeditor/ckeditor5-bookmark/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-case-change](https://www.npmjs.com/package/@ckeditor/ckeditor5-case-change/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-ckbox](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckbox/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckfinder/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-clipboard](https://www.npmjs.com/package/@ckeditor/ckeditor5-clipboard/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-cloud-services](https://www.npmjs.com/package/@ckeditor/ckeditor5-cloud-services/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-code-block](https://www.npmjs.com/package/@ckeditor/ckeditor5-code-block/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-collaboration-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-collaboration-core/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-core/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-document-outline](https://www.npmjs.com/package/@ckeditor/ckeditor5-document-outline/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-easy-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-easy-image/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-editor-balloon](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-balloon/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-editor-classic](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-classic/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-editor-decoupled](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-decoupled/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-editor-inline](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-inline/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-editor-multi-root](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-multi-root/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-email](https://www.npmjs.com/package/@ckeditor/ckeditor5-email/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-emoji](https://www.npmjs.com/package/@ckeditor/ckeditor5-emoji/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-enter](https://www.npmjs.com/package/@ckeditor/ckeditor5-enter/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-essentials](https://www.npmjs.com/package/@ckeditor/ckeditor5-essentials/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-export-inline-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-inline-styles/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-export-pdf](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-pdf/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-export-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-word/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-font](https://www.npmjs.com/package/@ckeditor/ckeditor5-font/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-footnotes](https://www.npmjs.com/package/@ckeditor/ckeditor5-footnotes/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-format-painter](https://www.npmjs.com/package/@ckeditor/ckeditor5-format-painter/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-fullscreen](https://www.npmjs.com/package/@ckeditor/ckeditor5-fullscreen/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-heading](https://www.npmjs.com/package/@ckeditor/ckeditor5-heading/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-highlight](https://www.npmjs.com/package/@ckeditor/ckeditor5-highlight/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-horizontal-line](https://www.npmjs.com/package/@ckeditor/ckeditor5-horizontal-line/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-html-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-embed/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-html-support](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-support/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-icons](https://www.npmjs.com/package/@ckeditor/ckeditor5-icons/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-image/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-import-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-import-word/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-indent](https://www.npmjs.com/package/@ckeditor/ckeditor5-indent/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-language](https://www.npmjs.com/package/@ckeditor/ckeditor5-language/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-line-height](https://www.npmjs.com/package/@ckeditor/ckeditor5-line-height/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-link](https://www.npmjs.com/package/@ckeditor/ckeditor5-link/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-list](https://www.npmjs.com/package/@ckeditor/ckeditor5-list/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-list-multi-level](https://www.npmjs.com/package/@ckeditor/ckeditor5-list-multi-level/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-markdown-gfm](https://www.npmjs.com/package/@ckeditor/ckeditor5-markdown-gfm/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-media-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-media-embed/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-mention](https://www.npmjs.com/package/@ckeditor/ckeditor5-mention/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-merge-fields](https://www.npmjs.com/package/@ckeditor/ckeditor5-merge-fields/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-minimap](https://www.npmjs.com/package/@ckeditor/ckeditor5-minimap/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-operations-compressor](https://www.npmjs.com/package/@ckeditor/ckeditor5-operations-compressor/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-page-break](https://www.npmjs.com/package/@ckeditor/ckeditor5-page-break/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-pagination](https://www.npmjs.com/package/@ckeditor/ckeditor5-pagination/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-paragraph](https://www.npmjs.com/package/@ckeditor/ckeditor5-paragraph/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-paste-from-office](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-paste-from-office-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office-enhanced/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-remove-format](https://www.npmjs.com/package/@ckeditor/ckeditor5-remove-format/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-restricted-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-restricted-editing/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-revision-history](https://www.npmjs.com/package/@ckeditor/ckeditor5-revision-history/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-select-all](https://www.npmjs.com/package/@ckeditor/ckeditor5-select-all/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-show-blocks](https://www.npmjs.com/package/@ckeditor/ckeditor5-show-blocks/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-slash-command](https://www.npmjs.com/package/@ckeditor/ckeditor5-slash-command/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-source-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-source-editing-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing-enhanced/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-special-characters](https://www.npmjs.com/package/@ckeditor/ckeditor5-special-characters/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-style](https://www.npmjs.com/package/@ckeditor/ckeditor5-style/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-template](https://www.npmjs.com/package/@ckeditor/ckeditor5-template/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-typing](https://www.npmjs.com/package/@ckeditor/ckeditor5-typing/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-undo](https://www.npmjs.com/package/@ckeditor/ckeditor5-undo/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-upload](https://www.npmjs.com/package/@ckeditor/ckeditor5-upload/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-uploadcare](https://www.npmjs.com/package/@ckeditor/ckeditor5-uploadcare/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-utils](https://www.npmjs.com/package/@ckeditor/ckeditor5-utils/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-widget](https://www.npmjs.com/package/@ckeditor/ckeditor5-widget/v/49.3.2): v49.3.1 => v49.3.2
* [@ckeditor/ckeditor5-word-count](https://www.npmjs.com/package/@ckeditor/ckeditor5-word-count/v/49.3.2): v49.3.1 => v49.3.2
* [ckeditor5](https://www.npmjs.com/package/ckeditor5/v/49.3.2): v49.3.1 => v49.3.2
* [ckeditor5-premium-features](https://www.npmjs.com/package/ckeditor5-premium-features/v/49.3.2): v49.3.1 => v49.3.2
</details>


## [49.3.1](https://github.com/ckeditor/ckeditor5/compare/v49.3.0...v49.3.1) (December 16, 2026)

### Bug fixes

* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: AI Quick Actions, AI Chat, AI Review, and AI Translate no longer break integrations that use an XML data processor. Empty attributes, void elements, self-closing tags, and named HTML entities are now handled correctly.

### Other changes

* Updated the `es-toolkit` dependency to the latest version, 1.54.0.

### Released packages

Check out the [Versioning policy](https://ckeditor.com/docs/ckeditor5/latest/framework/guides/support/versioning-policy.html) guide for more information.

<details>
<summary>Released packages (summary)</summary>

Other releases:

* [@ckeditor/ckeditor5-adapter-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-adapter-ckfinder/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-alignment](https://www.npmjs.com/package/@ckeditor/ckeditor5-alignment/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-autoformat](https://www.npmjs.com/package/@ckeditor/ckeditor5-autoformat/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-autosave](https://www.npmjs.com/package/@ckeditor/ckeditor5-autosave/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-basic-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-basic-styles/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-block-quote](https://www.npmjs.com/package/@ckeditor/ckeditor5-block-quote/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-bookmark](https://www.npmjs.com/package/@ckeditor/ckeditor5-bookmark/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-case-change](https://www.npmjs.com/package/@ckeditor/ckeditor5-case-change/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-ckbox](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckbox/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckfinder/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-clipboard](https://www.npmjs.com/package/@ckeditor/ckeditor5-clipboard/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-cloud-services](https://www.npmjs.com/package/@ckeditor/ckeditor5-cloud-services/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-code-block](https://www.npmjs.com/package/@ckeditor/ckeditor5-code-block/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-collaboration-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-collaboration-core/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-core/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-document-outline](https://www.npmjs.com/package/@ckeditor/ckeditor5-document-outline/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-easy-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-easy-image/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-editor-balloon](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-balloon/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-editor-classic](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-classic/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-editor-decoupled](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-decoupled/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-editor-inline](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-inline/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-editor-multi-root](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-multi-root/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-email](https://www.npmjs.com/package/@ckeditor/ckeditor5-email/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-emoji](https://www.npmjs.com/package/@ckeditor/ckeditor5-emoji/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-enter](https://www.npmjs.com/package/@ckeditor/ckeditor5-enter/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-essentials](https://www.npmjs.com/package/@ckeditor/ckeditor5-essentials/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-export-inline-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-inline-styles/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-export-pdf](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-pdf/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-export-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-word/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-font](https://www.npmjs.com/package/@ckeditor/ckeditor5-font/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-footnotes](https://www.npmjs.com/package/@ckeditor/ckeditor5-footnotes/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-format-painter](https://www.npmjs.com/package/@ckeditor/ckeditor5-format-painter/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-fullscreen](https://www.npmjs.com/package/@ckeditor/ckeditor5-fullscreen/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-heading](https://www.npmjs.com/package/@ckeditor/ckeditor5-heading/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-highlight](https://www.npmjs.com/package/@ckeditor/ckeditor5-highlight/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-horizontal-line](https://www.npmjs.com/package/@ckeditor/ckeditor5-horizontal-line/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-html-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-embed/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-html-support](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-support/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-icons](https://www.npmjs.com/package/@ckeditor/ckeditor5-icons/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-image/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-import-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-import-word/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-indent](https://www.npmjs.com/package/@ckeditor/ckeditor5-indent/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-language](https://www.npmjs.com/package/@ckeditor/ckeditor5-language/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-line-height](https://www.npmjs.com/package/@ckeditor/ckeditor5-line-height/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-link](https://www.npmjs.com/package/@ckeditor/ckeditor5-link/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-list](https://www.npmjs.com/package/@ckeditor/ckeditor5-list/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-list-multi-level](https://www.npmjs.com/package/@ckeditor/ckeditor5-list-multi-level/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-markdown-gfm](https://www.npmjs.com/package/@ckeditor/ckeditor5-markdown-gfm/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-media-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-media-embed/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-mention](https://www.npmjs.com/package/@ckeditor/ckeditor5-mention/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-merge-fields](https://www.npmjs.com/package/@ckeditor/ckeditor5-merge-fields/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-minimap](https://www.npmjs.com/package/@ckeditor/ckeditor5-minimap/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-operations-compressor](https://www.npmjs.com/package/@ckeditor/ckeditor5-operations-compressor/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-page-break](https://www.npmjs.com/package/@ckeditor/ckeditor5-page-break/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-pagination](https://www.npmjs.com/package/@ckeditor/ckeditor5-pagination/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-paragraph](https://www.npmjs.com/package/@ckeditor/ckeditor5-paragraph/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-paste-from-office](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-paste-from-office-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office-enhanced/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-remove-format](https://www.npmjs.com/package/@ckeditor/ckeditor5-remove-format/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-restricted-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-restricted-editing/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-revision-history](https://www.npmjs.com/package/@ckeditor/ckeditor5-revision-history/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-select-all](https://www.npmjs.com/package/@ckeditor/ckeditor5-select-all/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-show-blocks](https://www.npmjs.com/package/@ckeditor/ckeditor5-show-blocks/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-slash-command](https://www.npmjs.com/package/@ckeditor/ckeditor5-slash-command/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-source-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-source-editing-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing-enhanced/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-special-characters](https://www.npmjs.com/package/@ckeditor/ckeditor5-special-characters/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-style](https://www.npmjs.com/package/@ckeditor/ckeditor5-style/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-template](https://www.npmjs.com/package/@ckeditor/ckeditor5-template/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-typing](https://www.npmjs.com/package/@ckeditor/ckeditor5-typing/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-undo](https://www.npmjs.com/package/@ckeditor/ckeditor5-undo/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-upload](https://www.npmjs.com/package/@ckeditor/ckeditor5-upload/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-uploadcare](https://www.npmjs.com/package/@ckeditor/ckeditor5-uploadcare/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-utils](https://www.npmjs.com/package/@ckeditor/ckeditor5-utils/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-widget](https://www.npmjs.com/package/@ckeditor/ckeditor5-widget/v/49.3.1): v49.3.0 => v49.3.1
* [@ckeditor/ckeditor5-word-count](https://www.npmjs.com/package/@ckeditor/ckeditor5-word-count/v/49.3.1): v49.3.0 => v49.3.1
* [ckeditor5](https://www.npmjs.com/package/ckeditor5/v/49.3.1): v49.3.0 => v49.3.1
* [ckeditor5-premium-features](https://www.npmjs.com/package/ckeditor5-premium-features/v/49.3.1): v49.3.0 => v49.3.1
</details>


## [49.3.0](https://github.com/ckeditor/ckeditor5/compare/v49.2.1...v49.3.0) (December 15, 2026)

We are happy to announce the release of CKEditor 5 v49.3.0.

### Release highlights

#### 🎄 Happy holidays!

Last week, we announced that we were trying more frequent releases so you could get fixes and improvements sooner. We are taking a short break from that schedule over the holidays and will resume regular releases in the new year.

Thank you for your continued support. We wish you a happy holiday season and look forward to sharing more improvements with you in the new year.

### Features

* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: AI Chat, AI Quick Actions and Document Compare now group text changes by sentence and highlight words and punctuation. They group isolated unchanged words with surrounding edits and highlight only the affected characters in typo corrections.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: Added support for math and chemical equations in CKEditor AI when the `EquationsBuilder` plugin is enabled.

### Bug fixes

* **[basic-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-basic-styles), [ckbox](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckbox), [ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckfinder), [html-support](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-support), [image](https://www.npmjs.com/package/@ckeditor/ckeditor5-image), [indent](https://www.npmjs.com/package/@ckeditor/ckeditor5-indent), [list](https://www.npmjs.com/package/@ckeditor/ckeditor5-list), [style](https://www.npmjs.com/package/@ckeditor/ckeditor5-style), [table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: Added the missing `PluginsMap` entries for exported plugins. Now `editor.plugins.get()` called with their names returns the plugin type instead of the generic `PluginInterface`.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai), [collaboration-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-collaboration-core), [comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments), [email](https://www.npmjs.com/package/@ckeditor/ckeditor5-email), [footnotes](https://www.npmjs.com/package/@ckeditor/ckeditor5-footnotes), [pagination](https://www.npmjs.com/package/@ckeditor/ckeditor5-pagination), [real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration), [track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes), [uploadcare](https://www.npmjs.com/package/@ckeditor/ckeditor5-uploadcare)**: Added the missing `PluginsMap` entries for exported plugins. Now `editor.plugins.get()` called with their names returns the plugin type instead of the generic `PluginInterface`.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: Loading a resized table no longer drops its columns and their widths when its `<col>` elements or first row hold the start or end of a marker (for example, a comment or a suggestion), or when HTML comments separate its `<col>` elements.
* **[track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: Connected clients no longer send duplicate reports of the same suggestion update to Cloud Services.
* **[track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: Fixed the editor getting stuck in the "unsaved changes" state after a failed suggestion save.

### Released packages

Check out the [Versioning policy](https://ckeditor.com/docs/ckeditor5/latest/framework/guides/support/versioning-policy.html) guide for more information.

<details>
<summary>Released packages (summary)</summary>

Releases containing new features:

* [@ckeditor/ckeditor5-ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai/v/49.3.0): v49.2.1 => v49.3.0

Other releases:

* [@ckeditor/ckeditor5-adapter-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-adapter-ckfinder/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-alignment](https://www.npmjs.com/package/@ckeditor/ckeditor5-alignment/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-autoformat](https://www.npmjs.com/package/@ckeditor/ckeditor5-autoformat/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-autosave](https://www.npmjs.com/package/@ckeditor/ckeditor5-autosave/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-basic-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-basic-styles/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-block-quote](https://www.npmjs.com/package/@ckeditor/ckeditor5-block-quote/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-bookmark](https://www.npmjs.com/package/@ckeditor/ckeditor5-bookmark/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-case-change](https://www.npmjs.com/package/@ckeditor/ckeditor5-case-change/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-ckbox](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckbox/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckfinder/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-clipboard](https://www.npmjs.com/package/@ckeditor/ckeditor5-clipboard/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-cloud-services](https://www.npmjs.com/package/@ckeditor/ckeditor5-cloud-services/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-code-block](https://www.npmjs.com/package/@ckeditor/ckeditor5-code-block/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-collaboration-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-collaboration-core/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-core/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-document-outline](https://www.npmjs.com/package/@ckeditor/ckeditor5-document-outline/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-easy-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-easy-image/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-editor-balloon](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-balloon/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-editor-classic](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-classic/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-editor-decoupled](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-decoupled/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-editor-inline](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-inline/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-editor-multi-root](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-multi-root/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-email](https://www.npmjs.com/package/@ckeditor/ckeditor5-email/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-emoji](https://www.npmjs.com/package/@ckeditor/ckeditor5-emoji/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-enter](https://www.npmjs.com/package/@ckeditor/ckeditor5-enter/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-essentials](https://www.npmjs.com/package/@ckeditor/ckeditor5-essentials/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-export-inline-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-inline-styles/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-export-pdf](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-pdf/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-export-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-word/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-font](https://www.npmjs.com/package/@ckeditor/ckeditor5-font/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-footnotes](https://www.npmjs.com/package/@ckeditor/ckeditor5-footnotes/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-format-painter](https://www.npmjs.com/package/@ckeditor/ckeditor5-format-painter/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-fullscreen](https://www.npmjs.com/package/@ckeditor/ckeditor5-fullscreen/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-heading](https://www.npmjs.com/package/@ckeditor/ckeditor5-heading/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-highlight](https://www.npmjs.com/package/@ckeditor/ckeditor5-highlight/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-horizontal-line](https://www.npmjs.com/package/@ckeditor/ckeditor5-horizontal-line/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-html-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-embed/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-html-support](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-support/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-icons](https://www.npmjs.com/package/@ckeditor/ckeditor5-icons/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-image/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-import-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-import-word/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-indent](https://www.npmjs.com/package/@ckeditor/ckeditor5-indent/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-language](https://www.npmjs.com/package/@ckeditor/ckeditor5-language/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-line-height](https://www.npmjs.com/package/@ckeditor/ckeditor5-line-height/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-link](https://www.npmjs.com/package/@ckeditor/ckeditor5-link/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-list](https://www.npmjs.com/package/@ckeditor/ckeditor5-list/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-list-multi-level](https://www.npmjs.com/package/@ckeditor/ckeditor5-list-multi-level/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-markdown-gfm](https://www.npmjs.com/package/@ckeditor/ckeditor5-markdown-gfm/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-media-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-media-embed/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-mention](https://www.npmjs.com/package/@ckeditor/ckeditor5-mention/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-merge-fields](https://www.npmjs.com/package/@ckeditor/ckeditor5-merge-fields/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-minimap](https://www.npmjs.com/package/@ckeditor/ckeditor5-minimap/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-operations-compressor](https://www.npmjs.com/package/@ckeditor/ckeditor5-operations-compressor/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-page-break](https://www.npmjs.com/package/@ckeditor/ckeditor5-page-break/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-pagination](https://www.npmjs.com/package/@ckeditor/ckeditor5-pagination/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-paragraph](https://www.npmjs.com/package/@ckeditor/ckeditor5-paragraph/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-paste-from-office](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-paste-from-office-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office-enhanced/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-remove-format](https://www.npmjs.com/package/@ckeditor/ckeditor5-remove-format/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-restricted-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-restricted-editing/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-revision-history](https://www.npmjs.com/package/@ckeditor/ckeditor5-revision-history/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-select-all](https://www.npmjs.com/package/@ckeditor/ckeditor5-select-all/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-show-blocks](https://www.npmjs.com/package/@ckeditor/ckeditor5-show-blocks/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-slash-command](https://www.npmjs.com/package/@ckeditor/ckeditor5-slash-command/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-source-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-source-editing-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing-enhanced/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-special-characters](https://www.npmjs.com/package/@ckeditor/ckeditor5-special-characters/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-style](https://www.npmjs.com/package/@ckeditor/ckeditor5-style/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-template](https://www.npmjs.com/package/@ckeditor/ckeditor5-template/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-typing](https://www.npmjs.com/package/@ckeditor/ckeditor5-typing/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-undo](https://www.npmjs.com/package/@ckeditor/ckeditor5-undo/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-upload](https://www.npmjs.com/package/@ckeditor/ckeditor5-upload/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-uploadcare](https://www.npmjs.com/package/@ckeditor/ckeditor5-uploadcare/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-utils](https://www.npmjs.com/package/@ckeditor/ckeditor5-utils/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-widget](https://www.npmjs.com/package/@ckeditor/ckeditor5-widget/v/49.3.0): v49.2.1 => v49.3.0
* [@ckeditor/ckeditor5-word-count](https://www.npmjs.com/package/@ckeditor/ckeditor5-word-count/v/49.3.0): v49.2.1 => v49.3.0
* [ckeditor5](https://www.npmjs.com/package/ckeditor5/v/49.3.0): v49.2.1 => v49.3.0
* [ckeditor5-premium-features](https://www.npmjs.com/package/ckeditor5-premium-features/v/49.3.0): v49.2.1 => v49.3.0
</details>


## [49.2.1](https://github.com/ckeditor/ckeditor5/compare/v49.2.0...v49.2.1) (December 8, 2026)

We are happy to announce the release of CKEditor 5 v49.2.1.

### Release highlights

#### A note on release frequency

We are experimenting with more frequent releases so you can get fixes and improvements sooner. We would love to hear how this release schedule fits the way you plan and test upgrades.

### Bug fixes

* **[real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration), [track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: Suggestions created while the connection was temporarily down are no longer saved incomplete after reconnecting. Previously, this could permanently break documents containing table paste suggestions.
* **[find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace)**: The editor should no longer jump to the first search result when you type in the paragraph with the highlighted search result. If you edit or type over the highlighted result itself, nothing is highlighted and the "Replace" button is disabled until you move to another result.
* **[footnotes](https://www.npmjs.com/package/@ckeditor/ckeditor5-footnotes)**: The editor no longer crashes when `setData()` is called for an inline root that contains footnotes. Also, setting data for only some roots of a multi-root editor no longer removes footnotes from the other roots or the content of their definitions, even if the new data replaces or drops the footnotes list.
* **[format-painter](https://www.npmjs.com/package/@ckeditor/ckeditor5-format-painter)**: The format painter no longer removes block formatting, such as alignment or line height, table and table cell properties, or image styles and sizes from the content it is applied to.
* **[markdown-gfm](https://www.npmjs.com/package/@ckeditor/ckeditor5-markdown-gfm)**: Paste from Markdown no longer inserts raw Markdown after a key was pressed with <kbd>Shift</kbd>, for example a capital letter typed before a paste from the context menu. Markdown is now pasted as plain text only with the plain-text paste shortcut (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>V</kbd>, or <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>Shift</kbd>+<kbd>V</kbd> in Safari on macOS), and only for that one paste.
* **[paste-from-office-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office-enhanced)**: Numbers pasted from Microsoft Excel in the accounting format (or another format that fills the cell) now keep their right alignment in table cells with the default "General" alignment. Previously, they were pasted left-aligned because Excel does not export this alignment for such formats. This does not apply to content pasted in Safari, which does not pass Excel number formats.

  You can turn it off with the new `config.pasteFromOfficeEnhanced.preserveExcelNumberAlignment` option.
* **[show-blocks](https://www.npmjs.com/package/@ckeditor/ckeditor5-show-blocks)**: The element name labels displayed by the show blocks feature now have a consistent rectangular background. Before, the edge of the background followed the shape of the last letter of the element name, for example in the `P` or `H3` labels.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: Incorrect HTML structure of tables nested in containers (e.g. block quote, parent table) will now be correctly fixed on load. Before, such tables were skipped, which led to editor crashes.
* **[track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: Links to footnotes, footnote backlinks, and links to bookmarks now scroll to their targets inside the final content preview. Previously, the browser tried to jump to the matching element in the editor, under the preview dialog.

### Released packages

Check out the [Versioning policy](https://ckeditor.com/docs/ckeditor5/latest/framework/guides/support/versioning-policy.html) guide for more information.

<details>
<summary>Released packages (summary)</summary>

Other releases:

* [@ckeditor/ckeditor5-adapter-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-adapter-ckfinder/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-alignment](https://www.npmjs.com/package/@ckeditor/ckeditor5-alignment/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-autoformat](https://www.npmjs.com/package/@ckeditor/ckeditor5-autoformat/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-autosave](https://www.npmjs.com/package/@ckeditor/ckeditor5-autosave/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-basic-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-basic-styles/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-block-quote](https://www.npmjs.com/package/@ckeditor/ckeditor5-block-quote/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-bookmark](https://www.npmjs.com/package/@ckeditor/ckeditor5-bookmark/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-case-change](https://www.npmjs.com/package/@ckeditor/ckeditor5-case-change/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-ckbox](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckbox/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckfinder/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-clipboard](https://www.npmjs.com/package/@ckeditor/ckeditor5-clipboard/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-cloud-services](https://www.npmjs.com/package/@ckeditor/ckeditor5-cloud-services/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-code-block](https://www.npmjs.com/package/@ckeditor/ckeditor5-code-block/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-collaboration-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-collaboration-core/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-core/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-document-outline](https://www.npmjs.com/package/@ckeditor/ckeditor5-document-outline/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-easy-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-easy-image/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-editor-balloon](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-balloon/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-editor-classic](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-classic/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-editor-decoupled](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-decoupled/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-editor-inline](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-inline/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-editor-multi-root](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-multi-root/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-email](https://www.npmjs.com/package/@ckeditor/ckeditor5-email/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-emoji](https://www.npmjs.com/package/@ckeditor/ckeditor5-emoji/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-enter](https://www.npmjs.com/package/@ckeditor/ckeditor5-enter/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-essentials](https://www.npmjs.com/package/@ckeditor/ckeditor5-essentials/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-export-inline-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-inline-styles/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-export-pdf](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-pdf/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-export-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-word/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-font](https://www.npmjs.com/package/@ckeditor/ckeditor5-font/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-footnotes](https://www.npmjs.com/package/@ckeditor/ckeditor5-footnotes/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-format-painter](https://www.npmjs.com/package/@ckeditor/ckeditor5-format-painter/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-fullscreen](https://www.npmjs.com/package/@ckeditor/ckeditor5-fullscreen/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-heading](https://www.npmjs.com/package/@ckeditor/ckeditor5-heading/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-highlight](https://www.npmjs.com/package/@ckeditor/ckeditor5-highlight/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-horizontal-line](https://www.npmjs.com/package/@ckeditor/ckeditor5-horizontal-line/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-html-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-embed/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-html-support](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-support/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-icons](https://www.npmjs.com/package/@ckeditor/ckeditor5-icons/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-image/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-import-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-import-word/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-indent](https://www.npmjs.com/package/@ckeditor/ckeditor5-indent/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-language](https://www.npmjs.com/package/@ckeditor/ckeditor5-language/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-line-height](https://www.npmjs.com/package/@ckeditor/ckeditor5-line-height/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-link](https://www.npmjs.com/package/@ckeditor/ckeditor5-link/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-list](https://www.npmjs.com/package/@ckeditor/ckeditor5-list/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-list-multi-level](https://www.npmjs.com/package/@ckeditor/ckeditor5-list-multi-level/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-markdown-gfm](https://www.npmjs.com/package/@ckeditor/ckeditor5-markdown-gfm/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-media-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-media-embed/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-mention](https://www.npmjs.com/package/@ckeditor/ckeditor5-mention/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-merge-fields](https://www.npmjs.com/package/@ckeditor/ckeditor5-merge-fields/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-minimap](https://www.npmjs.com/package/@ckeditor/ckeditor5-minimap/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-operations-compressor](https://www.npmjs.com/package/@ckeditor/ckeditor5-operations-compressor/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-page-break](https://www.npmjs.com/package/@ckeditor/ckeditor5-page-break/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-pagination](https://www.npmjs.com/package/@ckeditor/ckeditor5-pagination/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-paragraph](https://www.npmjs.com/package/@ckeditor/ckeditor5-paragraph/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-paste-from-office](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-paste-from-office-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office-enhanced/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-remove-format](https://www.npmjs.com/package/@ckeditor/ckeditor5-remove-format/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-restricted-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-restricted-editing/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-revision-history](https://www.npmjs.com/package/@ckeditor/ckeditor5-revision-history/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-select-all](https://www.npmjs.com/package/@ckeditor/ckeditor5-select-all/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-show-blocks](https://www.npmjs.com/package/@ckeditor/ckeditor5-show-blocks/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-slash-command](https://www.npmjs.com/package/@ckeditor/ckeditor5-slash-command/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-source-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-source-editing-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing-enhanced/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-special-characters](https://www.npmjs.com/package/@ckeditor/ckeditor5-special-characters/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-style](https://www.npmjs.com/package/@ckeditor/ckeditor5-style/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-template](https://www.npmjs.com/package/@ckeditor/ckeditor5-template/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-typing](https://www.npmjs.com/package/@ckeditor/ckeditor5-typing/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-undo](https://www.npmjs.com/package/@ckeditor/ckeditor5-undo/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-upload](https://www.npmjs.com/package/@ckeditor/ckeditor5-upload/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-uploadcare](https://www.npmjs.com/package/@ckeditor/ckeditor5-uploadcare/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-utils](https://www.npmjs.com/package/@ckeditor/ckeditor5-utils/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-widget](https://www.npmjs.com/package/@ckeditor/ckeditor5-widget/v/49.2.1): v49.2.0 => v49.2.1
* [@ckeditor/ckeditor5-word-count](https://www.npmjs.com/package/@ckeditor/ckeditor5-word-count/v/49.2.1): v49.2.0 => v49.2.1
* [ckeditor5](https://www.npmjs.com/package/ckeditor5/v/49.2.1): v49.2.0 => v49.2.1
* [ckeditor5-premium-features](https://www.npmjs.com/package/ckeditor5-premium-features/v/49.2.1): v49.2.0 => v49.2.1
</details>

## [49.2.0](https://github.com/ckeditor/ckeditor5/compare/v49.1.0...v49.2.0) (December 2, 2026)

We are happy to announce the release of CKEditor 5 v49.2.0.

### Release highlights

#### ⭐ Editing Toolkit: compare against any stored version

[Compare](https://ckeditor.com/docs/ckeditor5/latest/features/editing-toolkit/compare/editing-toolkit-comparing-documents.html) in the Editing Toolkit now accepts three kinds of base version: a snapshot from the current session (still the most precise), a snapshot from an earlier session, for example from before a page reload, and plain HTML that your application already stores, for example in its database. With plain HTML, Compare finds what changed in the editor since that version and what changed in the incoming one, then merges both. This covers cases where no snapshot exists: [merging branched copies of a document](https://ckeditor.com/docs/ckeditor5/latest/features/editing-toolkit/use-cases/editing-toolkit-merge-branched-documents.html), bringing back edits made in an exported Word file, or updating a document through your API while others keep editing in real-time collaboration.

Snapshots also keep stable `data-id` attributes for the lifetime of the editor now, so consecutive AI requests refer to the same elements. See [Using an HTML string as a snapshot](https://ckeditor.com/docs/ckeditor5/latest/features/editing-toolkit/compare/editing-toolkit-comparing-documents.html#using-an-html-string-as-a-snapshot).

#### ⭐ CKEditor AI: suggest all changes and arrange Quick Actions

[AI Review](https://ckeditor.com/docs/ckeditor5/latest/features/ai/ckeditor-ai-review.html) can now turn all remaining changes into [Track Changes](https://ckeditor.com/docs/ckeditor5/latest/features/collaboration/track-changes/track-changes.html) suggestions in one click with "Suggest all" and "Suggest remaining", so a whole AI review goes through your usual approval flow. Such changes are marked "Suggested" instead of "Accepted", which is a minor breaking change if you read `AIReviewCheckResultChange#status`.

You can also shape the [AI Quick Actions](https://ckeditor.com/docs/ckeditor5/latest/features/ai/ckeditor-ai-actions.html#arranging-actions) menu to your product: `config.ai.quickActions.items` sets the order and categories of actions, and custom actions get their own category and icon. The AI Review navigation panel and the AI Chat preview balloon can be dragged aside when they cover the content.

#### Table row resize and formatting in new rows and columns

With the new `TableRowResize` plugin, users can resize a table row by dragging the bottom edge of a cell, or set an exact height in the table cell properties. In track changes mode, all row height changes in a table appear as a single format suggestion. See [Table column and row resize](https://ckeditor.com/docs/ckeditor5/latest/features/tables/tables-resize.html).

New rows and columns now keep the formatting of the row or column they were inserted next to, so users no longer restyle every added cell. With the [table cell properties](https://ckeditor.com/docs/ckeditor5/latest/features/tables/tables-styling.html#styles-of-new-rows-and-columns) feature enabled, this covers borders, background color, padding, and alignment. Text formatting carries over even without this feature, also when users press Tab in the last cell, paste into a table, or split a cell.

#### Text emoticons turn into emoji

Emoticons such as `:)`, `<3`, and `XD` now turn into emoji as users type, thanks to the new `emoticons` group of the [Automatic text transformation](https://ckeditor.com/docs/ckeditor5/latest/features/text-transformation.html) feature (the `TextTransformation` plugin). It inserts emoji characters directly, so it does not need the Emoji plugin. The group is enabled by default, so if you already load `TextTransformation`, your users get it after the upgrade. To keep emoticons as text, add `'emoticons'` to `config.typing.transformations.remove`. See [Disabling emoticons](https://ckeditor.com/docs/ckeditor5/latest/features/text-transformation.html#example-disabling-emoticons).

#### Multi-root editing in Angular

The [multi-root editor](https://ckeditor.com/docs/ckeditor5/latest/getting-started/setup/editor-types.html#multi-root-editor) gives one document several editable areas that share one toolbar, configuration, and undo stack, for example a page layout with a header, a main column, and a sidebar. Angular applications can now use it with the new `<ckeditor-multi-root>` component in `@ckeditor/ckeditor5-angular` v13.1.0. See the [Angular multi-root guide](https://ckeditor.com/docs/ckeditor5/latest/getting-started/installation/cloud/angular/angular-multiroot-cdn.html) and the [Angular v13.1.0 release notes](https://github.com/ckeditor/ckeditor5-angular/releases/tag/v13.1.0).

#### Other improvements and fixes

* **Proposed changes**: [Proposed changes](https://ckeditor.com/docs/ckeditor5/latest/features/editing-toolkit/compare/editing-toolkit-proposing-changes.html) now look and behave the same in [AI Chat](https://ckeditor.com/docs/ckeditor5/latest/features/ai/ckeditor-ai-chat.html) and the Editing Toolkit. Edits inside block quotes or layout tables show as smaller, separate changes, they apply faster, and split or merged paragraphs display correctly.
* **Real-time collaboration**: the editor starts faster, sessions created with initial data open reliably for every user, and users who went offline can rejoin their session in more cases. See [Real-time collaboration](https://ckeditor.com/docs/ckeditor5/latest/features/collaboration/real-time-collaboration/real-time-collaboration.html).
* **Comments and suggestions**: [inline annotations](https://ckeditor.com/docs/ckeditor5/latest/features/collaboration/annotations/annotations-display-mode.html) now open from their markers in a read-only editor too, and no longer take the focus away from forms that create suggestions, such as table properties. The [presence list](https://ckeditor.com/docs/ckeditor5/latest/features/collaboration/real-time-collaboration/users-in-real-time-collaboration.html#users-presence-list) marks you with "(you)".

### MINOR BREAKING CHANGES [ℹ️](https://ckeditor.com/docs/ckeditor5/latest/framework/guides/support/versioning-policy.html#major-and-minor-breaking-changes)

* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The `AIReviewCheckResultChange#status` of a change taken with the "Suggest" action in AI Review is now `'suggested'` instead of `'accepted'`, and `AIReviewCheckRun#acceptedChangesCount` no longer counts it. Use the new `AIReviewCheckRun#suggestedChangesCount` to count such changes.
* **[merge-fields](https://www.npmjs.com/package/@ckeditor/ckeditor5-merge-fields)**: The merge field preview badge icons and the block and image placeholders can be themed with the new `--ck-merge-fields-preview-badge-icon-color`, `--ck-merge-fields-preview-badge-warning-icon-color`, `--ck-merge-fields-block-placeholder-color`, and `--ck-merge-fields-image-placeholder-color` CSS custom properties. The block placeholder follows the block outline color by default, and the merge field icon in the badge uses the primary text color (`--ck-color-text-primary`). The badge icons are drawn on `::after`, the block placeholder on `::before`, and the image placeholder as a mask on the `img` element, so custom CSS that replaces the `content` of the badge or the `background-image` of a placeholder no longer applies.
* **[slash-command](https://www.npmjs.com/package/@ckeditor/ckeditor5-slash-command)**: The slash command list now shows each command on a single line, with an optional description after the title. The default commands no longer have descriptions, and some of them were renamed to match the menu bar (for example, "Insert table" is now "Table"). Their former descriptions and titles are now search aliases, so the commands can still be found by the same phrases.

  The `--ck-slash-command-description-width` CSS variable has been removed. Use `--ck-slash-command-button-width` (now `320px` by default) to change the list width. The icons no longer have a background, so the `--ck-slash-command-icon-background-color` and `--ck-slash-command-icon-border-radius` CSS variables have been removed too.

### Features

* **[mention](https://www.npmjs.com/package/@ckeditor/ckeditor5-mention), [source-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing), [ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui)**: Added theme tokens for the button states: `--ck-button-on-border`, `--ck-button-active-border-color`, `--ck-button-focus-shadow`, `--ck-button-disabled-focus-shadow`, and `--ck-button-focus-outline` with `--ck-button-focus-outline-offset` (the outline shows on keyboard focus only). Added `--ck-list-item-button-border` and `--ck-list-button-on-focus-border-color` for lists, and `--ck-editor-editable-border-color` and `--ck-editor-editable-focus-shadow` for the editing area. The default look does not change. Closes [#19351](https://github.com/ckeditor/ckeditor5/issues/19351).
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: `DocumentCompare#computePatch()` and `DocumentCompare#computeChanges()` can now take the original document data (a string, or an object keyed by root name) instead of a snapshot. This makes it possible to compute document diffs where a snapshot cannot be used, for example to merge two versions of a document into the editor.

  When the data is passed directly, a three-way diff is used: the original data is compared both with the current editor content and with the processed data, and both change sets are used to evaluate the final diff. Data IDs are not used in this case, elements are paired by their content.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: `DocumentCompare#computePatch()` and `DocumentCompare#computeChanges()` can now operate on a snapshot made in a past editing session (for example, before a page reload) or even for another document. Previously, such a snapshot could not be applied.

  When such a snapshot is passed, a three-way diff is used: the snapshot content is compared both with the current editor content and with the processed data, and both change sets are used to evaluate the final diff.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The "Complete" menu in AI Review now offers the "Suggest all" and "Suggest remaining" actions when track changes are available, so all remaining changes can be added as suggestions at once. While track changes mode is on, they take the place of the "Accept all" and "Accept remaining" actions.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: Introduced `config.ai.quickActions.items` to set the order of AI Quick Actions and their categories in the dropdown and the menu bar. Actions can also be moved to different categories, and new categories with their own label and icon can be added.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: Custom AI Quick Actions defined in `config.ai.quickActions.extraCommands` can now set the `group` (category) they belong to and their own `icon`. The icon is displayed when the action is at the top level of the AI Quick Actions list or in a toolbar.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The AI Review navigation panel can now be dragged away from the change it points at. The panel and the AI Chat preview balloon now stay where they were dropped while the user moves between changes, until the new "Reset position" button brings them back next to the active change.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The `data-id` attributes in snapshots created by `DocumentCompare#makeSnapshot()` are now stable for the lifetime of the editor instance.
* **[engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine)**: Introduced the `normalizeLengthStyleValue()` helper, which normalizes numerical style values so that equivalent notations of the same value are equal, for example `2.0em` and `2em`. See [#20272](https://github.com/ckeditor/ckeditor5/issues/20272).
* **[source-editing-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing-enhanced)**: The default theme of the enhanced source editing code editor reads its colors from the new `--ck-source-editing-enhanced-*` CSS custom properties: the background, text, cursor, gutter, active line, selection, and code completion list colors, and the syntax colors by role (for example `--ck-source-editing-enhanced-syntax-keyword-text-color`). The default look does not change, and the code editor can be themed together with the rest of the editor, also when CKEditor 5 is installed from CDN. The properties apply to the default theme only: the `'dark'` theme and dark custom themes keep their own colors, and a light custom theme overrides them for the parts it styles.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: Introduced the table row resize feature. Add the `TableRowResize` plugin to let users set the height of a table row by dragging the bottom edge of its cells, the same way the table column resize feature resizes columns. Closes [ckeditor/ckeditor5#11637](https://github.com/ckeditor/ckeditor5/issues/11637).

  Row heights are stored in pixels in the `height` style of `<tr>` elements. Heights in points, for example pasted from Microsoft Word or Google Docs, are converted to pixels. When the table cell properties feature is loaded, its "Height" field sets the height of the row instead of the cell.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: Rows and columns inserted into a table now keep the formatting of the row or column the user acted on. When the table cell properties feature is enabled, new cells inherit the cell styles of the corresponding cells (borders, background color, padding, and alignment). Typing in a new empty cell continues the text formatting found at the start of the corresponding cell, as well as its paragraph alignment. This applies to inserting rows above or below, inserting columns to the left or right, pressing <kbd>Tab</kbd> in the last table cell, expanding a table while pasting, and splitting a cell. Text formatting is also continued in editors without the table cell properties feature. Closes [#12712](https://github.com/ckeditor/ckeditor5/issues/12712).

  Rows and columns inserted at the boundary of the heading or footer section now become part of the section of the row or column the user acted on. For example, a row inserted below the last heading row becomes a heading row, and a row inserted above the first footer row becomes a footer row. Rows and columns added next to a table made of heading or footer rows only, or of heading columns only, still become regular body rows and columns.

  The `TableUtils#insertRows()` and `TableUtils#insertColumns()` methods accept the new `referenceRow` and `referenceColumn` options that enable this behavior. Calls without these options work as before.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: Added support for more size units to the `TableScroll` plugin. Previously, only the `%` and `px` units were supported. It now supports any unit specified in the width.
* **[track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: The table row resize feature is now supported in the track changes mode. Resizing table rows, by dragging their edges or with the "Height" field in the table cell properties, creates a format suggestion for the changed row, cell, and table heights. All height changes of a table are grouped in one suggestion.
* **[typing](https://www.npmjs.com/package/@ckeditor/ckeditor5-typing)**: Introduced the `emoticons` text transformation group. It changes text emoticons, such as `:)`, `<3`, or `XD`, into emoji while typing. The group is enabled by default, so editors that use `TextTransformation` with the default configuration will also change these emoticons. To disable the group, add `emoticons` to the `config.typing.transformations.remove` option. Closes [#17737](https://github.com/ckeditor/ckeditor5/issues/17737).

  To insert any emoji from the toolbar or by typing `:` and the emoji name, use the [emoji](https://ckeditor.com/docs/ckeditor5/latest/features/emoji.html) feature.

### Bug fixes

* **[emoji](https://www.npmjs.com/package/@ckeditor/ckeditor5-emoji), [find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace), [fullscreen](https://www.npmjs.com/package/@ckeditor/ckeditor5-fullscreen), [image](https://www.npmjs.com/package/@ckeditor/ckeditor5-image), [minimap](https://www.npmjs.com/package/@ckeditor/ckeditor5-minimap), [special-characters](https://www.npmjs.com/package/@ckeditor/ckeditor5-special-characters), [style](https://www.npmjs.com/package/@ckeditor/ckeditor5-style), [widget](https://www.npmjs.com/package/@ckeditor/ckeditor5-widget)**: Several feature packages read the semantic color roles instead of the foundation color tokens. The default look does not change, except that the fullscreen sidebar header uses the UI text color (`--ck-color-text`) when the document outline styles are not loaded. Before, it took the text color of the page. The changed parts:

  * Borders and dividers in the special characters, image insert, emoji, and style UI follow `--ck-color-border-control` and `--ck-color-divider`.
  * The minimap background, the widget resize handle border, the style previews, and the focus ring gaps in the special characters and emoji grids follow `--ck-color-surface-canvas`.
  * The image upload icon follows `--ck-color-text-inverse` and `--ck-color-feedback-success`.
  * The find and replace results counter text color can be set with the new `--ck-find-and-replace-form-results-counter-text-color` CSS custom property.

  A theme that sets these roles to a custom value also changes these parts.
* **[editor-classic](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-classic), [engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine), [utils](https://www.npmjs.com/package/@ckeditor/ckeditor5-utils)**: The sticky toolbar of the classic editor no longer covers the selection when the editor is placed in a scrollable container and the toolbar sticks to the top of that container. Before, the container was scrolled so that the selection ended up behind the toolbar. Integrations with their own sticky UI can use the new `getAncestorScrollPadding` option of the `EditingView#scrollToTheSelection` event data for the same purpose. Closes [#20265](https://github.com/ckeditor/ckeditor5/issues/20265).
* **[emoji](https://www.npmjs.com/package/@ckeditor/ckeditor5-emoji), [mention](https://www.npmjs.com/package/@ckeditor/ckeditor5-mention)**: The emoji hint ("Keep on typing to see the emoji.") no longer shows a focus ring when the emoji suggestion list opens. The mention list no longer shows the focus ring on a disabled item that is the only item in the list.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: AI Review now marks a change taken with the "Suggest" action as "Suggested" instead of "Accepted".
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: Improve styling of the "Proposed changes" component when used outside the AI chat.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: AI Chat and Editing Toolkit now correctly present split and merge changes in the proposed changes sidebar UI component.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The eye toggle in the AI Review navigation panel now says "Expand all underlines" and "Collapse to underlines" instead of "Show changes" and "Hide changes", so it is clear that it affects all changes in the document.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: AI changes that insert a table, or another element inserted as a whole, with block quotes or other container elements inside can now be previewed and applied. Previously, such changes were reported as not supported by the editor, or the container elements ended up nested in themselves.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: Clicking a link in a change proposed by AI Chat, AI Quick Actions, or AI Review no longer opens the link.
* **[clipboard](https://www.npmjs.com/package/@ckeditor/ckeditor5-clipboard)**: The drag and drop target line is now shown in the right place when the editor's overlay layer is placed in a positioned or scrolled container, for example, when the editor is in a scrollable shadow tree. Before, the line was moved by the container's offset and moved twice as far as the content when the container was scrolled.
* **[clipboard](https://www.npmjs.com/package/@ckeditor/ckeditor5-clipboard)**: Content dragged out of the editor into another field, for example a plain text input, is no longer lost. Closes [#20274](https://github.com/ckeditor/ckeditor5/issues/20274).
* **[collaboration-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-collaboration-core)**: The balloon of an inline suggestion keeps the shadow of other balloons (`--ck-shadow-surface-floating`) while the suggestion is focused. Before, the shadow became smaller on focus. Its focus shadow also follows `--ck-interactive-focus-shadow`.
* **[comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments)**: Inline annotations are now displayed after clicking a comment or a suggestion marker when the editor is in read-only mode. Closes [ckeditor/ckeditor5#16238](https://github.com/ckeditor/ckeditor5/issues/16238).
* **[comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments)**: A comment thread whose commented content was removed uses the neutral border color (`--ck-color-border-container`) for its annotation type border again, instead of the comment accent. The border is visible only in a theme that sets `--ck-annotation-type-border-width`.
* **[comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments)**: The inline annotation no longer takes the focus away from a balloon form, for example, the table properties form, when the form creates a suggestion. Clicking the same place in a comment or a suggestion marker also reopens its inline annotation after it was closed with the Esc key.
* **[core](https://www.npmjs.com/package/@ckeditor/ckeditor5-core)**: The Czech labels of the "Wrap text" and "Break text" image and media style buttons are no longer swapped.

  Thanks to [@jakubpivonka](https://github.com/jakubpivonka).
* **[document-outline](https://www.npmjs.com/package/@ckeditor/ckeditor5-document-outline)**: The document outline in a multi-root editor no longer highlights a heading from the bottom of the viewport when the next root starts to scroll into view.
* **[engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine)**: The browser spell checker should no longer mark the last word of a formatted text as misspelled when typing right after it, for example after using an autoformat such as `**bold**` or after turning off bold or italic at the end of a word. Closes [#20267](https://github.com/ckeditor/ckeditor5/issues/20267).
* **[engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine)**: The editor no longer crashes when an attribute is set on a range that covers several adjacent text insertions made in the same change block. Closes [#20270](https://github.com/ckeditor/ckeditor5/issues/20270).
* **[find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace)**: The editor no longer crashes when a root containing search results is detached in a multi-root editor.
* **[find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace)**: The find and replace feature should no longer match the text inserted by the replace button. Previously, if the replacement text contained the search phrase (for example, when replacing "Hello" with "HelloHello"), the highlight stayed on or wrapped back to the inserted text instead of moving to the next result, and subsequent replacements kept modifying it endlessly. Starting a new search still finds such matches.
* **[font](https://www.npmjs.com/package/@ckeditor/ckeditor5-font)**: Font sizes written in a different notation than the configured options, for example `2.0em` or `02PX` for the `2em` or `2px` options, are now matched with these options. Previously, such values were not marked as active in the font size dropdown and the menu bar, and they were dropped on upcast when `fontSize.supportAllValues` was disabled. Closes [#20272](https://github.com/ckeditor/ckeditor5/issues/20272).

  With `fontSize.supportAllValues` enabled, all numerical font sizes in the loaded content are now normalized, including the ones not present in the configuration. For example, `13.50px` is now output as `13.5px`.
* **[footnotes](https://www.npmjs.com/package/@ckeditor/ckeditor5-footnotes)**: Footnotes inserted into a root of a multi-root editor are now numbered in the order of roots, even if the roots between it and the next root containing footnotes have no footnotes. Previously, such footnotes were appended to the end of the list and received a higher number than footnotes from the later roots.
* **[image](https://www.npmjs.com/package/@ckeditor/ckeditor5-image)**: Keyboard navigation in the insert image dropdown now uses the <kbd>↑</kbd> and <kbd>↓</kbd> keys instead of <kbd>Tab</kbd>, like in other list-like dropdowns. If the dropdown contains a view other than a button, for example, a text field added by a custom integration, <kbd>Tab</kbd> is still used, so the arrow keys can move the caret in that field. Closes [#20256](https://github.com/ckeditor/ckeditor5/issues/20256).

  Thanks to [@VladyslavLevoshko](https://github.com/VladyslavLevoshko).
* **[line-height](https://www.npmjs.com/package/@ckeditor/ckeditor5-line-height)**: Line heights written in a different notation than the configured options, for example `2.0` or `02.50` for the `2` or `2.5` options, are now matched with these options. Previously, such values were dropped on upcast, or, when `lineHeight.supportAllValues` was enabled, they were not marked as active in the line height dropdown and the menu bar and were kept even when equal to `lineHeight.defaultValue`. See [ckeditor/ckeditor5#20272](https://github.com/ckeditor/ckeditor5/issues/20272).

  With `lineHeight.supportAllValues` enabled, all numerical line heights in the loaded content are now normalized, including the ones not present in the configuration. For example, `1.750` is now output as `1.75`.
* **[link](https://www.npmjs.com/package/@ckeditor/ckeditor5-link)**: Going back from the link form or the link properties view to the link toolbar, also by submitting the form, now moves the focus back to the toolbar button that had focus before. Previously, the focus went to the editing area, so keyboard users had to focus the toolbar again. Closes [#18013](https://github.com/ckeditor/ckeditor5/issues/18013).
* **[list](https://www.npmjs.com/package/@ckeditor/ckeditor5-list)**: Inserting or pasting content, such as a table, an image, paragraphs, or list items, at the beginning of a list no longer changes the style, start index, or reversed order of the whole list. Closes [#20264](https://github.com/ckeditor/ckeditor5/issues/20264).
* **[paste-from-office](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office)**: Style definitions that Microsoft Excel places inside the pasted content are now kept for style processing instead of being discarded. Recent desktop Excel builds and Excel Online use this clipboard format. The style definitions are still not pasted as visible text. See [#20188](https://github.com/ckeditor/ckeditor5/issues/20188). Closes [#20268](https://github.com/ckeditor/ckeditor5/issues/20268).
* **[paste-from-office-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office-enhanced)**: Tables pasted from Microsoft Excel now keep their cell formatting, such as borders, background colors, bold text, and font colors and sizes. Previously, the formatting was lost when Excel placed the cell styles inside the pasted content, as recent desktop Excel builds and Excel Online do. See [ckeditor/ckeditor5#20268](https://github.com/ckeditor/ckeditor5/issues/20268).
* **[real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration)**: Users can now reconnect to a flushed editing session if nobody else changed the document while they were offline. Before, with revision history enabled, such a reconnection always ended with a read-only editor and the "Synchronization issue" warning.
* **[real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration)**: Fixed the editor failing to initialize when connecting to a real-time collaboration session created with the `use_initial_data: true` option. The second and subsequent clients could fail with the `attribute-operation-attribute-exists` error, for example when the initial data contained a list with formatted items, and the session could no longer be used.
* **[revision-history](https://www.npmjs.com/package/@ckeditor/ckeditor5-revision-history)**: Fixed an error that resulted in a corrupted revision that had changes attributed to a `null` user which led to further problems.

  The revision was corrupted when an offline user reconnected to an editing session, for which the current revision had started in an earlier editing session and was continued (`config.revisionHistory.resumeUnsavedRevision` set to `true` (default)).
* **[revision-history](https://www.npmjs.com/package/@ckeditor/ckeditor5-revision-history)**: The "Back to editing" button in the revision viewer now uses the styles of the other action buttons. It follows the theme customizations of action buttons and no longer turns light gray while it is pressed.
* **[slash-command](https://www.npmjs.com/package/@ckeditor/ckeditor5-slash-command)**: The Emoji and Footnote slash commands now show translated titles instead of always displaying them in English.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: Inserting several rows or columns inside the heading section of a table no longer leaves some of the new cells marked as regular data cells.

  Inserting rows into the heading section of a table whose columns are all heading columns, or columns into the heading section of a table whose rows are all heading rows, no longer expands the heading section over the whole table. It also no longer removes the footer rows of such a table.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: The column resize cursor no longer disappears while dragging a column edge when the editor is in a shadow root.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: The `height` attribute of a table cell that also has the `height` style, for example in a table pasted from Microsoft Excel, is no longer kept by General HTML Support. Removing the cell height in the table cell properties now makes the cell lower.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: The `mergeTableCells` command and the directional merge commands (`mergeTableCellRight`, `mergeTableCellLeft`, `mergeTableCellUp` and `mergeTableCellDown`) are now disabled when the selection contains both header and data cells. Previously, they were reported as enabled in this case, even though such cells cannot be merged.
* **[table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table)**: Content tables no longer turn into layout tables when the editor data is loaded again with `config.table.tableLayout.preferredExternalTableType` set to `'layout'`. The `content-table` class on the `<figure>` that wraps a table now takes precedence over this setting, so content tables keep their captions, header rows and footer rows.
* **[track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: Splitting a suggestion that was split before no longer causes an error in real-time collaboration when the other part of the original suggestion was already accepted or rejected.
* **[ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui)**: The sticky toolbar is now positioned correctly when an ancestor of the editor becomes the containing block of fixed elements, for example, because it has a CSS transform, a filter, layout containment, or a `will-change` declaration. Before, the toolbar was placed at the wrong offset and scrolled away with the content in such a layout. Closes [#18328](https://github.com/ckeditor/ckeditor5/issues/18328).
* **[ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui)**: Every `aria-live` announcement now stays in its region for 5 seconds before it is removed. Previously, a single timer removed the oldest announcement every 5 seconds, so an announcement could be removed right after it was added, before a screen reader read it. The editor no longer runs this timer when there is nothing to remove, so an idle editor does not wake up the browser every 5 seconds.
* **[ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui)**: Balloons, for example the link toolbar, now hide when the editor is hidden with `content-visibility: hidden`, as they already did for `display: none`. Before, they stayed on screen over the hidden editor. Closes [#20276](https://github.com/ckeditor/ckeditor5/issues/20276).

### Other changes

* **[ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui), [widget](https://www.npmjs.com/package/@ckeditor/ckeditor5-widget)**: The focus styles of the accessibility help dialog and of focused widgets read the semantic focus roles (`--ck-interactive-focus-ring` and `--ck-interactive-focus-shadow`) instead of the foundation focus tokens, so overriding these roles also changes them. The "Powered by" and evaluation badges placed on the editor border take the width and style of their border from `--ck-interactive-focus-ring`. The default look does not change.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The Editing Toolkit now highlights a proposed change that only inserts content together with a few surrounding words, so it is easier to spot in the document. Undoing and redoing an accepted proposed change now keeps its state in line with the document.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The focus styles of the AI form and the AI review check list read the semantic focus roles (`--ck-interactive-focus-ring` and `--ck-interactive-focus-shadow`) instead of the foundation focus tokens, so overriding these roles also changes them. Overriding the legacy `--ck-focus-outer-shadow` also changes their focus shadow. The default look does not change.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The active change in AI Review and AI Chat now has a stronger fill, both in the content and on its card, so it is easier to spot.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: The default value of the `config.ai.review.autoAdvanceDelay` and `config.ai.chat.autoAdvanceDelay` configuration options and the `autoAdvanceDelay` option of the Editing Toolkit `createController()` method changed from 600 to 400 milliseconds.
* **[ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai)**: Improved how AI Chat shows and applies proposed changes.

  Changes inside nested content, such as block quotes or layout tables, are now shown as separate, smaller changes. Applying the changes is faster, and outdated changes are detected more reliably.
* **[engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine)**: The selection observer no longer runs a timer for the whole editor lifetime, so an idle editor does not wake up the browser every second. The protection against an infinite selection loop works as before.
* **[merge-fields](https://www.npmjs.com/package/@ckeditor/ckeditor5-merge-fields)**: The status in the merge field balloon (for example, "Value not available.") has a transparent background and the UI font size (14px), without the extra line height. The font size can be set with the new `--ck-merge-fields-form-status-font-size` CSS custom property. The vertical padding of merge fields can also be set with `--ck-merge-fields-padding-block`, the new name of `--ck-merge-fields-paddings-vertical`, which keeps working.
* **[real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration)**: The presence list now shows "(you)" next to the name of the local user in the avatar tooltip and in the dropdown with all connected users. In the dropdown, the local user is also separated from the other users with a divider.
* **[real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration)**: Improved the real-time collaboration performance by fetching the initial data with referenced users, and the latest revision in parallel, which makes the editor start faster.
* **[track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes)**: In the track changes mode, changing the height in the table properties or table cell properties form now creates a separate format suggestion. The height is no longer a part of the "change table properties" or "change table cell properties" suggestion, so discarding that suggestion does not change the height. Suggestions created in earlier versions work as before.
* **[ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui)**: The switch button background now reads `--ck-transition-duration-surface`, and the label of a selected list item reads `--ck-color-interactive-primary-text`, so overriding these roles also changes these components. The default look does not change.
* **[utils](https://www.npmjs.com/package/@ckeditor/ckeditor5-utils)**: Balloons, tooltips, and the block toolbar button are now placed next to what they point at when the editor or its overlay container (`config.ui.overlayContainer`) is slotted into a `position: fixed` element of a shadow tree, such as a modal `<dialog>`, a popover, or a fixed panel of a web component, also when a `display: contents` element sits between the slot and that element.

### Released packages

Check out the [Versioning policy](https://ckeditor.com/docs/ckeditor5/latest/framework/guides/support/versioning-policy.html) guide for more information.

<details>
<summary>Released packages (summary)</summary>

Minor releases (contain minor breaking changes):

* [@ckeditor/ckeditor5-ai](https://www.npmjs.com/package/@ckeditor/ckeditor5-ai/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-merge-fields](https://www.npmjs.com/package/@ckeditor/ckeditor5-merge-fields/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-slash-command](https://www.npmjs.com/package/@ckeditor/ckeditor5-slash-command/v/49.2.0): v49.1.0 => v49.2.0

Releases containing new features:

* [@ckeditor/ckeditor5-mention](https://www.npmjs.com/package/@ckeditor/ckeditor5-mention/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-source-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-ui](https://www.npmjs.com/package/@ckeditor/ckeditor5-ui/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-engine](https://www.npmjs.com/package/@ckeditor/ckeditor5-engine/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-source-editing-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-source-editing-enhanced/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-table](https://www.npmjs.com/package/@ckeditor/ckeditor5-table/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-track-changes](https://www.npmjs.com/package/@ckeditor/ckeditor5-track-changes/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-typing](https://www.npmjs.com/package/@ckeditor/ckeditor5-typing/v/49.2.0): v49.1.0 => v49.2.0

Other releases:

* [@ckeditor/ckeditor5-adapter-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-adapter-ckfinder/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-alignment](https://www.npmjs.com/package/@ckeditor/ckeditor5-alignment/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-autoformat](https://www.npmjs.com/package/@ckeditor/ckeditor5-autoformat/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-autosave](https://www.npmjs.com/package/@ckeditor/ckeditor5-autosave/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-basic-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-basic-styles/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-block-quote](https://www.npmjs.com/package/@ckeditor/ckeditor5-block-quote/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-bookmark](https://www.npmjs.com/package/@ckeditor/ckeditor5-bookmark/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-case-change](https://www.npmjs.com/package/@ckeditor/ckeditor5-case-change/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-ckbox](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckbox/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-ckfinder](https://www.npmjs.com/package/@ckeditor/ckeditor5-ckfinder/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-clipboard](https://www.npmjs.com/package/@ckeditor/ckeditor5-clipboard/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-cloud-services](https://www.npmjs.com/package/@ckeditor/ckeditor5-cloud-services/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-code-block](https://www.npmjs.com/package/@ckeditor/ckeditor5-code-block/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-collaboration-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-collaboration-core/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-comments](https://www.npmjs.com/package/@ckeditor/ckeditor5-comments/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-core](https://www.npmjs.com/package/@ckeditor/ckeditor5-core/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-document-outline](https://www.npmjs.com/package/@ckeditor/ckeditor5-document-outline/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-easy-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-easy-image/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-editor-balloon](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-balloon/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-editor-classic](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-classic/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-editor-decoupled](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-decoupled/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-editor-inline](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-inline/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-editor-multi-root](https://www.npmjs.com/package/@ckeditor/ckeditor5-editor-multi-root/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-email](https://www.npmjs.com/package/@ckeditor/ckeditor5-email/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-emoji](https://www.npmjs.com/package/@ckeditor/ckeditor5-emoji/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-enter](https://www.npmjs.com/package/@ckeditor/ckeditor5-enter/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-essentials](https://www.npmjs.com/package/@ckeditor/ckeditor5-essentials/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-export-inline-styles](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-inline-styles/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-export-pdf](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-pdf/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-export-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-export-word/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-find-and-replace](https://www.npmjs.com/package/@ckeditor/ckeditor5-find-and-replace/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-font](https://www.npmjs.com/package/@ckeditor/ckeditor5-font/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-footnotes](https://www.npmjs.com/package/@ckeditor/ckeditor5-footnotes/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-format-painter](https://www.npmjs.com/package/@ckeditor/ckeditor5-format-painter/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-fullscreen](https://www.npmjs.com/package/@ckeditor/ckeditor5-fullscreen/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-heading](https://www.npmjs.com/package/@ckeditor/ckeditor5-heading/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-highlight](https://www.npmjs.com/package/@ckeditor/ckeditor5-highlight/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-horizontal-line](https://www.npmjs.com/package/@ckeditor/ckeditor5-horizontal-line/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-html-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-embed/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-html-support](https://www.npmjs.com/package/@ckeditor/ckeditor5-html-support/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-icons](https://www.npmjs.com/package/@ckeditor/ckeditor5-icons/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-image](https://www.npmjs.com/package/@ckeditor/ckeditor5-image/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-import-word](https://www.npmjs.com/package/@ckeditor/ckeditor5-import-word/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-indent](https://www.npmjs.com/package/@ckeditor/ckeditor5-indent/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-language](https://www.npmjs.com/package/@ckeditor/ckeditor5-language/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-line-height](https://www.npmjs.com/package/@ckeditor/ckeditor5-line-height/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-link](https://www.npmjs.com/package/@ckeditor/ckeditor5-link/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-list](https://www.npmjs.com/package/@ckeditor/ckeditor5-list/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-list-multi-level](https://www.npmjs.com/package/@ckeditor/ckeditor5-list-multi-level/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-markdown-gfm](https://www.npmjs.com/package/@ckeditor/ckeditor5-markdown-gfm/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-media-embed](https://www.npmjs.com/package/@ckeditor/ckeditor5-media-embed/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-minimap](https://www.npmjs.com/package/@ckeditor/ckeditor5-minimap/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-operations-compressor](https://www.npmjs.com/package/@ckeditor/ckeditor5-operations-compressor/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-page-break](https://www.npmjs.com/package/@ckeditor/ckeditor5-page-break/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-pagination](https://www.npmjs.com/package/@ckeditor/ckeditor5-pagination/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-paragraph](https://www.npmjs.com/package/@ckeditor/ckeditor5-paragraph/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-paste-from-office](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-paste-from-office-enhanced](https://www.npmjs.com/package/@ckeditor/ckeditor5-paste-from-office-enhanced/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-real-time-collaboration](https://www.npmjs.com/package/@ckeditor/ckeditor5-real-time-collaboration/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-remove-format](https://www.npmjs.com/package/@ckeditor/ckeditor5-remove-format/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-restricted-editing](https://www.npmjs.com/package/@ckeditor/ckeditor5-restricted-editing/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-revision-history](https://www.npmjs.com/package/@ckeditor/ckeditor5-revision-history/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-select-all](https://www.npmjs.com/package/@ckeditor/ckeditor5-select-all/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-show-blocks](https://www.npmjs.com/package/@ckeditor/ckeditor5-show-blocks/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-special-characters](https://www.npmjs.com/package/@ckeditor/ckeditor5-special-characters/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-style](https://www.npmjs.com/package/@ckeditor/ckeditor5-style/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-template](https://www.npmjs.com/package/@ckeditor/ckeditor5-template/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-undo](https://www.npmjs.com/package/@ckeditor/ckeditor5-undo/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-upload](https://www.npmjs.com/package/@ckeditor/ckeditor5-upload/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-uploadcare](https://www.npmjs.com/package/@ckeditor/ckeditor5-uploadcare/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-utils](https://www.npmjs.com/package/@ckeditor/ckeditor5-utils/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-widget](https://www.npmjs.com/package/@ckeditor/ckeditor5-widget/v/49.2.0): v49.1.0 => v49.2.0
* [@ckeditor/ckeditor5-word-count](https://www.npmjs.com/package/@ckeditor/ckeditor5-word-count/v/49.2.0): v49.1.0 => v49.2.0
* [ckeditor5](https://www.npmjs.com/package/ckeditor5/v/49.2.0): v49.1.0 => v49.2.0
* [ckeditor5-premium-features](https://www.npmjs.com/package/ckeditor5-premium-features/v/49.2.0): v49.1.0 => v49.2.0
</details>

---

To see all releases, visit the [release page](https://github.com/ckeditor/ckeditor5/releases).
