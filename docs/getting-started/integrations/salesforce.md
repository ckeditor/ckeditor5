---
menu-title: Overview
meta-title: Using the CKEditor 5 rich-text editor with Salesforce from ZIP archive | CKEditor 5 Documentation
meta-description: Integrate the CKEditor 5 WYSIWYG editor with Salesforce from a ZIP archive, in a Lightning web component or a Visualforce page.
category: salesforce-zip
order: 10
modified_at: 2026-12-15
---

# Integrating CKEditor&nbsp;5 with Salesforce from ZIP

You can integrate CKEditor&nbsp;5 into [Salesforce](https://www.salesforce.com/) in two ways: in a [Lightning web component](https://developer.salesforce.com/docs/platform/lwc/guide/get-started-introduction.html) or in a [Visualforce page](https://help.salesforce.com/s/articleView?id=platform.pages_pages.htm&type=5). Both use the same editor files, which you upload to Salesforce from a ZIP archive. This page covers the steps that both integrations share. Each integration has a guide of its own.

## Choosing an approach

|                          | Lightning web component                    | Visualforce page                         |
| ------------------------ | ------------------------------------------ | ---------------------------------------- |
| Where the editor renders | In the Lightning page, in a shadow root    | In an iframe inside the Lightning page   |
| Balloons and dropdowns   | Can extend past the component              | Stay inside the iframe                   |
| Development tools        | Salesforce CLI and a code editor           | Salesforce Setup in the browser          |

Choose a Lightning web component when the editor should be part of the Lightning page, for example so that its balloons and dropdowns can extend past the component. Choose a Visualforce page when you want to build everything in Salesforce Setup, without local development tools.

<ck:columns>
	<ck:card variant='door'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m12.5 5.7 5.2 3.9v1.3l-5.6 4c-.1.2-.3.2-.5.2-.3-.1-.6-.7-.6-1l.3-.4 4.7-3.5L11.5 7l-.2-.2c-.1-.3-.1-.6 0-.8.2-.2.5-.4.8-.4a.8.8 0 0 1 .4.1m-5.2 0L2 9.6v1.3l5.6 4c.1.2.3.2.5.2.3-.1.7-.7.6-1 0-.1 0-.3-.2-.4l-5-3.5L8.2 7l.2-.2c.1-.3.1-.6 0-.8-.2-.2-.5-.4-.8-.4a.8.8 0 0 0-.3.1"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-eyebrow>Salesforce CLI</ck:card-eyebrow>
		<ck:card-title level='3' heading-id='lightning-web-component' toc>Lightning web component</ck:card-title>
		<ck:card-description>
			Render the editor directly in a Lightning page, in a shadow root. Balloons and dropdowns can extend past the component. You build the component with the Salesforce CLI.
		</ck:card-description>
		<ck:card-footer>
			<ck:button-link size='sm' variant='primary' href='{@link getting-started/integrations/salesforce-lwc}'>
				Read the guide
			</ck:button-link>
		</ck:card-footer>
	</ck:card>

	<ck:card variant='door'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M20 10.001c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10 10 4.477 10 10m-9.662 8.493a9 9 0 0 1-.676 0c-.838-1.316-1.492-2.931-1.877-4.743h4.43c-.385 1.812-1.039 3.427-1.877 4.743m1.815-.268c.671-1.327 1.184-2.84 1.497-4.475h3.98a8.52 8.52 0 0 1-5.477 4.475m6.046-5.975a8.5 8.5 0 0 0 .301-2.25 8.5 8.5 0 0 0-.301-2.25h-4.323a20.3 20.3 0 0 1 0 4.5zm-.569-6a8.52 8.52 0 0 0-5.477-4.475c.671 1.327 1.184 2.84 1.497 4.475zm-7.292-4.743c.838 1.316 1.492 2.93 1.877 4.743h-4.43c.385-1.812 1.039-3.427 1.877-4.743a9 9 0 0 1 .676 0m-2.49.268c-.672 1.327-1.185 2.84-1.498 4.475H2.37a8.52 8.52 0 0 1 5.477-4.475M1.8 7.751a8.5 8.5 0 0 0-.301 2.25c0 .779.105 1.533.301 2.25h4.323a20.3 20.3 0 0 1 0-4.5zm.569 6a8.52 8.52 0 0 0 5.477 4.475c-.671-1.327-1.184-2.84-1.497-4.475zm10.095-1.5h-4.93a18.5 18.5 0 0 1 0-4.5h4.93a18.5 18.5 0 0 1 0 4.5" clip-rule="evenodd"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-eyebrow>Salesforce Setup</ck:card-eyebrow>
		<ck:card-title level='3' heading-id='visualforce-page' toc>Visualforce page</ck:card-title>
		<ck:card-description>
			Build everything in Salesforce Setup in the browser, without local development tools. The editor renders in an iframe inside the Lightning page.
		</ck:card-description>
		<ck:card-footer>
			<ck:button-link size='sm' variant='primary' href='{@link getting-started/integrations/salesforce-visualforce}'>
				Read the guide
			</ck:button-link>
		</ck:card-footer>
	</ck:card>
</ck:columns>

## Prerequisites

Both integrations assume you are working within the [Salesforce development platform](https://www.salesforce.com/form/developer-signup), in an org where you can customize the user interface. The {@link getting-started/integrations/salesforce-lwc Lightning web component} guide also needs local development tools. It lists them at the start.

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

After you upload the editor files, continue with the guide for your integration:

* {@link getting-started/integrations/salesforce-lwc Lightning web component}
* {@link getting-started/integrations/salesforce-visualforce Visualforce page}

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

After installation, users can add the CKEditor&nbsp;5 component to their Lightning pages. The {@link getting-started/integrations/salesforce-lwc#adding-the-component-to-a-lightning-page Lightning web component} and {@link getting-started/integrations/salesforce-visualforce#adding-the-visualforce-page-to-a-lightning-page Visualforce page} guides describe the steps.

## Next steps

* See how to manipulate the editor's data in the {@link getting-started/setup/getting-and-setting-data Getting and setting data} guide.
* Refer to further guides in the {@link getting-started/setup/configuration setup section} to see how to customize your editor further.
* Check the {@link features/index features category} to learn more about individual features.
