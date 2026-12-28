/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ClipboardPipeline } from '@ckeditor/ckeditor5-clipboard';
import { ModelTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/modeltesteditor.js';
import { VirtualTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/virtualtesteditor.js';
import { CodeBlockEditing } from '@ckeditor/ckeditor5-code-block';
import { Enter, ShiftEnter } from '@ckeditor/ckeditor5-enter';
import { Input } from '@ckeditor/ckeditor5-typing';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { UndoEditing } from '@ckeditor/ckeditor5-undo';
import { ModelRange, ViewDocumentDomEventData, _getModelData, _setModelData } from '@ckeditor/ckeditor5-engine';
import { LinkEditing } from '../src/linkediting.js';
import { AutoLink } from '../src/autolink.js';

describe( 'AutoLink', () => {
	let editor;

	it( 'should be named', () => {
		expect( AutoLink.pluginName ).toBe( 'AutoLink' );
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( AutoLink.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( AutoLink.isPremiumPlugin ).toBe( false );
	} );

	it( 'should be loaded without Enter & ShiftEnter features', async () => {
		const editor = await ModelTestEditor.create( {
			plugins: [ Paragraph, Input, LinkEditing, AutoLink ]
		} );

		expect( editor.plugins.has( AutoLink ) ).toBe( true );

		await editor.destroy();
	} );

	describe( 'autolink on paste behavior', () => {
		let model, viewDocument;

		beforeEach( async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, ClipboardPipeline, LinkEditing, AutoLink ]
			} );

			// VirtualTestEditor has no DOM, so this method must be stubbed for all tests.
			// Otherwise it will throw as it accesses the DOM to do its job.
			vi.spyOn( editor.editing.view, 'scrollToTheSelection' ).mockImplementation( () => {} );

			model = editor.model;
			viewDocument = editor.editing.view.document;
		} );

		describe( 'pasting on selected text', () => {
			beforeEach( () => _setModelData( model, '<paragraph>some [selected] text</paragraph>' ) );

			it( 'paste link', () => {
				pasteText( 'http://hello.com' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some [<$text linkHref="http://hello.com">selected</$text>] text</paragraph>'
				);
			} );

			it( 'paste text including a link', () => {
				pasteText( ' http://hello.com' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some  http://hello.com[] text</paragraph>'
				);
			} );

			it( 'paste not a link', () => {
				pasteText( 'hello' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some hello[] text</paragraph>'
				);
			} );

			it( 'paste a HTML link', () => {
				pasteData( {
					'text/plain': 'http://hello.com',
					'text/html': '<a href="http://hello.com">http://hello.com</a>'
				} );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some [<$text linkHref="http://hello.com">selected</$text>] text</paragraph>'
				);
			} );

			it( 'paste a HTML link without a protocol', () => {
				pasteData( {
					'text/plain': 'hello.com',
					'text/html': '<a href="http://hello.com">hello.com</a>'
				} );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some <$text linkHref="http://hello.com">hello.com</$text>[] text</paragraph>'
				);
			} );

			it( 'paste HTML with no plain text', () => {
				pasteData( {
					'text/html': '<span style="font-color: blue">http://hello.com</span>'
				} );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some http://hello.com[] text</paragraph>'
				);
			} );

			it( 'should omit the `drop` clipboard method', () => {
				pasteText( 'http://hello.com', 'drop' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some http://hello.com[] text</paragraph>'
				);
			} );
		} );

		describe( 'pasting on collapsed selection', () => {
			beforeEach( () => _setModelData( model, '<paragraph>some [] text</paragraph>' ) );

			it( 'paste link', () => {
				pasteText( 'http://hello.com' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some http://hello.com[] text</paragraph>'
				);
			} );
		} );

		describe( 'pasting with multiple selection', () => {
			beforeEach( () => {
				_setModelData( model, '<paragraph>some text</paragraph>' );
				const paragraph = model.document.getRoot().getChild( 0 );
				const firstRange = editor.model.createRange(
					editor.model.createPositionAt( paragraph, 0 ),
					editor.model.createPositionAt( paragraph, 4 )
				);
				const secondRange = editor.model.createRange(
					editor.model.createPositionAt( paragraph, 5 ),
					editor.model.createPositionAt( paragraph, 9 )
				);

				model.change( writer => {
					writer.setSelection( [ firstRange, secondRange ] );
				} );
			} );

			it( 'paste link', () => {
				pasteText( 'http://hello.com' );
				// Default behaviour: overwrites the first selection
				expect( _getModelData( model ) ).toBe(
					'<paragraph>http://hello.com[] text</paragraph>'
				);
			} );
		} );

		describe( 'pasting on a link', () => {
			it( 'paste with entire link selected', () => {
				_setModelData( model, '<paragraph>some [<$text linkHref="http://hello.com">selected</$text>] text</paragraph>' );
				pasteText( 'http://world.com' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>some [<$text linkHref="http://world.com">selected</$text>] text</paragraph>'
				);
			} );

			it( 'paste with partially selected link updates and selects the entire link', () => {
				_setModelData( model, '<paragraph><$text linkHref="http://hello.com">some [selected] text</$text></paragraph>' );
				pasteText( 'http://world.com' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>[<$text linkHref="http://world.com">some selected text</$text>]</paragraph>'
				);
			} );

			it( 'paste with selection overlapping the start of the link extends the link', () => {
				_setModelData( model, '<paragraph>[some <$text linkHref="http://hello.com">selected] text</$text></paragraph>' );
				pasteText( 'http://world.com' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>[<$text linkHref="http://world.com">some selected text</$text>]</paragraph>'
				);
			} );

			it( 'paste with selection overlapping the end of the link extends the link', () => {
				_setModelData( model, '<paragraph><$text linkHref="http://hello.com">some [selected</$text> text]</paragraph>' );
				pasteText( 'http://world.com' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>[<$text linkHref="http://world.com">some selected text</$text>]</paragraph>'
				);
			} );

			it( 'paste with two partially selected links overwrites both', () => {
				_setModelData( model,
					`<paragraph>
						<$text linkHref="http://one.com">here [are</$text>
						<$text linkHref="http://two.com">two] links</$text>
					</paragraph>`
				);
				pasteText( 'http://world.com' );
				expect( _getModelData( model ) ).toBe(
					'<paragraph>[<$text linkHref="http://world.com">here are two links</$text>]</paragraph>'
				);
			} );

			it( 'does not modify the selection when the initial range join produces no result', () => {
				_setModelData( model, '<paragraph>some [selected] text</paragraph>' );

				vi.spyOn( ModelRange.prototype, 'getJoined' ).mockReturnValueOnce( null );

				pasteText( 'http://world.com' );

				expect( _getModelData( model ) ).toBe(
					'<paragraph>some [<$text linkHref="http://world.com">selected</$text>] text</paragraph>'
				);
			} );
		} );

		function pasteText( text, method = 'paste' ) {
			pasteData( {
				'text/plain': text
			}, method );
		}

		function pasteData( data, method = 'paste' ) {
			const dataTransferMock = createDataTransfer( data );
			viewDocument.fire( method, {
				dataTransfer: dataTransferMock,
				preventDefault() {},
				stopPropagation() {}
			} );
		}

		function createDataTransfer( data ) {
			return {
				getData( type ) {
					return data[ type ];
				}
			};
		}
	} );

	describe( 'auto link behavior', () => {
		let model;

		beforeEach( async () => {
			editor = await ModelTestEditor.create( {
				plugins: [ Paragraph, Input, Enter, ShiftEnter, LinkEditing, AutoLink ]
			} );

			model = editor.model;

			_setModelData( model, '<paragraph>[]</paragraph>' );
		} );

		it( 'does nothing on typing normal text', () => {
			simulateTyping( 'Cupcake ipsum dolor. Sit amet caramels. Pie jelly-o lemon drops fruitcake.' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Cupcake ipsum dolor. Sit amet caramels. Pie jelly-o lemon drops fruitcake.[]</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute to a text link while typing', () => {
			simulateTyping( 'https://www.cksource.com' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com[]</paragraph>'
			);
		} );

		it( 'adds linkHref attribute to a text link after space', () => {
			simulateTyping( 'https://www.cksource.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="https://www.cksource.com">https://www.cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute if linkHref is not allowed', () => {
			model.schema.addAttributeCheck( () => false ); // Disable all attributes.

			simulateTyping( 'https://www.cksource.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com []</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute if plugin is force-disabled (on space)', () => {
			editor.plugins.get( 'AutoLink' ).forceDisabled( 'test' );

			simulateTyping( 'https://www.cksource.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com []</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute if plugin is force-disabled (on enter)', () => {
			_setModelData( model, '<paragraph>https://www.cksource.com[]</paragraph>' );
			editor.plugins.get( 'AutoLink' ).forceDisabled( 'test' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com</paragraph>' +
				'<paragraph>[]</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute if plugin is force-disabled (on shift enter)', () => {
			_setModelData( model, '<paragraph>https://www.cksource.com[]</paragraph>' );
			editor.plugins.get( 'AutoLink' ).forceDisabled( 'test' );

			editor.execute( 'shiftEnter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com<softBreak></softBreak>[]</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute on enter when the link is selected', () => {
			_setModelData( model, '<paragraph>[https://www.cksource.com]</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>[]</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute on enter when the whole paragraph containing the link is selected', () => {
			_setModelData( model, '<paragraph>[This feature also works with e-mail addresses: https://www.cksource.com]</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>[]</paragraph>'
			);
		} );

		it( 'adds linkHref attribute on enter when the link (containing www) is partially selected (end)' +
			'and the remaining fragment is a proper URL', () => {
			_setModelData( model, '<paragraph>https://www.foo.ba[r.com]</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="https://www.foo.ba">https://www.foo.ba</$text></paragraph><paragraph>[]</paragraph>'
			);
		} );

		it( 'does not add a linkHref attribute for links with www subdomain only, pressing enter with part of its end selected', () => {
			// https://github.com/ckeditor/ckeditor5/issues/8050.
			_setModelData( model, '<paragraph>https://www.ckso[urce.com]</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.ckso</paragraph><paragraph>[]</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute on enter when the link (that does not contain www) is partially selected (end)', () => {
			_setModelData( model, '<paragraph>https://ckso[urce.com]</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://ckso</paragraph><paragraph>[]</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute on enter when the link is partially selected (beginning)', () => {
			_setModelData( model, '<paragraph>[https://www.ckso]urce.com</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph></paragraph><paragraph>[]urce.com</paragraph>'
			);
		} );

		it( 'adds linkHref attribute to a text link after space (inside paragraph)', () => {
			_setModelData( model, '<paragraph>Foo Bar [] Baz</paragraph>' );

			simulateTyping( 'https://www.cksource.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Foo Bar <$text linkHref="https://www.cksource.com">https://www.cksource.com</$text> [] Baz</paragraph>'
			);
		} );

		it( 'adds linkHref attribute to a text link on shift enter', () => {
			_setModelData( model, '<paragraph>https://www.cksource.com[]</paragraph>' );

			editor.execute( 'shiftEnter' );

			// TODO: should test with selection but master has a bug. See: https://github.com/ckeditor/ckeditor5/issues/7459.
			expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
				'<paragraph>' +
				'<$text linkHref="https://www.cksource.com">https://www.cksource.com</$text>' +
				'<softBreak></softBreak>' +
				'</paragraph>'
			);
		} );

		it( 'does not add linkHref attribute to a text link after double soft break', () => {
			_setModelData( model, '<paragraph>https://www.cksource.com<softBreak></softBreak>[]</paragraph>' );

			editor.execute( 'shiftEnter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com<softBreak></softBreak><softBreak></softBreak>[]</paragraph>'
			);
		} );

		it( 'adds linkHref attribute to a text link on enter', () => {
			_setModelData( model, '<paragraph>https://www.cksource.com[]</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>' +
				'<$text linkHref="https://www.cksource.com">https://www.cksource.com</$text>' +
				'</paragraph>' +
				'<paragraph>[]</paragraph>'
			);
		} );

		// https://github.com/ckeditor/ckeditor5/issues/15862
		it( 'adds linkHref to a text link inside an inline limit element on enter', () => {
			editor.model.schema.register( 'limit', {
				isLimit: true,
				allowIn: '$block',
				allowChildren: '$text'
			} );
			editor.conversion.elementToElement( {
				model: 'limit',
				view: {
					name: 'span',
					classes: 'limit'
				}
			} );

			_setModelData( model,
				'<paragraph>outer text' +
				'<limit>inner text https://www.cksource.com[] inner text</limit>' +
				'outer text</paragraph>'
			);

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>outer text' +
				'<limit>inner text <$text linkHref="https://www.cksource.com">https://www.cksource.com[]</$text> inner text</limit>' +
				'outer text</paragraph>'
			);
		} );

		// https://github.com/ckeditor/ckeditor5/issues/15862
		it( 'adds linkHref to a text link inside a block limit element on enter', () => {
			_setModelData( model, '<paragraph>https://www.cksource.com[]</paragraph>' );

			editor.model.schema.extend( 'paragraph', {
				isLimit: true
			} );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>' +
				'<$text linkHref="https://www.cksource.com">https://www.cksource.com[]</$text>' +
				'</paragraph>'
			);
		} );

		it( 'adds "mailto:" to link of detected email addresses', () => {
			simulateTyping( 'newsletter@cksource.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="mailto:newsletter@cksource.com">newsletter@cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'adds default protocol to link of detected www addresses', () => {
			editor.config.set( 'link.defaultProtocol', 'http://' );
			simulateTyping( 'www.cksource.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="http://www.cksource.com">www.cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'does not autolink address without protocol (defaultProtocol is not set or not valid)', () => {
			editor.config.set( 'link.defaultProtocol', '' );
			simulateTyping( 'www.cksource.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>www.cksource.com []</paragraph>'
			);
		} );

		it( 'does not autolink if link is already created', () => {
			_setModelData( model, '<paragraph><$text linkHref="http://www.cksource.com">http://www.cksource.com</$text>[]</paragraph>' );

			const plugin = editor.plugins.get( 'AutoLink' );
			const spy = vi.spyOn( plugin, '_persistAutoLink' );

			editor.execute( 'enter' );

			expect( spy ).not.toHaveBeenCalled();
		} );

		const textsWithPunctuation = [
			[ 'https://cksource.com.', 'https://cksource.com' ],
			[ 'www.cksource.com.', 'https://www.cksource.com' ],
			[ 'hello@cksource.com.', 'mailto:hello@cksource.com' ]
		];

		for ( const [ text, href ] of textsWithPunctuation ) {
			it( `links "${ text }" without the punctuation on enter`, () => {
				editor.config.set( 'link.defaultProtocol', 'https://' );
				_setModelData( model, `<paragraph>See ${ text }[]</paragraph>` );

				editor.execute( 'enter' );

				expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
					`<paragraph>See <$text linkHref="${ href }">${ text.slice( 0, -1 ) }</$text>.</paragraph><paragraph></paragraph>`
				);
			} );
		}

		for ( const punctuation of '!.:,;?' ) {
			it( `does not include "${ punctuation }" at the end of the link on enter`, () => {
				_setModelData( model, `<paragraph>https://www.cksource.com/foo${ punctuation }[]</paragraph>` );

				editor.execute( 'enter' );

				expect( _getModelData( model ) ).toBe(
					'<paragraph><$text linkHref="https://www.cksource.com/foo">https://www.cksource.com/foo</$text>' +
					`${ punctuation }</paragraph><paragraph>[]</paragraph>`
				);
			} );

			it( `does not include "${ punctuation }" at the end of the link on shift enter`, () => {
				_setModelData( model, `<paragraph>https://www.cksource.com/foo${ punctuation }[]</paragraph>` );

				editor.execute( 'shiftEnter' );

				expect( _getModelData( model ) ).toBe(
					'<paragraph><$text linkHref="https://www.cksource.com/foo">https://www.cksource.com/foo</$text>' +
					`${ punctuation }<softBreak></softBreak>[]</paragraph>`
				);
			} );

			it( `does not include "${ punctuation }" at the end of the link after space`, () => {
				simulateTyping( `https://www.cksource.com${ punctuation } ` );

				expect( _getModelData( model ) ).toBe(
					`<paragraph><$text linkHref="https://www.cksource.com">https://www.cksource.com</$text>${ punctuation } []</paragraph>`
				);
			} );
		}

		// Some examples came from https://mathiasbynens.be/demo/url-regex.
		describe( 'supported URL', () => {
			const supportedURLs = [
				'http://cksource.com',
				'https://cksource.com',
				'https://cksource.com:8080',
				'http://www.cksource.com',
				'hTtP://WwW.cKsOuRcE.cOm',
				'http://foo.bar.cksource.com',
				'http://www.cksource.com/some/path/index.html#abc',
				'http://www.cksource.com/some/path/index.html?foo=bar',
				'http://www.cksource.com/some/path/index.html?foo=bar#abc',
				'http://www.cksource.com:8080/some/path/index.html?foo=bar#abc',
				'http://www.cksource.com/some/path/index.html#abc?foo=bar',
				'ftp://cksource.com',
				'http://cksource.com/foo_bar',
				'http://cksource.com/foo_bar/',
				'http://cksource.com/foo_bar_(wikipedia)',
				'http://cksource.com/foo_bar_(wikipedia)_(again)',
				'http://www.cksource.com/wpstyle/?p=364',
				'http://www.cksource.com/wpstyle/?bar=baz&inga=42&quux',
				'http://userid:password@example.com:8080' +
				'http://userid:password@example.com:8080/' +
				'http://userid@cksource.com' +
				'http://userid@cksource.com/' +
				'http://userid@cksource.com:8080' +
				'http://userid@cksource.com:8080/' +
				'http://userid:password@cksource.com' +
				'http://userid:password@cksource.com/' +
				'http://🥳df.ws/123',
				'http://🥳.ws/富',
				'http://🥳.ws',
				'http://🥳.ws/',
				'http://cksource.com/blah_(wikipedia)#cite-1',
				'http://cksource.com/blah_(wikipedia)_blah#cite-1',
				'http://cksource.com/unicode_(🥳)_in_parens',
				'http://cksource.com/(something)?after=parens',
				'http://🥳.cksource.com/',
				'http://code.cksource.com/woot/#&product=browser',
				'http://j.mp',
				'http://ww.mp',
				'http://wwww.mp',
				'ftp://cksource.com/baz',
				'http://cksource.com/?q=Test%20URL-encoded%20stuff',
				'http://مثال.إختبار',
				'http://例子.测试',
				'http://उदाहरण.परीक्षा',
				'http://1337.net',
				'http://a.b-c.de',
				'http://127.0.0.1:8080/ckeditor5/latest/features/link.html',
				'http://192.168.43.58/ckeditor5/latest/features/link.html',
				'http://83.127.13.40',
				'http://userid@83.127.13.40',
				'http://localhost',
				'http://localhost:8080'
			];

			for ( const supportedURL of supportedURLs ) {
				it( `should detect "${ supportedURL }" as a valid URL`, () => {
					simulateTyping( supportedURL + ' ' );

					expect( _getModelData( model ) ).toBe(
						`<paragraph><$text linkHref="${ supportedURL }">${ supportedURL }</$text> []</paragraph>` );
				} );
			}
		} );

		describe( 'invalid or unsupported URL', () => {
			// Some examples came from https://mathiasbynens.be/demo/url-regex.
			const unsupportedOrInvalid = [
				'http://',
				'http://.',
				'http://..',
				'http://../',
				'http://🥳',
				'http://?',
				'http://??',
				'http://??/',
				'http://#',
				'http://##',
				'http://##/',
				'//',
				'//a',
				'///a',
				'///',
				'http:///a',
				'rdar://1234',
				'h://test',
				':// foo bar',
				'ftps://foo.bar/',
				'http://-error-.invalid/',
				'http:/cksource.com',
				'http://www.cksource', // https://github.com/ckeditor/ckeditor5/issues/8050.
				'cksource.com',
				'ww.cksource.com',
				'www.cksource'
			];

			for ( const unsupportedURL of unsupportedOrInvalid ) {
				it( `should not detect "${ unsupportedURL }" as a valid URL`, () => {
					simulateTyping( unsupportedURL + ' ' );

					expect( _getModelData( model ) ).toBe(
						`<paragraph>${ unsupportedURL } []</paragraph>` );
				} );
			}
		} );
	} );

	describe( 'URLs with protocols from config.link.allowedProtocols', () => {
		let model;

		beforeEach( async () => {
			editor = await createEditor( [ 'https?', 'gemini', 'tel', 'file', 'view-source', 'ftps?', 'mailto' ] );
			model = editor.model;

			_setModelData( model, '<paragraph>[]</paragraph>' );
		} );

		afterEach( () => editor.destroy() );

		const supportedURLs = [
			'gemini://example.org',
			'gemini://example.org/path/file.gmi?query#hash',
			'GEMINI://example.org',
			'gemini:example',
			'tel:+123456',
			'file:///home/me/a.txt',
			'view-source:https://example.com',
			'ftps://foo.bar/',
			'mailto:hello@example.com'
		];

		for ( const supportedURL of supportedURLs ) {
			it( `links "${ supportedURL }" after a space`, () => {
				simulateTyping( supportedURL + ' ' );

				expect( _getModelData( model ) ).toBe(
					`<paragraph><$text linkHref="${ supportedURL }">${ supportedURL }</$text> []</paragraph>`
				);
			} );
		}

		const unsupportedURLs = [
			// No target after the protocol.
			'gemini://',
			'gemini:',
			'file:///',
			// The protocol is not allowed.
			'obsidian://open?vault=notes',
			// The protocol must be the whole scheme.
			'xgemini://example.org',
			'gemini-x://example.org',
			// Web protocols keep the host check.
			'http://foo',
			'https://foo',
			'http:foo'
		];

		for ( const unsupportedURL of unsupportedURLs ) {
			it( `does not link "${ unsupportedURL }" after a space`, () => {
				simulateTyping( unsupportedURL + ' ' );

				expect( _getModelData( model ) ).toBe( `<paragraph>${ unsupportedURL } []</paragraph>` );
			} );
		}

		it( 'links a URL that follows other text', () => {
			simulateTyping( 'Visit gemini://example.org ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Visit <$text linkHref="gemini://example.org">gemini://example.org</$text> []</paragraph>'
			);
		} );

		it( 'does not include the punctuation at the end of the URL', () => {
			simulateTyping( 'Call tel:+123456. ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Call <$text linkHref="tel:+123456">tel:+123456</$text>. []</paragraph>'
			);
		} );

		it( 'does not add the default protocol', () => {
			editor.config.set( 'link.defaultProtocol', 'https://' );

			simulateTyping( 'view-source:example.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="view-source:example.com">view-source:example.com</$text> []</paragraph>'
			);
		} );

		it( 'still adds the default protocol to web addresses', () => {
			editor.config.set( 'link.defaultProtocol', 'https://' );

			simulateTyping( 'www.cksource.com ' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="https://www.cksource.com">www.cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'links a URL on enter', () => {
			_setModelData( model, '<paragraph>gemini://example.org[]</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="gemini://example.org">gemini://example.org</$text></paragraph>' +
				'<paragraph>[]</paragraph>'
			);
		} );

		it( 'does not link a URL that ends with two punctuation characters', () => {
			simulateTyping( 'Call tel:+123456.. ' );

			expect( _getModelData( model ) ).toBe( '<paragraph>Call tel:+123456.. []</paragraph>' );
		} );

		it( 'does not include the punctuation at the end of the URL on enter', () => {
			_setModelData( model, '<paragraph>Call tel:+123456.[]</paragraph>' );

			editor.execute( 'enter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>Call <$text linkHref="tel:+123456">tel:+123456</$text>.</paragraph>' +
				'<paragraph>[]</paragraph>'
			);
		} );

		it( 'links a URL on shift enter', () => {
			_setModelData( model, '<paragraph>gemini://example.org[]</paragraph>' );

			editor.execute( 'shiftEnter' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="gemini://example.org">gemini://example.org</$text><softBreak></softBreak>[]</paragraph>'
			);
		} );

		it( 'links the selected text when a URL is pasted', () => {
			_setModelData( model, '<paragraph>some [selected] text</paragraph>' );

			pasteText( 'gemini://example.org' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>some [<$text linkHref="gemini://example.org">selected</$text>] text</paragraph>'
			);
		} );

		for ( const punctuation of '!.:,;?' ) {
			it( `does not link the selected text when a pasted URL ends with "${ punctuation }"`, () => {
				_setModelData( model, '<paragraph>some [selected] text</paragraph>' );

				pasteText( `gemini://example.org${ punctuation }` );

				expect( _getModelData( model ) ).toBe( `<paragraph>some gemini://example.org${ punctuation }[] text</paragraph>` );
			} );
		}

		it( 'does not link the selected text when a bare protocol is pasted', () => {
			_setModelData( model, '<paragraph>some [selected] text</paragraph>' );

			pasteText( 'gemini://' );

			expect( _getModelData( model ) ).toBe( '<paragraph>some gemini://[] text</paragraph>' );
		} );

		function pasteText( text ) {
			editor.editing.view.document.fire( 'paste', {
				dataTransfer: {
					getData: type => type === 'text/plain' ? text : ''
				},
				preventDefault() {},
				stopPropagation() {}
			} );
		}
	} );

	describe( 'URLs with protocols from config.link.autoLinkProtocols set to an array', () => {
		afterEach( () => editor.destroy() );

		it( 'checks the protocol written in a URL that contains "@"', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'https' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'https://user@example.com ssh://git@github.com user:pass@example.com hello@example.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="https://user@example.com">https://user@example.com</$text> ' +
				'ssh://git@github.com user:pass@example.com hello@example.com []</paragraph>'
			);
		} );

		it( 'links an e-mail address that starts with a non-ASCII letter with mailto', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'mailto' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'ćma@example.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="mailto:ćma@example.com">ćma@example.com</$text> []</paragraph>'
			);

			editor.config.set( 'link.autoLinkProtocols', [ 'https' ] );
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'ćma@example.com ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>ćma@example.com []</paragraph>' );
		} );

		it( 'links a path with "@" as a relative link, as before', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'http', 'https', 'ftp', 'mailto' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( '/users/john@example.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="/users/john@example.com">/users/john@example.com</$text> []</paragraph>'
			);

			editor.config.set( 'link.autoLinkProtocols', [ 'mailto' ] );
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( '/users/john@example.com ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>/users/john@example.com []</paragraph>' );
		} );

		it( 'checks a protocol-relative URL as https', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'https' ] } );
			editor.config.set( 'link.defaultProtocol', 'http://' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( '//cksource.com //user@cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="//cksource.com">//cksource.com</$text> ' +
				'<$text linkHref="//user@cksource.com">//user@cksource.com</$text> []</paragraph>'
			);

			editor.config.set( 'link.autoLinkProtocols', [ 'http', 'mailto' ] );
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( '//cksource.com //user@cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>//cksource.com //user@cksource.com []</paragraph>' );
		} );

		it( 'checks a web address without a protocol with the protocol from config.link.defaultProtocol', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'http' ] } );
			editor.config.set( 'link.defaultProtocol', 'http://' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'www.cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="http://www.cksource.com">www.cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'gives the pasted URL the same protocol as a typed one', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'http', 'mailto' ] } );
			editor.config.set( 'link.defaultProtocol', 'http://' );

			const cases = [ [ 'www.cksource.com', 'http://www.cksource.com' ], [ 'hello@cksource.com', 'mailto:hello@cksource.com' ] ];

			for ( const [ text, href ] of cases ) {
				_setModelData( editor.model, '<paragraph>some [selected] text</paragraph>' );
				editor.editing.view.document.fire( 'paste', {
					dataTransfer: {
						getData: type => type === 'text/plain' ? text : ''
					},
					preventDefault() {},
					stopPropagation() {}
				} );

				expect( _getModelData( editor.model ) ).toBe(
					`<paragraph>some [<$text linkHref="${ href }">selected</$text>] text</paragraph>`
				);
			}
		} );

		it( 'does not link an e-mail-like text that browsers read with another protocol after a control character', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'http', 'https', 'ftp', 'mailto' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( '\u0001javascript:alert(1)//@example.com ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>\u0001javascript:alert(1)//@example.com []</paragraph>' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( '\u0001com.example:x@example.com ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>\u0001com.example:x@example.com []</paragraph>' );
		} );

		it( 'does not link anything when set to false', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: false } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'https://cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>https://cksource.com []</paragraph>' );
		} );

		it( 'does not link a web address when config.link.defaultProtocol has a protocol that is not on the list', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'http', 'https', 'ftp', 'mailto' ] } );
			editor.config.set( 'link.defaultProtocol', 'ftps://' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'www.cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>www.cksource.com []</paragraph>' );

			editor.config.set( 'link.autoLinkProtocols', [ 'ftps' ] );
			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'www.cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="ftps://www.cksource.com">www.cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'links an e-mail address with the default value', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'http', 'https', 'ftp', 'mailto' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'hello@example.com ssh://git@github.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="mailto:hello@example.com">hello@example.com</$text> ssh://git@github.com []</paragraph>'
			);
		} );

		it( 'does not link a URL without a protocol without web protocols', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'mailto' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( '//cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>//cksource.com []</paragraph>' );

			_setModelData( editor.model, '<paragraph>some [selected] text</paragraph>' );
			editor.editing.view.document.fire( 'paste', {
				dataTransfer: {
					getData: type => type === 'text/plain' ? 'www.cksource.com' : ''
				},
				preventDefault() {},
				stopPropagation() {}
			} );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>some www.cksource.com[] text</paragraph>' );
		} );

		it( 'links a protocol-relative URL, as before', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'https' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( '//cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="//cksource.com">//cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'keeps the protocol of a URL that starts with digits, also with config.link.defaultProtocol', async () => {
			editor = await createEditor( [ 'https?', 'view-source', 'ms-foo' ], {
				autoLinkProtocols: [ 'https', 'view-source', 'ms-foo' ]
			} );
			editor.config.set( 'link.defaultProtocol', 'https://' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'view-source:127.0.0.1 ms-foo:123 ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="view-source:127.0.0.1">view-source:127.0.0.1</$text> ' +
				'<$text linkHref="ms-foo:123">ms-foo:123</$text> []</paragraph>'
			);
		} );

		it( 'does not add config.link.defaultProtocol to a URL with a protocol that is not allowed', async () => {
			editor = await createEditor( [ 'https?' ], { autoLinkProtocols: [ 'ms-foo' ] } );
			editor.config.set( 'link.defaultProtocol', 'https://' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'ms-foo:123 ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph><$text linkHref="ms-foo:123">ms-foo:123</$text> []</paragraph>' );
		} );

		it( 'links only the protocols from the array', async () => {
			editor = await createEditor( [ 'https?', 'tel', 'gemini', 'slack' ], { autoLinkProtocols: [ 'tel', 'gemini' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'tel:+123456 gemini://example.org slack:general ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="tel:+123456">tel:+123456</$text> ' +
				'<$text linkHref="gemini://example.org">gemini://example.org</$text> slack:general []</paragraph>'
			);
		} );

		it( 'links a protocol written in uppercase', async () => {
			editor = await createEditor( [ 'https?', 'tel' ], { autoLinkProtocols: [ 'tel' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'TEL:+123456 ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="TEL:+123456">TEL:+123456</$text> []</paragraph>'
			);
		} );

		it( 'links an e-mail address also when config.link.allowedProtocols does not allow mailto', async () => {
			editor = await createEditor( [ 'https?', 'tel' ], { autoLinkProtocols: [ 'mailto' ] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'mailto:hello@example.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="mailto:hello@example.com">mailto:hello@example.com</$text> []</paragraph>'
			);
		} );
	} );

	describe( 'config.link.autoLinkProtocols', () => {
		afterEach( () => editor.destroy() );

		it( 'links web and e-mail addresses by default', async () => {
			editor = await VirtualTestEditor.create( {
				plugins: [ Paragraph, Input, LinkEditing, AutoLink ],
				link: { allowedProtocols: [ 'https?', 'mailto', 'gemini', 'tel' ] }
			} );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'gemini://example.org tel:+123456 mailto:foo ftp://cksource.com hello@cksource.com ' );

			expect( editor.config.get( 'link.autoLinkProtocols' ) ).toEqual( [ 'http', 'https', 'ftp', 'mailto' ] );
			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph>gemini://example.org tel:+123456 mailto:foo ' +
				'<$text linkHref="ftp://cksource.com">ftp://cksource.com</$text> ' +
				'<$text linkHref="mailto:hello@cksource.com">hello@cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'does not link web addresses without web protocols', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'mailto' ] } );
			editor.config.set( 'link.defaultProtocol', 'https://' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'https://cksource.com www.cksource.com hello@cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph>https://cksource.com www.cksource.com ' +
				'<$text linkHref="mailto:hello@cksource.com">hello@cksource.com</$text> []</paragraph>'
			);
		} );

		it( 'does not link the selected text when a pasted URL has a protocol that is not on the list', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'mailto' ] } );

			_setModelData( editor.model, '<paragraph>some [selected] text</paragraph>' );
			editor.editing.view.document.fire( 'paste', {
				dataTransfer: {
					getData: type => type === 'text/plain' ? 'https://cksource.com' : ''
				},
				preventDefault() {},
				stopPropagation() {}
			} );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>some https://cksource.com[] text</paragraph>' );
		} );

		it( 'links the selected text when a URL without a protocol is pasted, as before', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: [ 'https' ] } );

			_setModelData( editor.model, '<paragraph>some [selected] text</paragraph>' );
			editor.editing.view.document.fire( 'paste', {
				dataTransfer: {
					getData: type => type === 'text/plain' ? 'www.cksource.com' : ''
				},
				preventDefault() {},
				stopPropagation() {}
			} );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph>some [<$text linkHref="www.cksource.com">selected</$text>] text</paragraph>'
			);
		} );

		it( 'does not link anything when it is empty', async () => {
			editor = await createEditor( [ 'https?', 'mailto', 'tel' ], { autoLinkProtocols: [] } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'https://cksource.com hello@cksource.com tel:+123456 ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph>https://cksource.com hello@cksource.com tel:+123456 []</paragraph>'
			);
		} );

		it( 'does not treat a host with a port as a protocol when config.link.allowedProtocols has a broad pattern', async () => {
			editor = await createEditor( [ '.+' ], { autoLinkProtocols: true } );
			editor.config.set( 'link.defaultProtocol', 'https://' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'www.cksource.com:8080 cksource.com:8080 ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>www.cksource.com:8080 cksource.com:8080 []</paragraph>' );
		} );

		it( 'reads config.link.allowedProtocols with the colon, as the editor does, when it is true', async () => {
			editor = await createEditor( [ '(?!javascript:|data:).+' ], { autoLinkProtocols: true } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'javascript:alert(1) data:text/html,x tel:+123456 ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph>javascript:alert(1) data:text/html,x <$text linkHref="tel:+123456">tel:+123456</$text> []</paragraph>'
			);
		} );

		it( 'does not link a URL that the editor renders as "#" when it is true', async () => {
			editor = await createEditor( [ '(?!javascript:alert).+' ], { autoLinkProtocols: true } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'javascript:alert(1) ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>javascript:alert(1) []</paragraph>' );
		} );

		it( 'does not link a protocol with a digit that config.link.allowedProtocols does not have when it is true', async () => {
			editor = await createEditor( [ 'https?', 'mailto' ], { autoLinkProtocols: true } );
			editor.config.set( 'link.defaultProtocol', 'https://' );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 's3:bucket server1:8080/path web1.example.com:8080 ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph>s3:bucket server1:8080/path web1.example.com:8080 []</paragraph>'
			);
		} );

		it( 'links the default allowed protocols when it is true and config.link.allowedProtocols is not set', async () => {
			editor = await createEditor( undefined, { autoLinkProtocols: true } );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'ftps://example.org gemini://example.org https://cksource.com ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="ftps://example.org">ftps://example.org</$text> gemini://example.org ' +
				'<$text linkHref="https://cksource.com">https://cksource.com</$text> []</paragraph>'
			);
		} );
	} );

	describe( 'URLs with protocols from config.link.allowedProtocols written as regular expressions', () => {
		afterEach( () => editor.destroy() );

		it( 'ignores an empty protocol', async () => {
			editor = await createEditor( [ '' ] );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'Text :foo ' );

			expect( _getModelData( editor.model ) ).toBe( '<paragraph>Text :foo []</paragraph>' );
		} );

		it( 'links URLs when the protocols have capturing groups or uppercase letters', async () => {
			editor = await createEditor( [ '(gemini)', 'TEL' ] );

			_setModelData( editor.model, '<paragraph>[]</paragraph>' );
			simulateTyping( 'gemini://example.org tel:+123456 ' );

			expect( _getModelData( editor.model ) ).toBe(
				'<paragraph><$text linkHref="gemini://example.org">gemini://example.org</$text> ' +
				'<$text linkHref="tel:+123456">tel:+123456</$text> []</paragraph>'
			);
		} );
	} );

	describe( 'URLs with protocols when config.link.allowedProtocols has no extra protocols', () => {
		afterEach( () => editor.destroy() );

		for ( const allowedProtocols of [ undefined, [ 'https?', 'ftp' ] ] ) {
			it( `does not link "gemini://example.org" when the option is ${ JSON.stringify( allowedProtocols ) }`, async () => {
				editor = await createEditor( allowedProtocols );

				_setModelData( editor.model, '<paragraph>[]</paragraph>' );
				simulateTyping( 'gemini://example.org https://cksource.com ' );

				expect( _getModelData( editor.model ) ).toBe(
					'<paragraph>gemini://example.org ' +
					'<$text linkHref="https://cksource.com">https://cksource.com</$text> []</paragraph>'
				);
			} );
		}
	} );

	async function createEditor( allowedProtocols, { autoLinkProtocols = true } = {} ) {
		const editor = await VirtualTestEditor.create( {
			plugins: [ Paragraph, Input, Enter, ShiftEnter, ClipboardPipeline, LinkEditing, AutoLink ],
			link: { allowedProtocols, autoLinkProtocols }
		} );

		// VirtualTestEditor has no DOM, so this method must be stubbed. Otherwise it will throw as it accesses the DOM.
		vi.spyOn( editor.editing.view, 'scrollToTheSelection' ).mockImplementation( () => {} );

		return editor;
	}

	describe( 'Undo integration', () => {
		let model;

		beforeEach( async () => {
			editor = await ModelTestEditor.create( {
				plugins: [ Paragraph, Input, Enter, ShiftEnter, LinkEditing, AutoLink, UndoEditing ]
			} );

			model = editor.model;

			_setModelData( model, '<paragraph>https://www.cksource.com[]</paragraph>' );
		} );

		it( 'should undo auto-linking (after space)', () => {
			simulateTyping( ' ' );

			editor.commands.execute( 'undo' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com []</paragraph>'
			);
		} );

		it( 'should undo auto-linking (after <softBreak>)', () => {
			editor.execute( 'shiftEnter' );

			editor.commands.execute( 'undo' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com<softBreak></softBreak>[]</paragraph>'
			);
		} );

		it( 'should undo auto-linking (after enter)', () => {
			editor.execute( 'enter' );

			editor.commands.execute( 'undo' );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com</paragraph>' +
				'<paragraph>[]</paragraph>'
			);
		} );

		it( 'should undo auto-linking by pressing backspace', () => {
			const viewDocument = editor.editing.view.document;
			const deleteEvent = new ViewDocumentDomEventData(
				viewDocument,
				{ preventDefault: vi.fn() },
				{ direction: 'backward', unit: 'codePoint', sequence: 1 }
			);

			simulateTyping( ' ' );

			viewDocument.fire( 'delete', deleteEvent );

			expect( _getModelData( model ) ).toBe(
				'<paragraph>https://www.cksource.com []</paragraph>'
			);
		} );

		// https://github.com/ckeditor/ckeditor5/issues/12447
		it( 'should not undo auto-linking by pressing backspace after any other change has been made', () => {
			const viewDocument = editor.editing.view.document;
			const deleteEvent = new ViewDocumentDomEventData(
				viewDocument,
				{ preventDefault: vi.fn() },
				{ direction: 'backward', unit: 'codePoint', sequence: 1 }
			);

			simulateTyping( ' abc' );

			viewDocument.fire( 'delete', deleteEvent );
			viewDocument.fire( 'delete', deleteEvent );
			viewDocument.fire( 'delete', deleteEvent );
			viewDocument.fire( 'delete', deleteEvent );
			viewDocument.fire( 'delete', deleteEvent );

			expect( _getModelData( model ) ).toBe(
				'<paragraph><$text linkHref="https://www.cksource.com">https://www.cksource.co</$text>[]</paragraph>'
			);
		} );
	} );

	describe( 'Code blocks integration', () => {
		let model;

		beforeEach( async () => {
			editor = await ModelTestEditor.create( {
				plugins: [ Paragraph, Input, Enter, ShiftEnter, LinkEditing, AutoLink, CodeBlockEditing ]
			} );

			model = editor.model;
		} );

		it( 'should be disabled inside code blocks (on space)', () => {
			_setModelData( model, '<codeBlock language="plaintext">some [] code</codeBlock>' );

			const plugin = editor.plugins.get( 'AutoLink' );

			simulateTyping( 'www.cksource.com' );

			expect( plugin.isEnabled ).toBe( false );
			expect( _getModelData( model, { withoutSelection: true } ) )
				.toBe( '<codeBlock language="plaintext">some www.cksource.com code</codeBlock>' );
		} );

		it( 'should be disabled inside code blocks (on enter)', () => {
			_setModelData( model, '<codeBlock language="plaintext">some www.cksource.com[] code</codeBlock>' );

			const plugin = editor.plugins.get( 'AutoLink' );

			editor.execute( 'enter' );

			expect( plugin.isEnabled ).toBe( false );
			expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
				'<codeBlock language="plaintext">some www.cksource.com</codeBlock>' +
				'<codeBlock language="plaintext"> code</codeBlock>'
			);
		} );

		it( 'should be disabled inside code blocks (on shift-enter)', () => {
			_setModelData( model, '<codeBlock language="plaintext">some www.cksource.com[] code</codeBlock>' );

			const plugin = editor.plugins.get( 'AutoLink' );

			editor.execute( 'shiftEnter' );

			expect( plugin.isEnabled ).toBe( false );
			expect( _getModelData( model, { withoutSelection: true } ) ).toBe(
				'<codeBlock language="plaintext">some www.cksource.com<softBreak></softBreak> code</codeBlock>'
			);
		} );
	} );

	function simulateTyping( text ) {
		const letters = text.split( '' );

		for ( const letter of letters ) {
			editor.execute( 'insertText', { text: letter } );
		}
	}
} );
