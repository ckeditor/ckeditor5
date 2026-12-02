---
menu-title: List properties
meta-title: List properties | CKEditor 5 Documentation
meta-description: Change the various properties of the ordered and unordered lists in CKEditor 5, such as marker styles, ordering and starting number.
category: features-lists
order: 40
badges: [ premium ]
---

# List properties

Besides the basic functionality of creating ordered and unordered lists, CKEditor&nbsp;5 offers formatting tools that let you control the lists. You can enable features such as customizing list markers with additional styles, setting the start index, or reversing the list order separately or all at once. Check out the individual demos below or see all list properties working together in the {@link examples/builds/full-featured-editor feature-rich editor example}.

{@snippet getting-started/unlock-feature}

## List styles

The list style feature introduces more styles for the list item markers. When {@link module:list/listconfig~ListPropertiesConfig#styles enabled}, it adds three styles for unordered lists and six styles for ordered lists to choose from. The user will be able to set or change the list style via the dropdown. It opens when you click the arrow next to the appropriate list button in the toolbar.

### Available list styles

The following unordered list styles are available:

* `disk` (•)
* `circle` (◦)
* `square` (▪)

The following ordered list styles are available:

* `decimal` (1.)
* `decimal-leading-zero` (01.)
* `lower-roman` (i.)
* `upper-roman` (I.)
* `lower-latin` (a.)
* `upper-latin` (A.)

Additional numbering style that {@link features/lists#enabling-specific-enumerators needs configuration}:

* arabic-indic numbers (١.)

### Demo

In the editor below, use the ordered {@icon @ckeditor/ckeditor5-icons/theme/icons/numbered-list.svg Insert ordered list} or unordered list dropdown {@icon @ckeditor/ckeditor5-icons/theme/icons/bulleted-list.svg Insert unordered list} to choose the desired marker type for each list.

{@snippet features/lists-style}

## List start index

The list start index feature allows the user to choose the starting point of an ordered list. By default, this would be `1` (or `A`, or `I` &ndash; see the [list styles section](#list-styles)). Sometimes you may want to start a list with some other digit or letter, though.

When this feature is {@link module:list/listconfig~ListPropertiesConfig#startIndex enabled}, an extra dropdown option is available in the ordered list toolbar button. Thanks to it, the user may set or change the starting marker.

### Demo

In the editor below, notice how the ordering continues in the second list. To achieve continuous numbering of all spaceships from the example, go to the first item of the last list. Then use the ordered list {@icon @ckeditor/ckeditor5-icons/theme/icons/numbered-list.svg Insert ordered list} dropdown input field to set the start index.

{@snippet features/lists-index}

## Reversed list

The reversed list feature lets the user reverse the numbering order of a list, changing it from ascending to descending. This is useful in countdowns and things-to-do lists that need to reproduce steps in a reversed order (for example, in disassembly instructions).

When this feature is {@link module:list/listconfig~ListPropertiesConfig#reversed enabled}, an extra dropdown switch is available in the ordered list toolbar button. Thanks to it,  the user may reverse the order of a list with a single click.

### Demo

Click the second list and use the ordered list {@icon @ckeditor/ckeditor5-icons/theme/icons/numbered-list.svg Insert ordered list} dropdown switch to choose whether to reverse the numbering order.

{@snippet features/lists-reversed}

<info-box info>
	You can see all the list properties together in action in the {@link examples/builds/full-featured-editor Feature-rich editor} and {@link examples/builds/document-editor Document editor} examples.
</info-box>

## List item marker formatting

The list item marker formatting feature automatically applies text formatting to list item markers when the entire content of the list item shares the same formatting. It integrates with the {@link features/font font feature} and {@link features/basic-styles basic styles feature}, supporting the following formatting options:

* **Bold** and **italic** (from basic styles),
* **Font color**, **font size**, and **font family** (from font).

When this feature is enabled, if the whole list item content is consistently styled using any of the supported formats, the bullet or number marker will reflect the same style automatically. For example, if a list item is entirely bold, its marker will appear bold as well.

The marker can also reflect the styles of the block that starts the list item. This is disabled by default, see [Markers of list items that start with a heading or a styled block](#markers-of-list-items-that-start-with-a-heading-or-a-styled-block) below. When it is enabled and the first block of a bulleted or numbered list item is a {@link features/headings heading} or has a block style applied with the {@link features/style style feature} (for example, `<p class="lead">`), the marker takes the font size, font family, font weight, font style, and color of that block. This includes the styles defined in your own style sheets, so a heading in a list looks the same as its marker.

### Demo

Select the entire content of a list item and apply a format like bold, italic, or a font style. If the whole item is formatted, the list marker will automatically update to match.

{@snippet features/lists-marker-formatting}

### Styling the markers with CSS

For every supported format, the feature adds a class to the `<li>` element. When the format carries a value, it also sets a CSS variable on the same element:

| Format      | Class                        | CSS variable                           |
| ----------- | ---------------------------- | -------------------------------------- |
| Bold        | `ck-list-marker-bold`        | &ndash;                                |
| Italic      | `ck-list-marker-italic`      | &ndash;                                |
| Font color  | `ck-list-marker-color`       | `--ck-content-list-marker-color`       |
| Font family | `ck-list-marker-font-family` | `--ck-content-list-marker-font-family` |
| Font size   | `ck-list-marker-font-size`   | `--ck-content-list-marker-font-size`   |

The content styles use these classes and variables to style the `::marker` pseudo-element of the list item. Font size is an exception: the variable holds numerical sizes, while the default named presets use dedicated classes, as described in the note below.

The feature sets the variables on the `<li>` element itself, so redefining them in `:root` does not affect formatted items. To take control of a marker style, declare the property for the marker directly. The CSS below keeps one font family for all markers, while bold, italic, font color, and font size still follow the content of the item:

```css
.ck-content ol > li.ck-list-marker-font-family::marker,
.ck-content ul > li.ck-list-marker-font-family::marker {
	font-family: var(--ck-content-font-family);
}
```

<info-box info>
	By default, the {@link features/font#configuring-the-font-size-feature font size feature} uses named presets. For a preset, the feature adds the `ck-list-marker-font-size-tiny`, `ck-list-marker-font-size-small`, `ck-list-marker-font-size-big`, or `ck-list-marker-font-size-huge` class to the list item, and the marker size comes from the matching `--ck-content-font-size-*` variable. The `ck-list-marker-font-size` class and the `--ck-content-list-marker-font-size` variable are used when the feature is configured with {@link features/font#using-numerical-values numerical values}. Include all these classes in your selector if you want every marker to keep one size.
</info-box>

### Markers of list items that start with a heading or a styled block

To make the marker follow the block that starts the list item, set the {@link module:list/listconfig~ListConfig#enableListItemMarkerFromFirstBlock `list.enableListItemMarkerFromFirstBlock`} option to `true`. It requires list item marker formatting to be enabled (which is the default):

```js
ClassicEditor
	.create( {
		attachTo: document.querySelector( '#editor' ),
		// ... Other configuration options ...
		list: {
			enableListItemMarkerFromFirstBlock: true
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```

When the marker follows the block that starts the list item, the feature adds the `ck-list-marker-from-first-block` class to the `<li>` element. The content styles then render the marker with the first child of the list item instead of the `<li>` element itself:

```css
.ck-content li.ck-list-marker-from-first-block {
	display: block;
}

.ck-content li.ck-list-marker-from-first-block > :first-child {
	display: list-item;
}
```

The block stays in the same list, so the numbering continues, and the marker keeps the list style type, such as `upper-roman`. Formatting applied to the whole content of the list item, for example a smaller font size of the entire heading text, still takes precedence over the styles of the block.

If you style the markers with your own CSS, target the first child of such list items as well. Rules for the `::marker` of the `<li>` element itself (for example `.ck-content li::marker { color: gray; }` or a list item style from the style feature) do not apply to these list items, because the marker belongs to the block:

```css
.ck-content li::marker,
.ck-content li.ck-list-marker-from-first-block > :first-child::marker {
	color: gray;
}
```

<info-box info>
	This applies only to bulleted and numbered lists with native markers. To-do lists and {@link features/multi-level-lists multi-level lists} render their own markers, so their list items never get the `ck-list-marker-from-first-block` class. A multi-level list marker is rendered inside the block, so it reflects the block styles anyway. A feature that renders its own markers can opt out by listening to the decorated `ListFormatting#canRenderMarkerInBlock()` method.

	Code blocks and other `<pre>` and `<div>` elements keep the default marker, even if they have a style from the {@link features/style style feature}. These elements have no semantic role of their own, so with the marker they would be exposed to assistive technologies as nested list items.

	The marker is rendered by the first child element of the list item. If your integration inserts a custom element before the first block of a bulleted or numbered list item (for example, with a custom list item marker downcast strategy), do not enable this option or override the styles above.
</info-box>

Because the marker belongs to the block, your own CSS for that block affects the marker, too. Check these rules before you enable the option:

* `display`: The content styles set `display: list-item` on the block, so a block with its own `display` value (for example, `h2 { display: flex; }` for a heading with an anchor icon) loses it. If your rule wins instead (a more specific selector or `!important`), the block renders no marker and the numbering of the next list items shifts.
* `overflow`: A block with `overflow: hidden` or `overflow-x: auto` clips its marker completely.
* Margins: A start margin on the block, for example the indentation added by the {@link features/indent block indentation feature}, moves the marker away from the markers of other list items.

### Marker width and list alignment

The browser draws the marker outside the content of the list item, ending right before that content. A marker in a monospace font family or in a bigger font size is wider, and the extra width extends to the left. As a result, the markers of a list with mixed formatting no longer start at the same position, while the content of the items stays aligned. Padding on the list does not change this, because it moves the markers together with the content.

A wide marker can also go beyond the padding of the list. Then it is clipped by the editable or sticks out of the content container. This happens, for example, to markers like "100." or "VIII." in a big font size. With [markers of list items that start with a heading](#markers-of-list-items-that-start-with-a-heading-or-a-styled-block) enabled, a heading is enough to make the marker this big, without any marker formatting. To avoid it, increase the padding of the list, for example `.ck-content ol { padding-inline-start: 3em; }`.

The width of a marker comes from the font itself. Every font family has its own glyph metrics, because type designers give characters different widths, spacing, and proportions. The same marker text therefore takes a different amount of space in each font. Monospace fonts give every character the same width. In a numbered marker, the period then takes as much space as a digit, and most of that space stays empty. The gap before the content of the item looks bigger, but the content has not moved.

If your content requires all markers to start at the same position, use one of these options:

* Keep one font family and one font size for all markers, as shown in [Styling the markers with CSS](#styling-the-markers-with-css).
* [Disable marker formatting](#disabling-marker-formatting), so that markers always use the content font.

Apply the same CSS wherever the content is presented outside the editor. For example in the {@link getting-started/setup/content-styles#styling-the-published-content published content} styles, and in the style sheets passed to the {@link features/export-pdf export to PDF} or {@link features/export-word export to Word} features.

### Disabling marker formatting

This feature is enabled by default. To disable it, use the following configuration:

<code-switcher>
```js
import { ClassicEditor, List, Bold } from 'ckeditor5';

ClassicEditor
	.create( {
		licenseKey: '<YOUR_LICENSE_KEY>', // Or 'GPL'.
		plugins: [ List, Bold, /* ... */ ],
		toolbar: [ 'bulletedList', 'numberedList', 'bold', /* ... */ ]
		list: {
			enableListItemMarkerFormatting: false
		}
	} )
	.then( /* ... */ )
	.catch( /* ... */ );
```
</code-switcher>
