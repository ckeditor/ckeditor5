---
menu-title: Visualforce page
meta-title: CKEditor 5 in a Salesforce Visualforce page from ZIP | CKEditor 5 Documentation
meta-description: Integrate the CKEditor 5 WYSIWYG editor in a Salesforce Visualforce page, using editor files from a ZIP archive uploaded as static resources.
category: salesforce-zip
order: 30
modified_at: 2026-12-15
---

# Integrating CKEditor&nbsp;5 with Salesforce in a Visualforce page

Visualforce pages provide a way to create custom user interfaces in Salesforce using a markup language similar to HTML. In this guide, you will create a Visualforce page with the editor and embed it in a Lightning page.

<info-box>
	The Visualforce page with the CKEditor&nbsp;5 HTML editor will be displayed in an iframe after embedding it in your Lightning page.
</info-box>

## Prerequisites

Before you start, upload the editor files to your org as static resources. The {@link getting-started/integrations/salesforce#preparing-the-editor-files Preparing the editor files} section of the Salesforce overview explains how to do it. This guide uses the `CKEditor5JS` and `CKEditor5CSS` static resource names from that section.

## Creating a Visualforce page

To start the integration, you need to create a new Visualforce page that will be used for the CKEditor&nbsp;5 integration. Navigate to the *Setup* page of your development platform and use the search input to find *Visualforce pages*.

{@img assets/img/salesforce-integration-1.png Screenshot of the Salesforce setup page.}

Enter the Visualforce pages tab and add a new page by clicking the *New* button. You should see a form that allows adding new pages, along with a code editor containing the default page markup.

{@img assets/img/salesforce-integration-2.png Screenshot of the new Visualforce page form.}

Fill out the required fields in the form, check the *Available for Lightning Experience, Experience Builder sites, and the mobile app* checkbox, then save the page. You are now ready to integrate the editor.

## Setting up the page structure

Visualforce pages use a markup language similar to HTML, but with special tags prefixed with `apex:`. Every Visualforce page must be wrapped in an `<apex:page>` tag, which serves as the root element. This tag can include various attributes to control the page's behavior, such as `docType`, `showHeader`, and `standardStylesheets`. Inside this wrapper, you can use standard HTML elements along with Visualforce-specific components to build your page layout and functionality.

The CKEditor&nbsp;5 integration uses a basic page structure that includes the necessary JavaScript and CSS resources, along with a container for the editor. The page markup will look similar to this:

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

## Adding CKEditor&nbsp;5 static resources

Start by adding the resources required to run CKEditor&nbsp;5 (CSS and JavaScript) to the `<head>` tag. They come from the static resources that you uploaded earlier. Use Visualforce's `<apex:includeScript>` and `<apex:stylesheet>` tags to reference these resources:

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

## Initializing the editor

Now, add a container for the editor and an initialization script with the basic editor configuration:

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

## Complete Visualforce page code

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

Now, you can save your page and click the *Preview* button to see it live. A new page should open in your browser, and you should see the CKEditor&nbsp;5 instance:

{@img assets/img/salesforce-integration-sh-4.png Screenshot of CKEditor&nbsp;5 inside the Visualforce component.}

## Adding the Visualforce page to a Lightning page

After you save the Visualforce page, add it to a Lightning page:

1. In Setup, enter "Lightning App Builder" in the Quick Find box, then select it.
2. Click *New*, choose *App Page*, and follow the steps to name the page and pick a layout. To use an existing page instead, open it and select *Edit Page* from the gear menu.
3. In the *Components* panel, find the *Visualforce* component and drag it onto the page.
4. In the component properties, select your page in the *Visualforce Page Name* field.
5. Click *Save*. For a new page, click *Activate*, open the *Lightning Experience* tab, select an app, and click *Add page to app*.

The Lightning page displays the Visualforce page in an iframe. You should end up with something similar to this:

{@img assets/img/salesforce-integration-sh-5.png Screenshot of Lightning App builder.}

Now, you can view your Lightning page and use your editor:

{@img assets/img/salesforce-integration-sh-6.png Screenshot of CKEditor&nbsp;5 inside a Lightning page.}

## Next steps

* To share the page with other Salesforce orgs, see the {@link getting-started/integrations/salesforce#distributing-your-ckeditor-5-component Distributing your CKEditor&nbsp;5 component} section of the Salesforce overview.
* See how to manipulate the editor's data in the {@link getting-started/setup/getting-and-setting-data Getting and setting data} guide.
* Refer to further guides in the {@link getting-started/setup/configuration setup section} to see how to customize your editor further.
* Check the {@link features/index features category} to learn more about individual features.
