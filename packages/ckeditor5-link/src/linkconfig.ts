/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

/**
 * @module link/linkconfig
 */

import type { ArrayOrItem } from '@ckeditor/ckeditor5-utils';

/**
 * The configuration of the {@link module:link/link~Link link feature}.
 *
 * ```ts
 * ClassicEditor
 * 	.create( {
 * 		link:  ... // Link feature configuration.
 * 	} )
 * 	.then( ... )
 * 	.catch( ... );
 * ```
 *
 * See {@link module:core/editor/editorconfig~EditorConfig all editor options}.
 */
export interface LinkConfig {

	/**
	 * When set, the editor will add the given protocol to the link when the user creates a link without one.
	 * For example, when the user is creating a link and types `ckeditor.com` in the link form input, during link submission
	 * the editor will automatically add the `http://` protocol, so the link will look as follows: `http://ckeditor.com`.
	 *
	 * The feature also provides email address auto-detection. When you submit `hello@example.com`,
	 * the plugin will automatically change it to `mailto:hello@example.com`.
	 *
	 * ```ts
	 * ClassicEditor
	 * 	.create( {
	 * 		link: {
	 * 			defaultProtocol: 'http://'
	 * 		}
	 * 	} )
	 * 	.then( ... )
	 * 	.catch( ... );
	 * ```
	 *
	 * **NOTE:** If no configuration is provided, the editor will not auto-fix the links.
	 */
	defaultProtocol?: string;

	/**
	 * This is a protocols whitelist that can be used in links, defined as an array of strings.
	 * When not set, the editor will use a default list of allowed protocols.
	 *
	 * **Note:** Use this with caution and at your own risk - adding unsafe protocols like `javascript:`
	 * can result in serious security vulnerabilities!
	 *
	 * ```ts
	 * ClassicEditor
	 * 	.create( {
	 * 		link: {
	 * 			allowedProtocols: [ 'http', 'https', 'ftp', 'tel', 'mailto', 'ssh' ]
	 * 		}
	 * 	} )
	 * 	.then( ... )
	 * 	.catch( ... );
	 * ```
	 *
	 * A link that starts with one of these protocols keeps it:
	 * {@link module:link/linkconfig~LinkConfig#defaultProtocol `config.link.defaultProtocol`} is not added in front of it,
	 * also when the protocol has `-` or `+`, for example `view-source:`. The protocols are regular
	 * expression fragments, so escape `+` in them, for example `'svn\\+ssh'`.
	 *
	 * Only a name made of letters, digits, `+`, and `-` counts as a protocol, so `example.com:8080` and `com.example://open`
	 * get the default protocol even when a broad entry such as `'.+'` is on the list. A host name without a dot,
	 * such as `my-host:8080`, looks like a protocol, so a broad entry keeps it as it is.
	 *
	 * To make the {@link module:link/autolink~AutoLink autolink feature} link URLs with these protocols, add them to
	 * {@link module:link/linkconfig~LinkConfig#autoLinkProtocols `config.link.autoLinkProtocols`}.
	 */
	allowedProtocols?: Array<string>;

