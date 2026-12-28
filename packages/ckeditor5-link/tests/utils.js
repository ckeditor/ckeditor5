/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ModelTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/modeltesteditor.js';
import {
	_setModelData,
	ModelElement,
	ModelSchema,
	ViewAttributeElement,
	ViewContainerElement,
	ViewDocument,
	ViewDowncastWriter,
	ViewText
} from '@ckeditor/ckeditor5-engine';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { BoldEditing } from '@ckeditor/ckeditor5-basic-styles';

import {
	createLinkElement,
	isLinkElement,
	ensureSafeUrl,
	normalizeDecorators,
	isLinkableElement,
	isEmail,
	addLinkProtocolIfApplicable,
	openLink,
	extractTextFromLinkRange,
	getLinkProtocol
} from '../src/utils.js';

describe( 'utils', () => {
	describe( 'isLinkElement()', () => {
		it( 'should return true for elements created by createLinkElement', () => {
			const writer = new ViewDowncastWriter( new ViewDocument() );
			const element = createLinkElement( 'http://ckeditor.com', { writer } );

			expect( isLinkElement( element ) ).toBe( true );
		} );

		it( 'should return false for other ViewAttributeElements', () => {
			expect( isLinkElement( new ViewAttributeElement( 'a' ) ) ).toBe( false );
		} );

		it( 'should return false for ViewContainerElements', () => {
			expect( isLinkElement( new ViewContainerElement( 'p' ) ) ).toBe( false );
		} );

		it( 'should return false for text nodes', () => {
			expect( isLinkElement( new ViewText( 'foo' ) ) ).toBe( false );
		} );
	} );

	describe( 'createLinkElement()', () => {
		it( 'should create link ViewAttributeElement', () => {
			const writer = new ViewDowncastWriter( new ViewDocument() );
			const element = createLinkElement( 'http://cksource.com', { writer } );

			expect( isLinkElement( element ) ).toBe( true );
			expect( element.priority ).toBe( 5 );
			expect( element.getAttribute( 'href' ) ).toBe( 'http://cksource.com' );
			expect( element.name ).toBe( 'a' );
		} );
	} );

	describe( 'ensureSafeUrl()', () => {
		it( 'returns the same absolute http URL', () => {
			const url = 'http://xx.yy/zz#foo';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same absolute https URL', () => {
			const url = 'https://xx.yy/zz';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same absolute ftp URL', () => {
			const url = 'ftp://xx.yy/zz';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same absolute ftps URL', () => {
			const url = 'ftps://xx.yy/zz';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same absolute mailto URL', () => {
			const url = 'mailto://foo@bar.com';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same absolute tel URL (if allowed in config)', () => {
			const url = 'tel:+48123456789';
			const allowedCustomProtocols = [ 'tel' ];

			expect( ensureSafeUrl( url, allowedCustomProtocols ) ).toBe( url );
		} );

		it( 'returns the same absolute sms URL (if allowed in config)', () => {
			const url = 'sms:+48987654321';
			const allowedCustomProtocols = [ 'sms' ];

			expect( ensureSafeUrl( url, allowedCustomProtocols ) ).toBe( url );
		} );

		it( 'returns the same absolute sftp URL (if allowed in config)', () => {
			const url = 'sftp://xx.yy/zz';
			const allowedCustomProtocols = [ 'sftp' ];

			expect( ensureSafeUrl( url, allowedCustomProtocols ) ).toBe( url );
		} );

		it( 'returns the same relative URL (starting with a dot)', () => {
			const url = './xx/yyy';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same relative URL (starting with two dots)', () => {
			const url = '../../xx/yyy';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same relative URL (starting with a slash)', () => {
			const url = '/xx/yyy';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same relative URL (starting with a backslash)', () => {
			const url = '\\xx\\yyy';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same relative URL (starting with a letter)', () => {
			const url = 'xx/yyy';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same relative URL (starting with hash)', () => {
			const url = '#thatsection1';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same URL even if it contains whitespaces', () => {
			const url = '  ./xx/ yyy\t';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same URL even if it contains non ASCII characters', () => {
			const url = 'https://kłącze.yy/źdźbło';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'returns the same URL even if it starts with an IP address', () => {
			const url = '192.178.10.123/subpath';

			expect( ensureSafeUrl( url ) ).toBe( url );
		} );

		it( 'accepts non string values', () => {
			expect( ensureSafeUrl( undefined ) ).toBe( 'undefined' );
			expect( ensureSafeUrl( null ) ).toBe( 'null' );
		} );

		it( 'returns safe URL when a malicious URL starts with javascript:', () => {
			const url = 'javascript:alert(1)';

			expect( ensureSafeUrl( url ) ).toBe( '#' );
		} );

		it( 'returns safe URL when a malicious URL starts with an unknown protocol', () => {
			const url = 'foo:alert(1)';

			expect( ensureSafeUrl( url ) ).toBe( '#' );
		} );

		it( 'returns the same URL when the URL contains a custom protocol defined in the allowedProtocols parameter', () => {
			const url = 'foo:customurl.resource';
			const allowedCustomProtocols = [ 'https', 'http', 'foo' ];

			expect( ensureSafeUrl( url, allowedCustomProtocols ) ).toBe( url );
		} );

		it( 'returns safe URL when a malicious URL contains spaces', () => {
			const url = 'java\u0000script:\talert(1)';

			expect( ensureSafeUrl( url ) ).toBe( '#' );
		} );

		it( 'returns safe URL when a malicious URL contains spaces (2)', () => {
			const url = '\u0000 javascript:alert(1)';

			expect( ensureSafeUrl( url ) ).toBe( '#' );
		} );

		it( 'returns safe URL when a malicious URL contains a safe part', () => {
			const url = 'javascript:alert(1)\nhttp://xxx';

			expect( ensureSafeUrl( url ) ).toBe( '#' );
		} );

		it( 'returns safe URL when a malicious URL contains a safe part (2)', () => {
			const url = 'javascript:alert(1);http://xxx';

			expect( ensureSafeUrl( url ) ).toBe( '#' );
		} );
	} );

	describe( 'normalizeDecorators()', () => {
		it( 'should transform an entry object to a normalized array', () => {
			const callback = () => {};
			const entryObject = {
				foo: {
					mode: 'manual',
					label: 'Foo',
					attributes: {
						foo: 'foo'
					}
				},
				bar: {
					mode: 'automatic',
					callback,
					attributes: {
						bar: 'bar'
					}
				},
				baz: {
					mode: 'manual',
					label: 'Baz label',
					attributes: {
						target: '_blank',
						rel: 'noopener noreferrer'
					}
				}
			};

			expect( normalizeDecorators( entryObject ) ).toEqual( [
				{
					id: 'linkFoo',
					mode: 'manual',
					label: 'Foo',
					attributes: {
						foo: 'foo'
					}
				},
				{
					id: 'linkBar',
					mode: 'automatic',
					callback,
					attributes: {
						bar: 'bar'
					}
				},
				{
					id: 'linkBaz',
					mode: 'manual',
					label: 'Baz label',
					attributes: {
						target: '_blank',
						rel: 'noopener noreferrer'
					}
				}
			] );
		} );
	} );

	describe( 'isLinkableElement()', () => {
		it( 'returns false when passed "null" as element', () => {
			expect( isLinkableElement( null, new ModelSchema() ) ).toBe( false );
		} );

		it( 'returns false when passed an element that is not the image element', () => {
			const element = new ModelElement( 'paragraph' );
			expect( isLinkableElement( element, new ModelSchema() ) ).toBe( false );
		} );

		it( 'returns false when schema does not allow linking images (block image)', () => {
			const element = new ModelElement( 'imageBlock' );
			expect( isLinkableElement( element, new ModelSchema() ) ).toBe( false );
		} );

		it( 'returns false when schema does not allow linking images (inline image)', () => {
			const element = new ModelElement( 'imageInline' );
			expect( isLinkableElement( element, new ModelSchema() ) ).toBe( false );
		} );

		it( 'returns true when passed a block image element and it can be linked', () => {
			const element = new ModelElement( 'imageBlock' );
			const schema = new ModelSchema();

			schema.register( 'imageBlock', {
				allowIn: '$root',
				allowAttributes: [ 'linkHref' ]
			} );

			expect( isLinkableElement( element, schema ) ).toBe( true );
		} );

		it( 'returns true when passed an inline image element and it can be linked', () => {
			const element = new ModelElement( 'imageInline' );
			const schema = new ModelSchema();

			schema.register( 'imageInline', {
				allowIn: '$root',
				allowAttributes: [ 'linkHref' ]
			} );

			expect( isLinkableElement( element, schema ) ).toBe( true );
		} );
	} );

	describe( 'isEmail()', () => {
		it( 'should return true for email string', () => {
			expect( isEmail( 'newsletter@cksource.com' ) ).toBe( true );
		} );

		it( 'should return false for not email string', () => {
			expect( isEmail( 'test' ) ).toBe( false );
			expect( isEmail( 'test.test' ) ).toBe( false );
			expect( isEmail( 'test@test' ) ).toBe( false );
		} );
	} );

	describe( 'addLinkProtocolIfApplicable()', () => {
		it( 'should return link with email protocol for email string', () => {
			expect( addLinkProtocolIfApplicable( 'foo@bar.com' ) ).toBe( 'mailto:foo@bar.com' );
			expect( addLinkProtocolIfApplicable( 'foo@bar.com', 'http://' ) ).toBe( 'mailto:foo@bar.com' );
		} );

		it( 'should return link with http protocol for url string if defaultProtocol is provided', () => {
			expect( addLinkProtocolIfApplicable( 'www.ckeditor.com', 'http://' ) ).toBe( 'http://www.ckeditor.com' );
		} );

		it( 'should not add the default protocol to a link with a protocol from the allowed protocols', () => {
			const allowedProtocols = [ 'https?', 'view-source', 'svn\\+ssh', 'ms-foo' ];

			expect( addLinkProtocolIfApplicable( 'view-source:example.com', 'https://', allowedProtocols ) )
				.toBe( 'view-source:example.com' );
			expect( addLinkProtocolIfApplicable( 'VIEW-SOURCE:example.com', 'https://', allowedProtocols ) )
				.toBe( 'VIEW-SOURCE:example.com' );
			expect( addLinkProtocolIfApplicable( 'svn+ssh://example.com/repo', 'https://', allowedProtocols ) )
				.toBe( 'svn+ssh://example.com/repo' );
			expect( addLinkProtocolIfApplicable( 'view-source:127.0.0.1', 'https://', allowedProtocols ) )
				.toBe( 'view-source:127.0.0.1' );
			expect( addLinkProtocolIfApplicable( 'ms-foo:123', 'https://', allowedProtocols ) ).toBe( 'ms-foo:123' );
		} );

		it( 'should add the default protocol to a link with a protocol that is not allowed, as before', () => {
			expect( addLinkProtocolIfApplicable( 'view-source:example.com', 'https://', [ 'https?' ] ) )
				.toBe( 'https://view-source:example.com' );
			expect( addLinkProtocolIfApplicable( 'view-source:example.com', 'https://' ) ).toBe( 'https://view-source:example.com' );
		} );

		it( 'should add the default protocol to a host with a port also when the allowed protocols are set', () => {
			const allowedProtocols = [ 'https?', 'view-source' ];

			const links = [ 'example.com:8080', 'my-host:8080/path', 'my-host:8080?a=1', 'example.com:8080 ', 'example.com:8080.' ];

			for ( const link of links ) {
				expect( addLinkProtocolIfApplicable( link, 'https://', allowedProtocols ) ).toBe( 'https://' + link );
			}
		} );

		it( 'should test the allowed protocols with the colon, as ensureSafeUrl() does', () => {
			const allowedProtocols = [ '(?!view-source:).+' ];

			expect( addLinkProtocolIfApplicable( 'view-source:example.com', 'https://', allowedProtocols ) )
				.toBe( 'https://view-source:example.com' );
			expect( addLinkProtocolIfApplicable( 'svn+ssh://example.com', 'https://', allowedProtocols ) ).toBe( 'svn+ssh://example.com' );
		} );

		it( 'should add the default protocol to a host with a port also when an allowed protocol is a broad pattern', () => {
			for ( const allowedProtocols of [ [ '.+' ], [ '[a-z][a-z0-9+.-]*' ] ] ) {
				for ( const link of [ 'example.com:8080', 'www.example.com/a:b', 'com.example://open' ] ) {
					expect( addLinkProtocolIfApplicable( link, 'https://', allowedProtocols ) ).toBe( 'https://' + link );
				}
			}
		} );

		it( 'should add mailto to an email address that starts with a non-ASCII letter', () => {
			expect( addLinkProtocolIfApplicable( 'ćma@example.com', 'https://' ) ).toBe( 'mailto:ćma@example.com' );
			expect( addLinkProtocolIfApplicable( 'ćma.pl', 'https://' ) ).toBe( 'https://ćma.pl' );
		} );

		it( 'should not add a protocol to a path or an anchor that contains "@"', () => {
			for ( const link of [ '/users/john@example.com', '#john@example.com', '.john@example.com' ] ) {
				expect( addLinkProtocolIfApplicable( link, 'https://' ) ).toBe( link );
			}
		} );

		it( 'should return unmodified link if not applicable', () => {
			expect( addLinkProtocolIfApplicable( 'test' ) ).toBe( 'test' );
			expect( addLinkProtocolIfApplicable( 'www.ckeditor.com' ) ).toBe( 'www.ckeditor.com' );
			expect( addLinkProtocolIfApplicable( 'http://www.ckeditor.com' ) ).toBe( 'http://www.ckeditor.com' );
			expect( addLinkProtocolIfApplicable( 'http://www.ckeditor.com', 'http://' ) ).toBe( 'http://www.ckeditor.com' );
			expect( addLinkProtocolIfApplicable( 'mailto:foo@bar.com' ) ).toBe( 'mailto:foo@bar.com' );
			expect( addLinkProtocolIfApplicable( 'mailto:foo@bar.com', 'http://' ) ).toBe( 'mailto:foo@bar.com' );
		} );
	} );

	describe( 'getLinkProtocol()', () => {
		it( 'should return the protocol in lowercase', () => {
			expect( getLinkProtocol( 'HTTPS://example.com' ) ).toBe( 'https' );
			expect( getLinkProtocol( 'view-source:example.com' ) ).toBe( 'view-source' );
			expect( getLinkProtocol( 'svn+ssh://example.com' ) ).toBe( 'svn+ssh' );
		} );

		it( 'should return null for a link without a protocol, also a host with a port', () => {
			for ( const link of [ 'www.example.com', 'example.com:8080', 'www.example.com/a:b', '/a:b', '//example.com', '1a:b' ] ) {
				expect( getLinkProtocol( link ) ).toBeNull();
			}
		} );

		it( 'should return null for a link that starts with a control character or a space', () => {
			expect( getLinkProtocol( '\u0001javascript:alert(1)' ) ).toBeNull();
			expect( getLinkProtocol( ' tel:+123' ) ).toBeNull();
		} );
	} );

	describe( 'openLink()', () => {
		let stub;

		beforeEach( () => {
			stub = vi.spyOn( window, 'open' ).mockReturnValue( undefined );
		} );

		it( 'should open a new browser tab', () => {
			const url = 'http://www.ckeditor.com';

			openLink( url );

			expect( stub ).toHaveBeenCalledOnce();
			expect( stub ).toHaveBeenCalledWith( url, '_blank', 'noopener' );
		} );
	} );

	describe( 'extractTextFromLinkRange()', () => {
		let editor;

		beforeEach( async () => {
			function InlineWidget( editor ) {
				editor.model.schema.register( 'inlineWidget', { inheritAllFrom: '$inlineObject' } );
				editor.conversion.elementToElement( {
					view: { name: 'span', class: 'foo' },
					model: 'inlineWidget'
				} );
			}

			editor = await ModelTestEditor.create( {
				plugins: [ Paragraph, InlineWidget, BoldEditing ]
			} );
		} );

		afterEach( async () => {
			await editor.destroy();
		} );

		it( 'should extract text from range', () => {
			_setModelData( editor.model, '<paragraph>foo[bar]baz</paragraph>' );

			const text = extractTextFromLinkRange( editor.model.document.selection.getFirstRange() );

			expect( text ).toBe( 'bar' );
		} );

		it( 'should extract text from range even when split into multiple text nodes with different style', () => {
			_setModelData( editor.model,
				'<paragraph>' +
					'abc[fo' +
					'<$text bold="true">ob</$text>' +
					'ar]def' +
				'</paragraph>'
			);

			expect( editor.model.document.getRoot().getChild( 0 ).childCount ).toBe( 3 );

			const text = extractTextFromLinkRange( editor.model.document.selection.getFirstRange() );

			expect( text ).toBe( 'foobar' );
		} );

		it( 'should return undefined if range includes an inline object', () => {
			_setModelData( editor.model, '<paragraph>foo[ba<inlineWidget></inlineWidget>r]baz</paragraph>' );

			const text = extractTextFromLinkRange( editor.model.document.selection.getFirstRange() );

			expect( text ).toBeUndefined();
		} );

		it( 'should return undefined if range is on an inline object', () => {
			_setModelData( editor.model, '<paragraph>fooba[<inlineWidget></inlineWidget>]rbaz</paragraph>' );

			const text = extractTextFromLinkRange( editor.model.document.selection.getFirstRange() );

			expect( text ).toBeUndefined();
		} );

		it( 'should return undefined if range is spanning multiple blocks', () => {
			_setModelData( editor.model, '<paragraph>f[oo</paragraph><paragraph>ba]z</paragraph>' );

			const text = extractTextFromLinkRange( editor.model.document.selection.getFirstRange() );

			expect( text ).toBeUndefined();
		} );
	} );
} );
