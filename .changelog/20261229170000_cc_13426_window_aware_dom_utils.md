---
type: Feature
scope:
  - ckeditor5-utils
  - ckeditor5-core
---

The DOM utilities now work for elements in an iframe or in another window. `Rect`, `getOptimalPosition()` and the other measuring helpers read the viewport, the scroll and the styles from the window of the element they measure. `ResizeObserver` observes an element from the window of its document. The DOM type checks and the textarea checks accept elements from other windows, including elements created in the main window and then moved to another one. The new `getWindow()`, `isDomEventTarget()` and `isHtmlElement()` helpers replace the global `window` and the `instanceof` checks that fail across windows. `getConstrainedViewportRect()`, `getVisualViewportOffset()`, `getElementFromPoint()` and `collectStylesheets()` accept an optional window or document. Without it, they use the global one, as before.