	/**
	 * The protocols of the URLs that the {@link module:link/autolink~AutoLink autolink feature} links when you type them
	 * or paste them over selected text. Write the protocol names in lowercase and without the colon, for example `tel`.
	 * A protocol name can have letters, digits, `+`, and `-`, but not a dot, so a host with a port, such as `example.com:8080`,
	 * is not mistaken for a protocol.
	 * Unlike in {@link module:link/linkconfig~LinkConfig#allowedProtocols `config.link.allowedProtocols`}, they are not
	 * regular expressions, so write `'http', 'https'` and not `'https?'`.
	 *
	 * The default value, `[ 'http', 'https', 'ftp', 'mailto' ]`, links web addresses and email addresses. A list that you set
	 * replaces it, so keep these protocols in it to go on linking such addresses. For example, `[ 'tel' ]` links only `tel:` URLs.
	 * The protocol of a web address without one, such as `www.example.com`, comes from
	 * {@link module:link/linkconfig~LinkConfig#defaultProtocol `config.link.defaultProtocol`}, so when it is `'ftps://'`,
	 * add `ftps` to the list.
	 *
	 * Add other protocols to link URLs such as `tel:+123456` or `gemini://example.org`. Any text in the form
	 * of `<protocol>:<text>` gets linked, for example `tel:hello`, so add only the protocols that your users need.
	 * {@link module:link/linkconfig~LinkConfig#allowedProtocols `config.link.allowedProtocols`} must allow them too,
	 * or the editing view renders the links as `#`.
	 *
	 * Set this option to `true` to link all protocols from `config.link.allowedProtocols`. This replaces the default list too,
	 * so when `config.link.allowedProtocols` has no `mailto`, email addresses are not linked. Set it to an empty array
	 * to turn the autolink feature off.
	 *
	 * ```ts
	 * ClassicEditor
	 * 	.create( {
	 * 		link: {
	 * 			allowedProtocols: [ 'https?', 'mailto', 'tel', 'gemini', 'slack' ],
	 * 			// Links web addresses, email addresses, and `tel:` and `gemini:` URLs, but not `slack:` ones.
	 * 			autoLinkProtocols: [ 'http', 'https', 'mailto', 'tel', 'gemini' ]
	 * 		}
	 * 	} )
	 * 	.then( ... )
	 * 	.catch( ... );
	 * ```
	 *
	 * @default [ 'http', 'https', 'ftp', 'mailto' ]
	 */
	autoLinkProtocols?: Array<string> | true;

	/**
	 * When set to `true`, the form will accept an empty value in the URL field, creating a link with an empty `href` (`<a href="">`).
	 *
	 * ```ts
	 * ClassicEditor
	 * 	.create( {
	 * 		link: {
	 * 			allowCreatingEmptyLinks: true
	 * 		}
	 * 	} )
	 * 	.then( ... )
	 * 	.catch( ... );
	 * ```
	 *
	 * **NOTE:** This option only adds form validation. If a link with an empty `href` is loaded into the editor, it will be left as-is.
	 *
	 * @default false
	 */
	allowCreatingEmptyLinks?: boolean;

	/**
	 * When set to `true`, the `target="blank"` and `rel="noopener noreferrer"` attributes are automatically added to all external links
	 * in the editor. "External links" are all links in the editor content starting with `http`, `https`, or `//`.
	 *
	 * ```ts
	 * ClassicEditor
	 * 	.create( {
	 * 		link: {
	 * 			addTargetToExternalLinks: true
	 * 		}
	 * 	} )
	 * 	.then( ... )
	 * 	.catch( ... );
	 * ```
	 *
	 * Internally, this option activates a predefined {@link module:link/linkconfig~LinkConfig#decorators automatic link decorator}
	 * that extends all external links with the `target` and `rel` attributes.
	 *
	 * **Note**: To control the `target` and `rel` attributes of specific links in the edited content, a dedicated
	 * {@link module:link/linkconfig~LinkDecoratorManualDefinition manual} decorator must be defined in the
	 * {@link module:link/linkconfig~LinkConfig#decorators `config.link.decorators`} array. In such scenario,
	 * the `config.link.addTargetToExternalLinks` option should remain `undefined` or `false` to not interfere with the manual decorator.
	 *
	 * **Note**: If a manual decorator that handles the `target` attribute is already defined in the
	 * {@link module:link/linkconfig~LinkConfig#decorators `config.link.decorators`} array, the automatic decorator
	 * will be overridden by the manual decorator, but only when the manual decorator is activated for the given link.
	 *
	 * It is possible to add other {@link module:link/linkconfig~LinkDecoratorAutomaticDefinition automatic}
	 * or {@link module:link/linkconfig~LinkDecoratorManualDefinition manual} link decorators when this option is active.
	 *
	 * More information about decorators can be found in the {@link module:link/linkconfig~LinkConfig#decorators decorators configuration}
	 * reference.
	 *
	 * @default false
	 */
	addTargetToExternalLinks?: boolean;

