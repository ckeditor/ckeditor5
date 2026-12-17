---
menu-title: Lightning web component
meta-title: CKEditor 5 in a Salesforce Lightning web component from ZIP | CKEditor 5 Documentation
meta-description: Integrate the CKEditor 5 WYSIWYG editor in a Salesforce Lightning web component, using editor files from a ZIP archive uploaded as static resources.
category: salesforce-zip
order: 20
modified_at: 2026-12-15
---

# Integrating CKEditor&nbsp;5 with Salesforce in a Lightning web component

A Lightning web component renders the editor directly in the Lightning page. In this guide, you will create a component that loads the editor files from the static resources and creates the editor in a shadow root of its own. The shadow root keeps the styles of the Lightning page away from the edited content. The {@link getting-started/setup/shadow-dom Shadow DOM} guide explains how the editor works in a shadow root.

## Prerequisites

Before you start, upload the editor files to your org as static resources. The {@link getting-started/integrations/salesforce#preparing-the-editor-files Preparing the editor files} section of the Salesforce overview explains how to do it. This guide uses the `CKEditor5JS` and `CKEditor5CSS` static resource names from that section.

You also need the [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) and a Salesforce DX project connected to your org. To create the project and log in to your org, run:

```bash
sf template generate project --name ckeditor-salesforce
cd ckeditor-salesforce
sf org login web --alias my-org
```

The last command opens the Salesforce login page in your browser. After you log in, the CLI refers to your org by the `my-org` alias. If your org uses a different login URL, for example a sandbox, pass it with the `--instance-url` flag.

## Creating the component

From the root folder of your Salesforce DX project, generate a Lightning web component named `ckeditor`:

```bash
sf template generate lightning component --name ckeditor --type lwc --output-dir force-app/main/default/lwc
```

The command creates the component files in the `force-app/main/default/lwc/ckeditor` folder. Open the `ckeditor.js-meta.xml` file and make the component available in Lightning App Builder:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">
	<apiVersion>68.0</apiVersion>
	<isExposed>true</isExposed>
	<masterLabel>CKEditor 5</masterLabel>
	<targets>
		<target>lightning__AppPage</target>
		<target>lightning__RecordPage</target>
		<target>lightning__HomePage</target>
	</targets>
</LightningComponentBundle>
```

The `isExposed` element makes the component available in Lightning App Builder, the `masterLabel` element sets its name there, and the `targets` element lists the types of Lightning pages that accept it. Keep the `apiVersion` value that the CLI generated. The [XML Configuration File Elements](https://developer.salesforce.com/docs/platform/lwc/guide/reference-configuration-tags.html) reference lists the other options.

Then, replace the content of the `ckeditor.html` file with a container for the editor:

```html
<template>
	<div data-id="editor" lwc:dom="manual"></div>
</template>
```

The [`lwc:dom="manual"`](https://developer.salesforce.com/docs/platform/lwc/guide/js-third-party-library.html) directive lets the component add elements to the container with JavaScript. The component will add the editor there.

## Loading the editor files

The component loads the editor files from the static resources that you uploaded earlier. Import their URLs from the [`@salesforce/resourceUrl`](https://developer.salesforce.com/docs/platform/lwc/guide/create-resources.html) module, using the names of the static resources:

```js
import { LightningElement } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import CKEDITOR_SCRIPT from '@salesforce/resourceUrl/CKEditor5JS';
import CKEDITOR_STYLES from '@salesforce/resourceUrl/CKEditor5CSS';

export default class Ckeditor extends LightningElement {
	editor;
	hasRendered = false;

	renderedCallback() {
		// `renderedCallback()` runs after every render of the component. Create the editor only once.
		if ( this.hasRendered ) {
			return;
		}

		this.hasRendered = true;

		Promise.all( [
			loadScript( this, CKEDITOR_SCRIPT ),
			fetch( CKEDITOR_STYLES ).then( response => response.text() )
		] )
			.then( ( [ , styleText ] ) => this.createEditor( styleText ) )
			.catch( error => console.error( error ) );
	}
}
```

The component loads the files in `renderedCallback()`, because the editor container exists only after the first render. The `loadScript()` function runs the editor script, which exposes the editor classes in the `CKEDITOR` global variable.

The style sheet needs a different approach. A style sheet loaded with `loadStyle()` does not reach the shadow root of the editor. Instead, the component fetches the text of the style sheet and turns it into a constructed style sheet in the next step.

If you use premium features, import the URLs of their static resources as well. The premium features script depends on the `CKEDITOR` global variable, so load it after the editor script. Fetch the premium style sheet together with the editor style sheet:

```js
import CKEDITOR_PREMIUM_SCRIPT from '@salesforce/resourceUrl/CKEditor5PremiumJS';
import CKEDITOR_PREMIUM_STYLES from '@salesforce/resourceUrl/CKEditor5PremiumCSS';

// ...

Promise.all( [
	loadScript( this, CKEDITOR_SCRIPT ).then( () => loadScript( this, CKEDITOR_PREMIUM_SCRIPT ) ),
	fetch( CKEDITOR_STYLES ).then( response => response.text() ),
	fetch( CKEDITOR_PREMIUM_STYLES ).then( response => response.text() )
] )
	.then( ( [ , styleText, premiumStyleText ] ) => this.createEditor( styleText, premiumStyleText ) )
	.catch( error => console.error( error ) );
```

The premium features script exposes its plugins in the `CKEDITOR_PREMIUM_FEATURES` global variable. In the `createEditor()` method from the next section, turn the premium style sheet text into a second constructed style sheet. Then add it to both `adoptedStyleSheets` arrays.

## Creating the editor in a shadow root

Add the `createEditor()` method to the component class. It prepares two shadow roots and creates the editor:

```js
export default class Ckeditor extends LightningElement {
	// ...

	createEditor( styleText ) {
		// Lightning Experience can remove the component before the editor files load.
		if ( !this.isConnected ) {
			return;
		}

		const editorStyleSheet = new CSSStyleSheet();

		editorStyleSheet.replaceSync( styleText );

		// The editor root: a shadow root inside the component.
		const container = this.template.querySelector( '[data-id="editor"]' );
		const editorRoot = container.appendChild( document.createElement( 'div' ) ).attachShadow( { mode: 'open' } );
		const editorElement = editorRoot.appendChild( document.createElement( 'div' ) );

		editorRoot.adoptedStyleSheets = [ editorStyleSheet ];

		// The overlay container: a shadow root at the end of `<body>` for balloons, dropdowns, and tooltips.
		this.overlayHost = document.body.appendChild( document.createElement( 'div' ) );

		const overlayContainer = this.overlayHost.attachShadow( { mode: 'open' } );

		overlayContainer.adoptedStyleSheets = [ editorStyleSheet ];

		const {
			ClassicEditor,
			Essentials,
			Paragraph,
			Heading,
			Bold,
			Italic,
			Link
		} = window.CKEDITOR;

		ClassicEditor
			.create( {
				attachTo: editorElement,
				licenseKey: '<YOUR_LICENSE_KEY>', // Or 'GPL'.
				plugins: [ Essentials, Paragraph, Heading, Bold, Italic, Link ],
				toolbar: [ 'undo', 'redo', '|', 'heading', '|', 'bold', 'italic', '|', 'link' ],
				ui: {
					overlayContainer,
					viewportOffset: {
						top: getHeaderHeight()
					}
				}
			} )
			.then( editor => {
				// Lightning Experience can also remove the component while the editor starts.
				// `disconnectedCallback()` has already removed the overlay host then, so destroy the editor.
				if ( !this.isConnected ) {
					editor.destroy();

					return;
				}

				this.editor = editor;
			} )
			.catch( error => console.error( error ) );
	}
}
```

The method sets up three things:

* **The editor root.** The component attaches a shadow root to a new element in the container and creates the editor element inside it. You attach this root yourself, so it is a native shadow root whatever the [shadow DOM mode](#choosing-the-shadow-dom-mode) of the component. The root adopts the editor style sheet as a [constructed style sheet](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet/CSSStyleSheet).
* **The overlay container.** The editor renders balloons, dropdowns, and tooltips outside the editing area. The {@link module:core/editor/editorconfig~UiConfig#overlayContainer `config.ui.overlayContainer`} option places them in a shadow root at the end of `<body>`, where the layout of the Lightning page cannot clip them. This root needs the same style sheet. The {@link getting-started/setup/shadow-dom#where-the-floating-user-interface-mounts Where the floating user interface mounts} section of the Shadow DOM guide explains this setup.
* **The viewport offset.** Lightning Experience keeps its header fixed at the top of the page. The {@link module:core/editor/editorconfig~UiConfig#viewportOffset `config.ui.viewportOffset`} option tells the editor about the header, so the sticky toolbar and balloons stay below it when the user scrolls.

The `getHeaderHeight()` helper reads the height of the header. Add it above the component class:

```js
// Lightning Experience sets the height of its fixed header as `scroll-padding-top`
// on the `<html>` element.
function getHeaderHeight() {
	return parseFloat( getComputedStyle( document.documentElement ).scrollPaddingTop ) || 0;
}
```

The helper reads the height once, when the editor starts. The [Known issues](#known-issues) section explains what this means.

## Cleaning up

Lightning Experience calls `disconnectedCallback()` when it removes the component from the page, for example when the user switches to another navigation item in a console app. Destroy the editor there. The overlay host is not part of the component, so remove it as well:

```js
export default class Ckeditor extends LightningElement {
	// ...

	disconnectedCallback() {
		if ( this.editor ) {
			this.editor.destroy();
			this.editor = undefined;
		}

		// The overlay host is not part of the component, so remove it yourself.
		if ( this.overlayHost ) {
			this.overlayHost.remove();
			this.overlayHost = undefined;
		}
	}
}
```

Loading the editor files takes a moment, so the user can leave the page before the editor starts. In that case, `disconnectedCallback()` runs before the editor exists and cannot destroy it. This is why `createEditor()` checks the `isConnected` property of the component. If the component is already gone, the method does not create the editor. If Lightning Experience removes the component while the editor starts, the method destroys the editor as soon as it is ready.

## Complete integration code

Putting everything together, the `ckeditor.js` file looks as follows (remember to insert your license key in the editor configuration):

```js
import { LightningElement } from 'lwc';
import { loadScript } from 'lightning/platformResourceLoader';
import CKEDITOR_SCRIPT from '@salesforce/resourceUrl/CKEditor5JS';
import CKEDITOR_STYLES from '@salesforce/resourceUrl/CKEditor5CSS';

// Lightning Experience sets the height of its fixed header as `scroll-padding-top`
// on the `<html>` element.
function getHeaderHeight() {
	return parseFloat( getComputedStyle( document.documentElement ).scrollPaddingTop ) || 0;
}

export default class Ckeditor extends LightningElement {
	editor;
	hasRendered = false;

	renderedCallback() {
		// `renderedCallback()` runs after every render of the component. Create the editor only once.
		if ( this.hasRendered ) {
			return;
		}

		this.hasRendered = true;

		Promise.all( [
			loadScript( this, CKEDITOR_SCRIPT ),
			fetch( CKEDITOR_STYLES ).then( response => response.text() )
		] )
			.then( ( [ , styleText ] ) => this.createEditor( styleText ) )
			.catch( error => console.error( error ) );
	}

	createEditor( styleText ) {
		// Lightning Experience can remove the component before the editor files load.
		if ( !this.isConnected ) {
			return;
		}

		const editorStyleSheet = new CSSStyleSheet();

		editorStyleSheet.replaceSync( styleText );

		// The editor root: a shadow root inside the component.
		const container = this.template.querySelector( '[data-id="editor"]' );
		const editorRoot = container.appendChild( document.createElement( 'div' ) ).attachShadow( { mode: 'open' } );
		const editorElement = editorRoot.appendChild( document.createElement( 'div' ) );

		editorRoot.adoptedStyleSheets = [ editorStyleSheet ];

		// The overlay container: a shadow root at the end of `<body>` for balloons, dropdowns, and tooltips.
		this.overlayHost = document.body.appendChild( document.createElement( 'div' ) );

		const overlayContainer = this.overlayHost.attachShadow( { mode: 'open' } );

		overlayContainer.adoptedStyleSheets = [ editorStyleSheet ];

		const {
			ClassicEditor,
			Essentials,
			Paragraph,
			Heading,
			Bold,
			Italic,
			Link
		} = window.CKEDITOR;

		ClassicEditor
			.create( {
				attachTo: editorElement,
				licenseKey: '<YOUR_LICENSE_KEY>', // Or 'GPL'.
				plugins: [ Essentials, Paragraph, Heading, Bold, Italic, Link ],
				toolbar: [ 'undo', 'redo', '|', 'heading', '|', 'bold', 'italic', '|', 'link' ],
				ui: {
					overlayContainer,
					viewportOffset: {
						top: getHeaderHeight()
					}
				}
			} )
			.then( editor => {
				// Lightning Experience can also remove the component while the editor starts.
				// `disconnectedCallback()` has already removed the overlay host then, so destroy the editor.
				if ( !this.isConnected ) {
					editor.destroy();

					return;
				}

				this.editor = editor;
			} )
			.catch( error => console.error( error ) );
	}

	disconnectedCallback() {
		if ( this.editor ) {
			this.editor.destroy();
			this.editor = undefined;
		}

		// The overlay host is not part of the component, so remove it yourself.
		if ( this.overlayHost ) {
			this.overlayHost.remove();
			this.overlayHost = undefined;
		}
	}
}
```

Deploy the component to your org:

```bash
sf project deploy start --target-org my-org
```

<info-box hint>
	While you develop the component, [enable debug mode](https://developer.salesforce.com/docs/platform/lwc/guide/debug-mode-enable.html) for your user and [disable secure and persistent browser caching](https://developer.salesforce.com/docs/platform/lwc/guide/debug-disable-caching.html) in your Developer Edition org or sandbox. Debug mode serves readable JavaScript, and without the cache, a page reload picks up your latest deployment.
</info-box>

## Choosing the shadow DOM mode

Lightning Experience renders Lightning web components in synthetic shadow DOM, a polyfill that emulates shadow DOM. A component can opt into native shadow DOM with the `shadowSupportMode` property. Salesforce calls this [mixed shadow mode](https://developer.salesforce.com/docs/platform/lwc/guide/create-mixed-shadow.html), and it is a Beta feature.

```js
export default class Ckeditor extends LightningElement {
	static shadowSupportMode = 'native';

	// ...
}
```

The code in this guide works in both modes, because the editor gets a native shadow root of its own either way. Each mode has a different known issue, described in the [Known issues](#known-issues) section.

## Adding the component to a Lightning page

After you deploy the component, add it to a Lightning page:

1. In Setup, enter "Lightning App Builder" in the Quick Find box, then select it.
2. Click *New*, choose *App Page*, and follow the steps to name the page and pick a layout. To use an existing page instead, open it and select *Edit Page* from the gear menu.
3. In the *Components* panel, find *CKEditor&nbsp;5* under *Custom* and drag it onto the page.
4. Click *Save*. For a new page, click *Activate*, open the *Lightning Experience* tab, select an app, and click *Add page to app*.

You should end up with something similar to this:

{@img assets/img/salesforce-integration-lwc-1.png Screenshot of the CKEditor&nbsp;5 component in Lightning App Builder.}

Now, you can open the page in the app and use your editor:

{@img assets/img/salesforce-integration-lwc-2.png Screenshot of CKEditor&nbsp;5 in a Lightning page.}

## Known issues

* **Scrollable containers in synthetic shadow DOM.** In synthetic shadow DOM, the editor does not detect scrolling inside the component template. If you place the editor in a scrollable element of the template, balloons do not follow the content when the user scrolls that element. Scrolling the page and the scrollable areas of Lightning Experience, such as the workspace of a console app, works correctly.
* **Console errors in native shadow DOM.** With `shadowSupportMode` set to `'native'`, LWC logs the `The addEventListener method on ShadowRoot does not support any options` error several times when the editor starts. The errors come from event listeners that the editor adds to the shadow root of the component. They did not affect the editor features in our tests.
* **Header height read once.** The `getHeaderHeight()` helper reads the height of the Lightning Experience header when the editor starts. If the height changes later, for example when a banner opens or closes above the header, the sticky toolbar and balloons use the old value until the component is created again, for example after a page reload. Lightning Web Security does not let components observe changes to the `<html>` element, so the component cannot follow the change. Also, Salesforce does not document the `scroll-padding-top` value, so it may change in a future release.

## Next steps

* Learn more about running the editor in a shadow root in the {@link getting-started/setup/shadow-dom Shadow DOM} guide.
* To share the component with other Salesforce orgs, see the {@link getting-started/integrations/salesforce#distributing-your-ckeditor-5-component Distributing your CKEditor&nbsp;5 component} section of the Salesforce overview.
* See how to manipulate the editor's data in the {@link getting-started/setup/getting-and-setting-data Getting and setting data} guide.
* Refer to further guides in the {@link getting-started/setup/configuration setup section} to see how to customize your editor further.
