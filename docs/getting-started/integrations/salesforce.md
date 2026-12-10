---
menu-title: Salesforce
meta-title: Using the CKEditor 5 rich-text editor with Salesforce from ZIP archive | CKEditor 5 Documentation
meta-description: Integrate the CKEditor 5 WYSIWYG editor with Salesforce from a ZIP archive, in a Lightning web component or a Visualforce page.
category: self-hosted
order: 100
modified_at: 2026-12-08
---

# Integrating CKEditor&nbsp;5 with Salesforce from ZIP

You can integrate CKEditor&nbsp;5 into [Salesforce](https://www.salesforce.com/) in two ways: in a [Lightning web component](https://developer.salesforce.com/docs/platform/lwc/guide/get-started-introduction.html) or in a [Visualforce page](https://help.salesforce.com/s/articleView?id=platform.pages_pages.htm&type=5). This guide shows both. They use the same editor files, which you upload to Salesforce from a ZIP archive.

{@snippet getting-started/use-builder}

## Choosing an approach

|                          | Lightning web component                    | Visualforce page                         |
| ------------------------ | ------------------------------------------ | ---------------------------------------- |
| Where the editor renders | In the Lightning page, in a shadow root    | In an iframe inside the Lightning page   |
| Balloons and dropdowns   | Can extend past the component              | Stay inside the iframe                   |
| Development tools        | Salesforce CLI and a code editor           | Salesforce Setup in the browser          |

Choose a Lightning web component when the editor should be part of the Lightning page, for example so that its balloons and dropdowns can extend past the component. Choose a Visualforce page when you want to build everything in Salesforce Setup, without local development tools.

## Prerequisites

This guide assumes you are working within the [Salesforce development platform](https://www.salesforce.com/form/developer-signup), in an org where you can customize the user interface.

For a Lightning web component, you also need the [Salesforce CLI](https://developer.salesforce.com/tools/salesforcecli) and a Salesforce DX project connected to your org. To create the project and log in to your org, run:

```bash
sf template generate project --name ckeditor-salesforce
cd ckeditor-salesforce
sf org login web --alias my-org
```

The last command opens the Salesforce login page in your browser. After you log in, the CLI refers to your org by the `my-org` alias. If your org uses a different login URL, for example a sandbox, pass it with the `--instance-url` flag.

## Preparing the editor files

<info-box>
	Starting from version 44.0.0, the `licenseKey` property is required to use the editor. If you use a self-hosted editor from ZIP:

	* You must either comply with the GPL or
	* Obtain a license for {@link getting-started/licensing/license-key-and-activation self-hosting distribution}.

	You can set up [a free trial](https://portal.ckeditor.com/checkout?plan=free) to test the editor and evaluate the self-hosting.
</info-box>

### Preparing the ZIP package with CKEditor&nbsp;5

Before starting the Salesforce integration, you need to prepare a ZIP package with CKEditor&nbsp;5. CKEditor&nbsp;5 offers an Online Builder that allows you to easily configure your editor through a user-friendly interface. The Online Builder provides a convenient way to select features, plugins, and customize the toolbar according to your specific requirements without writing any code.

To create your custom CKEditor&nbsp;5 build, visit the [CKEditor&nbsp;5 Online Builder](https://ckeditor.com/ckeditor-5/online-builder/). After configuring all the desired features and settings for your editor, you will reach the final step where you can choose your preferred technology and integration method. For Salesforce integration, select "Vanilla JavaScript" as your technology and "Self-hosted (ZIP)" as your integration method. This selection will generate and download a ZIP archive containing your customized editor.

The downloaded ZIP archive includes all the necessary files for integrating CKEditor&nbsp;5 into Salesforce, including the main JavaScript file, CSS styles, and sample implementation code. This package is ready for integration and does not require any additional build steps. Once you have your custom CKEditor&nbsp;5 build, you can proceed with uploading these resources to Salesforce as static resources, which we will cover in the next section.

{@snippet getting-started/use-builder}

### Uploading CKEditor&nbsp;5 files as static resources

To use CKEditor&nbsp;5 in Salesforce, you need to upload the editor files as static resources. Static resources allow you to store assets like JavaScript files, CSS files, images, and other web resources that your components and pages can reference.

First, extract the downloaded ZIP package to access the `ckeditor5` directory containing `ckeditor5.umd.js` and `ckeditor5.css` files. After extraction, navigate to the Salesforce Setup page and search for "Static Resources" in the Quick Find box.

{@img assets/img/salesforce-integration-sh-1.png Screenshot of searching for Static Resources in Salesforce setup.}

Click on "Static Resources" to open the Static Resources page. From there, click the "New" button to create a new static resource.

{@img assets/img/salesforce-integration-sh-2.png Screenshot of the Static Resources page with New button.}

When creating a static resource for the JavaScript file, fill in the form with a name such as "CKEditor5JS" and an optional description like "CKEditor&nbsp;5 JavaScript file". Click "Choose File" to select the `ckeditor5.umd.js` file from your extracted package. For Cache Control, select "Public" to allow the browser to cache the resource. Click "Save" to upload the JavaScript file.

You will need to repeat this process for the CSS file. Create another static resource with a name like "CKEditor5CSS" and a description such as "CKEditor&nbsp;5 CSS file". Select the `ckeditor5.css` file and set Cache Control to "Public" before saving.

After uploading both files, they will appear in your Static Resources list.

{@img assets/img/salesforce-integration-sh-3.png Screenshot of static resources in Salesforce.}

<info-box>
	If you are using premium features, you will need to upload those files as separate static resources as well, for example "CKEditor5PremiumJS" and "CKEditor5PremiumCSS".
</info-box>

A Lightning web component imports the static resources from the `@salesforce/resourceUrl` module, and a Visualforce page reads them from the `$Resource` global variable. The next sections show both.

## Integrating CKEditor&nbsp;5 in a Lightning web component

A Lightning web component renders the editor directly in the Lightning page. In this section, you will create a component that loads the editor files from the static resources and creates the editor in a shadow root of its own. The shadow root keeps the styles of the Lightning page away from the edited content. The {@link getting-started/setup/shadow-dom Shadow DOM} guide explains how the editor works in a shadow root.

### Creating the component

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

### Loading the editor files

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

### Creating the editor in a shadow root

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

### Cleaning up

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

### Complete integration code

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

### Choosing the shadow DOM mode

Lightning Experience renders Lightning web components in synthetic shadow DOM, a polyfill that emulates shadow DOM. A component can opt into native shadow DOM with the `shadowSupportMode` property. Salesforce calls this [mixed shadow mode](https://developer.salesforce.com/docs/platform/lwc/guide/create-mixed-shadow.html), and it is a Beta feature.

```js
export default class Ckeditor extends LightningElement {
	static shadowSupportMode = 'native';

	// ...
}
```

The code in this guide works in both modes, because the editor gets a native shadow root of its own either way. Each mode has a different known issue, described in the [Known issues](#known-issues) section.

### Adding the component to a Lightning page

After you deploy the component, add it to a Lightning page:

1. In Setup, enter "Lightning App Builder" in the Quick Find box, then select it.
2. Click *New*, choose *App Page*, and follow the steps to name the page and pick a layout. To use an existing page instead, open it and select *Edit Page* from the gear menu.
3. In the *Components* panel, find *CKEditor&nbsp;5* under *Custom* and drag it onto the page.
4. Click *Save*. For a new page, click *Activate*, open the *Lightning Experience* tab, select an app, and click *Add page to app*.

You should end up with something similar to this:

{@img assets/img/salesforce-integration-lwc-1.png Screenshot of the CKEditor&nbsp;5 component in Lightning App Builder.}

Now, you can open the page in the app and use your editor:

{@img assets/img/salesforce-integration-lwc-2.png Screenshot of CKEditor&nbsp;5 in a Lightning page.}

## Integrating CKEditor&nbsp;5 in a Visualforce page

Visualforce pages provide a way to create custom user interfaces in Salesforce using a markup language similar to HTML. In this section, you will create a Visualforce page with the editor and embed it in a Lightning page.

<info-box>
	The Visualforce page with the CKEditor&nbsp;5 HTML editor will be displayed in an iframe after embedding it in your Lightning page.
</info-box>

### Creating a Visualforce page

To start the integration, you need to create a new Visualforce page that will be used for the CKEditor&nbsp;5 integration. Navigate to the *Setup* page of your development platform and use the search input to find *Visualforce pages*.

{@img assets/img/salesforce-integration-1.png Screenshot of the Salesforce setup page.}

Enter the Visualforce pages tab and add a new page by clicking the *New* button. You should see a form that allows adding new pages, along with a code editor containing the default page markup.

{@img assets/img/salesforce-integration-2.png Screenshot of the new Visualforce page form.}

Fill out the required fields in the form, check the *Available for Lightning Experience, Experience Builder sites, and the mobile app* checkbox, then save the page. You are now ready to integrate the editor.

### Setting up the page structure

Visualforce pages use a markup language similar to HTML, but with special tags prefixed with `apex:`. Every Visualforce page must be wrapped in an `<apex:page>` tag, which serves as the root element. This tag can include various attributes to control the page's behavior, such as `docType`, `showHeader`, and `standardStylesheets`. Inside this wrapper, you can use standard HTML elements along with Visualforce-specific components to build your page layout and functionality.

For our CKEditor&nbsp;5 integration, we will use a basic page structure that includes necessary JavaScript and CSS resources, along with a container for the editor. The page markup will look similar to this:

```html
<apex:page showHeader="false" standardStylesheets="false" docType="html-5.0">
	<head>
		<!-- Resources will be added here -->
	</head>
	<body>
		<!-- Editor container will be added here -->
	</body>
</apex:page>
```

### Adding CKEditor&nbsp;5 static resources

We will start from adding resources required for running CKEditor&nbsp;5 (CSS and JavaScript) to the `<head>` tag using the static resources we uploaded earlier. We will use Visualforce's `<apex:includeScript>` and `<apex:stylesheet>` tags to reference these resources:

```html
<apex:page showHeader="false" standardStylesheets="false" docType="html-5.0">
	<head>
		<!-- Load CKEditor 5 JavaScript and CSS from static resources -->
		<apex:includeScript value="{!$Resource.CKEditor5JS}"/>
		<apex:stylesheet value="{!$Resource.CKEditor5CSS}"/>
	</head>
	<body>
		<!-- Editor container will be added here -->
	</body>
</apex:page>
```

### Initializing the editor

Now, we can add the container that will hold our editor and introduce an initialization script with the basic editor configuration:

```html
<apex:page showHeader="false" standardStylesheets="false" docType="html-5.0">
	<head>
		<!-- JavaScript and CSS resources-->
	</head>
	<body>
		<!-- Editor container -->
		<div id="editor" style="min-height: 300px; border: 1px solid #ccc;"></div>

		<!-- Initialization script -->
		<script type="module">
			const {
				ClassicEditor,
				Essentials,
				Bold,
				Italic,
				Font,
				Paragraph
			} = CKEDITOR;

			ClassicEditor
				.create( {
					attachTo: document.querySelector( '#editor' ),
					licenseKey: '<YOUR_LICENSE_KEY>', // Or 'GPL'.
					plugins: [ Essentials, Bold, Italic, Font, Paragraph ],
					toolbar: [
						'undo', 'redo', '|', 'bold', 'italic', '|',
						'fontSize', 'fontFamily', 'fontColor', 'fontBackgroundColor'
					]
				} )
				.then( /* ... */ )
				.catch( /* ... */ );
		</script>
	</body>
</apex:page>
```

### Complete Visualforce page code

Putting everything together, the full integration code looks as follows (remember to insert your license key in the editor configuration):

```html
<apex:page showHeader="false" standardStylesheets="false" docType="html-5.0">
	<head>
		<!-- Load CKEditor 5 JavaScript and CSS from static resources -->
		<apex:includeScript value="{!$Resource.CKEditor5JS}"/>
		<apex:stylesheet value="{!$Resource.CKEditor5CSS}"/>
	</head>
	<body>
		<!-- Editor container -->
		<div id="editor" style="min-height: 300px; border: 1px solid #ccc;">CKEditor 5 integration with Salesforce.</div>

		<!-- Initialization script -->
		<script type="module">
			const {
				ClassicEditor,
				Essentials,
				Bold,
				Italic,
				Font,
				Paragraph
			} = CKEDITOR;

			ClassicEditor
				.create( {
					attachTo: document.querySelector( '#editor' ),
					licenseKey: '<YOUR_LICENSE_KEY>', // Or 'GPL'.
					plugins: [ Essentials, Bold, Italic, Font, Paragraph ],
					toolbar: [
						'undo', 'redo', '|', 'bold', 'italic', '|',
						'fontSize', 'fontFamily', 'fontColor', 'fontBackgroundColor'
					]
				} )
				.then( /* ... */ )
				.catch( /* ... */ );
		</script>
	</body>
</apex:page>
```

Now, you can save your component and click the *Preview* button to see it live. A new page should open in your browser, and you should see the CKEditor&nbsp;5 instance:

{@img assets/img/salesforce-integration-sh-4.png Screenshot of CKEditor&nbsp;5 inside the Visualforce component.}

### Using CKEditor&nbsp;5 Visualforce component in Lightning page

Now that we have created our CKEditor&nbsp;5 Visualforce page, we can embed it into a Lightning page. This process involves adding the Visualforce page as a component within your Lightning page layout. To do this, navigate to the Lightning App Builder, where you can drag and drop the Visualforce page component onto your desired location in the page layout. The editor will be displayed within an iframe, maintaining its full functionality while being seamlessly integrated into your Lightning page.

Let's go through the steps to add our CKEditor&nbsp;5 component to a Lightning page:

To add your CKEditor&nbsp;5 component to a Lightning page, first navigate to the Lightning App Builder. Once there, either select an existing Lightning page or create a new one where you want to incorporate the editor. Next, locate the Visualforce page component in the components panel and add it to your desired position in the layout. After adding the component, configure its settings and specifically select your CKEditor&nbsp;5 component from the available options. Finally, save your changes and activate the Lightning page to make it available to users.

You should end up with something similar to this:

{@img assets/img/salesforce-integration-sh-5.png Screenshot of Lightning App builder.}

Now, you can view your Lightning page and use your editor:

{@img assets/img/salesforce-integration-sh-6.png Screenshot of CKEditor&nbsp;5 inside a Lightning page.}

## Distributing your CKEditor&nbsp;5 component

To make your CKEditor&nbsp;5 component available to other Salesforce users, you can create a package. This allows you to distribute your component as a standalone solution that can be easily installed in other Salesforce environments.

### Creating a package

To create a package, navigate to the Salesforce Setup page and use the Quick Find box to search for *Packages*. Click the *New* button to start creating your package. In the package creation form, provide a meaningful name like "CKEditor&nbsp;5 Integration" and a clear description that explains the purpose of your component. Set the initial version to "1.0" and consider selecting "Managed Package" if you want to maintain control over future updates. This option allows you to push updates to all installations of your package.

### Adding components to the package

After creating the package, you will need to add your CKEditor&nbsp;5 component to it. In the package details page, use the *Add* button to include new components. Select the type of your component, a Lightning web component or a Visualforce page, from the component type dropdown and choose your CKEditor&nbsp;5 component from the list. This will include all the necessary code and resources in your package.

### Uploading the package

Once you have added all required components, you can upload your package. The upload process involves choosing whether to make the package public or private. Public packages are visible in the Salesforce AppExchange, while private packages are only accessible via direct installation links. After selecting the visibility option and accepting the terms and conditions, click *Upload* to make your package available for distribution.

### Installing the package

After the upload is complete, you will receive an installation URL that looks like this:

```plain
https://login.salesforce.com/packaging/installPackage.apexp?p0=04td20000002WVF&isdtp=p1
```

Users can install your package by logging into their Salesforce account and visiting this URL. The installation process will guide them through granting necessary permissions and configuring the component in their environment.

<info-box>
	The package installation requires a production Salesforce account. Users installing the package will need appropriate permissions in their Salesforce environment.
</info-box>

After installation, users can add the CKEditor&nbsp;5 component to their Lightning pages following the steps described in the [Adding the component to a Lightning page](#adding-the-component-to-a-lightning-page) or [Using CKEditor&nbsp;5 Visualforce component in Lightning page](#using-ckeditor-5-visualforce-component-in-lightning-page) section.

## Known issues

These issues affect the Lightning web component integration:

* **Scrollable containers in synthetic shadow DOM.** In synthetic shadow DOM, the editor does not detect scrolling inside the component template. If you place the editor in a scrollable element of the template, balloons do not follow the content when the user scrolls that element. Scrolling the page and the scrollable areas of Lightning Experience, such as the workspace of a console app, works correctly.
* **Console errors in native shadow DOM.** With `shadowSupportMode` set to `'native'`, LWC logs the `The addEventListener method on ShadowRoot does not support any options` error several times when the editor starts. The errors come from event listeners that the editor adds to the shadow root of the component. They did not affect the editor features in our tests.
* **Header height read once.** The `getHeaderHeight()` helper reads the height of the Lightning Experience header when the editor starts. If the height changes later, for example when a banner opens or closes above the header, the sticky toolbar and balloons use the old value until the component is created again, for example after a page reload. Lightning Web Security does not let components observe changes to the `<html>` element, so the component cannot follow the change. Also, Salesforce does not document the `scroll-padding-top` value, so it may change in a future release.

## Next steps

* See how to manipulate the editor's data in the {@link getting-started/setup/getting-and-setting-data Getting and setting data} guide.
* Learn more about running the editor in a shadow root in the {@link getting-started/setup/shadow-dom Shadow DOM} guide.
* Refer to further guides in the {@link getting-started/setup/configuration setup section} to see how to customize your editor further.
* Check the {@link features/index features category} to learn more about individual features.