	/**
	 * Decorators provide an easy way to configure and manage additional link attributes in the editor content. There are
	 * two types of link decorators:
	 *
	 * * {@link module:link/linkconfig~LinkDecoratorAutomaticDefinition Automatic} &ndash; They match links against pre–defined rules and
	 * manage their attributes based on the results.
	 * * {@link module:link/linkconfig~LinkDecoratorManualDefinition Manual} &ndash; They allow users to control link attributes
	 * individually, using the editor UI.
	 *
	 * Link decorators are defined as objects with key-value pairs, where the key is the name provided for a given decorator and the
	 * value is the decorator definition.
	 *
	 * The name of the decorator also corresponds to the {@glink framework/architecture/editing-engine#text-attributes text
	 * attribute} in the model. For instance, the `isExternal` decorator below is represented as a `linkIsExternal` attribute in the model.
	 *
	 * ```ts
	 * ClassicEditor
	 * 	.create( {
	 * 		link: {
	 * 			decorators: {
	 * 				isExternal: {
	 * 					mode: 'automatic',
	 * 					callback: url => url.startsWith( 'http://' ),
	 * 					attributes: {
	 * 						target: '_blank',
	 * 						rel: 'noopener noreferrer'
	 * 					}
	 * 				},
	 * 				isDownloadable: {
	 * 					mode: 'manual',
	 * 					label: 'Downloadable',
	 * 					attributes: {
	 * 						download: 'file.png',
	 * 					}
	 * 				},
	 * 				// ...
	 * 			}
	 * 		}
	 * 	} )
	 * 	.then( ... )
	 * 	.catch( ... );
	 * ```
	 *
	 * To learn more about the configuration syntax, check out the {@link module:link/linkconfig~LinkDecoratorAutomaticDefinition automatic}
	 * and {@link module:link/linkconfig~LinkDecoratorManualDefinition manual} decorator option reference.
	 *
	 * **Warning:** Currently, link decorators work independently of one another and no conflict resolution mechanism exists.
	 * For example, configuring the `target` attribute using both an automatic and a manual decorator at the same time could end up with
	 * quirky results. The same applies if multiple manual or automatic decorators were defined for the same attribute.
	 *
	 * **Note**: Since the `target` attribute management for external links is a common use case, there is a predefined automatic decorator
	 * dedicated for that purpose which can be enabled by turning a single option on. Check out the
	 * {@link module:link/linkconfig~LinkConfig#addTargetToExternalLinks `config.link.addTargetToExternalLinks`}
	 * configuration description to learn more.
	 *
	 * See also the {@glink features/link#custom-link-attributes-decorators link feature guide} for more information.
	 */
	decorators?: Record<string, LinkDecoratorDefinition>;

	/**
	 * Items to be placed in the link contextual toolbar.
	 *
	 * Assuming that you use the {@link module:link/linkui~LinkUI} feature, the following toolbar items will be available
	 * in {@link module:ui/componentfactory~ComponentFactory}:
	 *
	 * * `'linkPreview'`,
	 * * `'editLink'`,
	 * * `'linkProperties'`
	 * * `'unlink'`.
	 *
	 * The default configuration for link toolbar is:
	 *
	 * ```ts
	 * const linkConfig = {
	 * 	toolbar: [ 'linkPreview', '|', 'editLink', 'linkProperties', 'unlink' ]
	 * };
	 * ```
	 *
	 * The `linkProperties` toolbar item is only available when at least one manual decorator is defined in the
	 * {@link module:link/linkconfig~LinkConfig#decorators decorators configuration}.
	 *
	 * Of course, the same buttons can also be used in the
	 * {@link module:core/editor/editorconfig~EditorConfig#toolbar main editor toolbar}.
	 *
	 * Read more about configuring the toolbar in {@link module:core/editor/editorconfig~EditorConfig#toolbar}.
	 */
	toolbar?: Array<string>;
}

/**
 * A link decorator definition. Two types implement this definition:
 *
 * * {@link module:link/linkconfig~LinkDecoratorManualDefinition}
 * * {@link module:link/linkconfig~LinkDecoratorAutomaticDefinition}
 *
 * Refer to their document for more information about available options or to the
 * {@glink features/link#custom-link-attributes-decorators link feature guide} for general information.
 */
export type LinkDecoratorDefinition = LinkDecoratorAutomaticDefinition | LinkDecoratorManualDefinition;

/**
 * Describes an automatic {@link module:link/linkconfig~LinkConfig#decorators link decorator}. This decorator type matches
 * all links in the editor content against a function that decides whether the link should receive a pre–defined set of attributes.
 *
 * It takes an object with key-value pairs of attributes and a callback function that must return a Boolean value based on the link's
 * `href` (URL). When the callback returns `true`, attributes are applied to the link.
 *
 * For example, to add the `target="_blank"` attribute to all links in the editor starting with `http://`, the
 * configuration could look like this:
 *
 * ```ts
 * {
 * 	mode: 'automatic',
 * 	callback: url => url.startsWith( 'http://' ),
 * 	attributes: {
 * 		target: '_blank'
 * 	}
 * }
 * ```
 *
 * **Note**: If there is a conflict between the active manual decorator and automatic decorator
 * (e.g. both try to manage the same attribute), the manual decorator takes precedence and the automatic
 * one is ignored. It's also highly discouraged to have multiple automatic decorators managing the same attribute.
 *
 * **Note**: Since the `target` attribute management for external links is a common use case, there is a predefined automatic decorator
 * dedicated for that purpose that can be enabled by turning a single option on. Check out the
 * {@link module:link/linkconfig~LinkConfig#addTargetToExternalLinks `config.link.addTargetToExternalLinks`}
 * configuration description to learn more.
 */
export interface LinkDecoratorAutomaticDefinition {

	/**
	 * Link decorator type. It is `'automatic'` for all automatic decorators.
	 */
	mode: 'automatic';

	/**
	 * Takes a `url` as a parameter and returns `true` if the `attributes` should be applied to the link.
	 */
	callback: ( url: string | null ) => boolean;

	/**
	 * Key-value pairs used as link attributes added to the output during the
	 * {@glink framework/architecture/editing-engine#conversion downcasting}.
	 * Attributes should follow the {@link module:engine/view/elementdefinition~ViewElementDefinition} syntax.
	 */
	attributes?: Record<string, string>;

	/**
	 * Key-value pairs used as link styles added to the output during the
	 * {@glink framework/architecture/editing-engine#conversion downcasting}.
	 * Styles should follow the {@link module:engine/view/elementdefinition~ViewElementDefinition} syntax.
	 */
	styles?: Record<string, string>;

	/**
	 * Class names used as link classes added to the output during the
	 * {@glink framework/architecture/editing-engine#conversion downcasting}.
	 * Classes should follow the {@link module:engine/view/elementdefinition~ViewElementDefinition} syntax.
 	 */
	classes?: ArrayOrItem<string>;
}

/**
 * Describes a manual {@link module:link/linkconfig~LinkConfig#decorators link decorator}. This decorator type is represented in
 * the link feature's {@link module:link/linkui user interface} as a switch that the user can use to control the presence
 * of a predefined set of attributes.
 *
 * For instance, to allow the users to manually control the presence of the `target="_blank"` and
 * `rel="noopener noreferrer"` attributes on specific links, the decorator could look as follows:
 *
 * ```ts
 * {
 * 	mode: 'manual',
 * 	label: 'Open in a new tab',
 * 	defaultValue: true,
 * 	attributes: {
 * 		target: '_blank',
 * 		rel: 'noopener noreferrer'
 * 	}
 * }
 * ```
 */
export interface LinkDecoratorManualDefinition {

	/**
	 * Link decorator type. It is `'manual'` for all manual decorators.
	 */
	mode: 'manual';

	/**
	 * The label of the UI button that the user can use to control the presence of link attributes.
	 */
	label: string;

	/**
	 * Key-value pairs used as link attributes added to the output during the
	 * {@glink framework/architecture/editing-engine#conversion downcasting}.
	 * Attributes should follow the {@link module:engine/view/elementdefinition~ViewElementDefinition} syntax.
	 */
	attributes?: Record<string, string>;

	/**
	 * Key-value pairs used as link styles added to the output during the
	 * {@glink framework/architecture/editing-engine#conversion downcasting}.
	 * Styles should follow the {@link module:engine/view/elementdefinition~ViewElementDefinition} syntax.
	 */
	styles?: Record<string, string>;

	/**
	 * Class names used as link classes added to the output during the
	 * {@glink framework/architecture/editing-engine#conversion downcasting}.
	 * Classes should follow the {@link module:engine/view/elementdefinition~ViewElementDefinition} syntax.
	 */
	classes?: ArrayOrItem<string>;

	/**
	 * Controls whether the decorator is "on" by default.
	 */
	defaultValue?: boolean;
}
