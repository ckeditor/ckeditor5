/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { _getViewData } from '@ckeditor/ckeditor5-engine';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { CodeBlock } from '@ckeditor/ckeditor5-code-block';
import { GeneralHtmlSupport } from '../../src/generalhtmlsupport.js';
import { getModelDataWithAttributes } from '../_utils/utils.js';
import { CodeBlockElementSupport } from '../../src/integrations/codeblock.js';

describe( 'CodeBlockElementSupport', () => {
	let editor, model, editorElement, dataFilter;

	beforeEach( () => {
		editorElement = document.createElement( 'div' );
		document.body.appendChild( editorElement );

		return ClassicTestEditor
			.create( editorElement, {
				plugins: [ CodeBlock, Paragraph, GeneralHtmlSupport ]
			} )
			.then( newEditor => {
				editor = newEditor;
				model = editor.model;

				dataFilter = editor.plugins.get( 'DataFilter' );
			} );
	} );

	afterEach( () => {
		editorElement.remove();

		return editor.destroy();
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( CodeBlockElementSupport.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( CodeBlockElementSupport.isPremiumPlugin ).toBe( false );
	} );

	it( 'should be named', () => {
		expect( editor.plugins.has( 'CodeBlockElementSupport' ) ).toBe( true );
	} );

	it( 'should allow attributes', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: /^(pre|code)$/, attributes: { 'data-foo': /[\s\S]+/ } } );

		editor.setData( '<pre data-foo="foo"><code data-foo="foo">foobar</code></pre>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock htmlContentAttributes="(1)" htmlPreAttributes="(2)" language="plaintext">foobar</codeBlock>',
			attributes: {
				1: {
					attributes: {
						'data-foo': 'foo'
					}
				},
				2: {
					attributes: {
						'data-foo': 'foo'
					}
				}
			}
		} );

		expect( editor.getData() ).toBe( '<pre data-foo="foo">' +
			'<code class="language-plaintext" data-foo="foo">foobar</code>' +
			'</pre>' );
	} );

	it( 'should not preserve the data-copyable attribute that the code block feature converts', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: /^(pre|code)$/, attributes: /^data-/ } );

		editor.setData( '<pre data-copyable="false" data-foo="foo"><code>foobar</code></pre>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock copyable="false" htmlPreAttributes="(1)" language="plaintext">foobar</codeBlock>',
			attributes: {
				1: {
					attributes: {
						'data-foo': 'foo'
					}
				}
			}
		} );

		expect( editor.getData() ).toBe(
			'<pre data-copyable="false" data-foo="foo"><code class="language-plaintext">foobar</code></pre>'
		);
	} );

	it( 'should preserve the data-copyable attribute with a value that the code block feature does not convert', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: /^(pre|code)$/, attributes: /^data-/ } );

		editor.setData( '<pre data-copyable="no"><code>foobar</code></pre>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock htmlPreAttributes="(1)" language="plaintext">foobar</codeBlock>',
			attributes: {
				1: {
					attributes: {
						'data-copyable': 'no'
					}
				}
			}
		} );
	} );

	it( 'should not crash when the code block cannot be inserted into the current context', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: /^(pre|code)$/, attributes: { 'data-foo': /[\s\S]+/ } } );

		// Disallow `codeBlock` everywhere, the same way an inline root ($inlineRoot) does.
		model.schema.addChildCheck( () => false, 'codeBlock' );

		expect( () => {
			editor.setData( '<pre data-foo="foo"><code data-foo="foo">foobar</code></pre>' );
		} ).not.toThrow();
	} );

	it( 'should allow attributes (classes)', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: /^(pre|code)$/, classes: [ 'foo' ] } );

		editor.setData( '<pre class="foo"><code class="foo">foobar</code></pre>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock htmlContentAttributes="(1)" htmlPreAttributes="(2)" language="plaintext">foobar</codeBlock>',
			attributes: {
				1: {
					classes: [ 'foo' ]
				},
				2: {
					classes: [ 'foo' ]
				}
			}
		} );

		expect( editor.getData() ).toBe( '<pre class="foo">' +
			'<code class="language-plaintext foo">foobar</code>' +
			'</pre>' );
	} );

	it( 'should allow attributes (styles)', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: 'pre', styles: { background: 'blue' } } );
		dataFilter.allowAttributes( { name: 'code', styles: { color: 'red' } } );

		editor.setData( '<pre style="background:blue;"><code style="color:red;">foobar</code></pre>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock htmlContentAttributes="(1)" htmlPreAttributes="(2)" language="plaintext">foobar</codeBlock>',
			attributes: {
				1: {
					styles: {
						color: 'red'
					}
				},
				2: {
					styles: {
						background: 'blue'
					}
				}
			}
		} );

		expect( editor.getData() ).toBe( '<pre style="background:blue;">' +
			'<code class="language-plaintext" style="color:red;">foobar</code>' +
			'</pre>' );
	} );

	it( 'should disallow attributes', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: /^(pre|code)$/, attributes: { 'data-foo': /[\s\S]+/ } } );
		dataFilter.disallowAttributes( { name: /^(pre|code)$/, attributes: { 'data-foo': /[\s\S]+/ } } );

		editor.setData( '<pre data-foo="foo"><code data-foo="foo">foobar</code></pre>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock language="plaintext">foobar</codeBlock>',
			attributes: {}
		} );

		expect( editor.getData() ).toBe( '<pre><code class="language-plaintext">foobar</code></pre>' );
	} );

	it( 'should disallow attributes (classes)', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: /^(pre|code)$/, classes: [ 'foo' ] } );
		dataFilter.disallowAttributes( { name: /^(pre|code)$/, classes: [ 'foo' ] } );

		editor.setData( '<pre data-foo="foo"><code data-foo="foo">foobar</code></pre>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock language="plaintext">foobar</codeBlock>',
			attributes: {}
		} );

		expect( editor.getData() ).toBe( '<pre><code class="language-plaintext">foobar</code></pre>' );
	} );

	it( 'should disallow attributes (styles)', () => {
		dataFilter.allowElement( /^(pre|code)$/ );

		dataFilter.allowAttributes( { name: 'pre', styles: { background: 'blue' } } );
		dataFilter.allowAttributes( { name: 'code', styles: { color: 'red' } } );

		dataFilter.disallowAttributes( { name: 'pre', styles: { background: 'blue' } } );
		dataFilter.disallowAttributes( { name: 'code', styles: { color: 'red' } } );

		editor.setData( '<pre style="background:blue;"><code style="color:red;">foobar</code></pre>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock language="plaintext">foobar</codeBlock>',
			attributes: {}
		} );

		expect( editor.getData() ).toBe( '<pre><code class="language-plaintext">foobar</code></pre>' );
	} );

	it( 'should allow attributes on code element existing alone', () => {
		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: 'code', attributes: { 'data-foo': /[\s\S]+/ } } );

		editor.setData( '<p><code data-foo="foo">foobar</code></p>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<paragraph><$text htmlCode="(1)">foobar</$text></paragraph>',
			attributes: {
				1: {
					attributes: {
						'data-foo': 'foo'
					}
				}
			}
		} );

		expect( editor.getData() ).toBe( '<p><code data-foo="foo">foobar</code></p>' );
	} );

	it( 'should not consume attributes already consumed (downcast)', () => {
		[ 'htmlPreAttributes', 'htmlContentAttributes' ].forEach( attributeName => {
			editor.conversion.for( 'downcast' ).add( dispatcher => {
				dispatcher.on( `attribute:${ attributeName }:codeBlock`, ( evt, data, conversionApi ) => {
					conversionApi.consumable.consume( data.item, evt.name );
				}, { priority: 'high' } );
			} );
		} );

		dataFilter.allowElement( /^(pre|code)$/ );
		dataFilter.allowAttributes( { name: /^(pre|code)$/, attributes: { 'data-foo': true } } );

		editor.setData( '<pre data-foo><code data-foo>foobar</code></section>' );

		expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
			data: '<codeBlock htmlContentAttributes="(1)" htmlPreAttributes="(2)" language="plaintext">foobar</codeBlock>',
			// At this point, attribute should still be in the model, as we are testing downcast conversion.
			attributes: {
				1: {
					attributes: {
						'data-foo': ''
					}
				},
				2: {
					attributes: {
						'data-foo': ''
					}
				}
			}
		} );

		expect( editor.getData() ).toBe( '<pre><code class="language-plaintext">foobar</code></pre>' );
	} );

	describe( 'attributes modifications', () => {
		let root;

		beforeEach( () => {
			root = model.document.getRoot();

			dataFilter.allowElement( /^(pre|code)$/ );
			dataFilter.allowAttributes( { name: /^(pre|code)$/, styles: true } );
			dataFilter.allowAttributes( { name: /^(pre|code)$/, classes: true } );
			dataFilter.allowAttributes( { name: /^(pre|code)$/, attributes: true } );
		} );

		describe( 'on the <pre> element', () => {
			it.skip( 'should add new styles', () => {
				editor.setData( '<pre><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'styles', {
						'background-color': 'blue',
						color: 'red'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							styles: {
								'background-color': 'blue',
								color: 'red'
							}
						}
					}
				} );

				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre data-language="Plain text" spellcheck="false" style="background-color:blue;color:red">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);

				expect( editor.getData() ).toBe(
					'<pre style="background-color:blue;color:red;"><code class="language-plaintext">foobar</code></pre>'
				);
			} );

			it.skip( 'should add new classes', () => {
				editor.setData( '<pre><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'classes', [ 'foo' ] );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							classes: [ 'foo' ]
						}
					}
				} );

				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre class="foo" data-language="Plain text" spellcheck="false">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);

				expect( editor.getData() ).toBe(
					'<pre class="foo"><code class="language-plaintext">foobar</code></pre>'
				);
			} );

			it.skip( 'should add new attributes', () => {
				editor.setData( '<pre><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'attributes', {
						'data-foo': 'bar'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							attributes: {
								'data-foo': 'bar'
							}
						}
					}
				} );

				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre data-foo="bar" data-language="Plain text" spellcheck="false">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);

				expect( editor.getData() ).toBe(
					'<pre data-foo="bar"><code class="language-plaintext">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove some styles', () => {
				editor.setData( '<pre style="background-color:blue;color:red;"><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'styles', {
						'background-color': 'blue'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							styles: {
								'background-color': 'blue'
							}
						}
					}
				} );

				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre data-language="Plain text" spellcheck="false" style="background-color:blue">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);

				expect( editor.getData() ).toBe(
					'<pre style="background-color:blue;"><code class="language-plaintext">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove some classes', () => {
				editor.setData( '<pre class="foo bar"><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'classes', [ 'foo' ] );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							classes: [ 'foo' ]
						}
					}
				} );

				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre class="foo" data-language="Plain text" spellcheck="false">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);

				expect( editor.getData() ).toBe(
					'<pre class="foo"><code class="language-plaintext">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove some attributes', () => {
				editor.setData( '<pre data-foo="bar" data-bar="baz"><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'attributes', {
						'data-foo': 'bar'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							attributes: {
								'data-foo': 'bar'
							}
						}
					}
				} );

				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre data-foo="bar" data-language="Plain text" spellcheck="false">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);

				expect( editor.getData() ).toBe(
					'<pre data-foo="bar"><code class="language-plaintext">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove some classes, styles and attributes', () => {
				editor.setData(
					'<pre class="foo bar" style="background-color:blue;color:red;" data-foo="bar" data-bar="baz">' +
						'<code>foobar</code>' +
					'</pre>'
				);

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'classes', [ 'foo' ] );
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'styles', {
						'background-color': 'blue'
					} );
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'attributes', {
						'data-foo': 'bar'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							attributes: {
								'data-foo': 'bar'
							},
							classes: [ 'foo' ],
							styles: {
								'background-color': 'blue'
							}
						}
					}
				} );

				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre class="foo" data-foo="bar" data-language="Plain text" spellcheck="false" style="background-color:blue">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);

				expect( editor.getData() ).toBe(
					'<pre class="foo" style="background-color:blue;" data-foo="bar">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);
			} );

			it.skip( 'should remove all classes, styles and attributes', () => {
				editor.setData(
					'<pre class="foo bar" style="background-color:blue;color:red;" data-foo="bar" data-bar="baz">' +
						'<code>foobar</code>' +
					'</pre>'
				);

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'classes', null );
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'styles', null );
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlAttributes', 'attributes', null );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock language="plaintext">foobar</codeBlock>',
					attributes: {}
				} );

				expect( _getViewData( editor.editing.view, { withoutSelection: true } ) ).toBe(
					'<pre data-language="Plain text" spellcheck="false">' +
						'<code class="language-plaintext">foobar</code>' +
					'</pre>'
				);

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext">foobar</code></pre>'
				);
			} );
		} );

		describe( 'on the <code> element', () => {
			it.skip( 'should add new styles', () => {
				editor.setData( '<pre><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'styles', {
						'background-color': 'blue',
						color: 'red'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlContentAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							styles: {
								'background-color': 'blue',
								color: 'red'
							}
						}
					}
				} );

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext" style="background-color:blue;color:red;">foobar</code></pre>'
				);
			} );

			it.skip( 'should add new classes', () => {
				editor.setData( '<pre><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'classes', [ 'foo' ] );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlContentAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							classes: [ 'foo' ]
						}
					}
				} );

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext foo">foobar</code></pre>'
				);
			} );

			it.skip( 'should add new attributes', () => {
				editor.setData( '<pre><code>foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'attributes', {
						'data-foo': 'bar'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlContentAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							attributes: {
								'data-foo': 'bar'
							}
						}
					}
				} );

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext" data-foo="bar">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove some styles', () => {
				editor.setData( '<pre><code style="background-color:blue;color:red;">foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'styles', {
						'background-color': 'blue'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlContentAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							styles: {
								'background-color': 'blue'
							}
						}
					}
				} );

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext" style="background-color:blue;">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove some classes', () => {
				editor.setData( '<pre><code class="foo bar">foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'classes', [ 'foo' ] );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlContentAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							classes: [ 'foo' ]
						}
					}
				} );

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext foo">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove some attributes', () => {
				editor.setData( '<pre><code data-foo="bar" data-bar="baz">foobar</code></pre>' );

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'attributes', {
						'data-foo': 'bar'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlContentAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							attributes: {
								'data-foo': 'bar'
							}
						}
					}
				} );

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext" data-foo="bar">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove some classes, styles and attributes', () => {
				editor.setData(
					'<pre>' +
						'<code class="foo bar" style="background-color:blue;color:red;" data-foo="bar" data-bar="baz">foobar</code>' +
					'</pre>'
				);

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'classes', [ 'foo' ] );
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'styles', {
						'background-color': 'blue'
					} );
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'attributes', {
						'data-foo': 'bar'
					} );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock htmlContentAttributes="(1)" language="plaintext">foobar</codeBlock>',
					attributes: {
						1: {
							attributes: {
								'data-foo': 'bar'
							},
							classes: [ 'foo' ],
							styles: {
								'background-color': 'blue'
							}
						}
					}
				} );

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext foo" style="background-color:blue;" data-foo="bar">foobar</code></pre>'
				);
			} );

			it.skip( 'should remove all classes, styles and attributes', () => {
				editor.setData(
					'<pre>' +
						'<code class="foo bar" style="background-color:blue;color:red;" data-foo="bar" data-bar="baz">foobar</code>' +
					'</pre>'
				);

				model.change( writer => {
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'classes', null );
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'styles', null );
					setModelHtmlAttribute( writer, root.getChild( 0 ), 'htmlContentAttributes', 'attributes', null );
				} );

				expect( getModelDataWithAttributes( model, { withoutSelection: true } ) ).toEqual( {
					data: '<codeBlock language="plaintext">foobar</codeBlock>',
					attributes: {}
				} );

				expect( editor.getData() ).toBe(
					'<pre><code class="language-plaintext">foobar</code></pre>'
				);
			} );
		} );
	} );
} );

function setModelHtmlAttribute( writer, element, attributeName, subject, value ) {
	const newValue = { ...element.getAttribute( attributeName ) };

	if ( value === null ) {
		delete newValue[ subject ];
	} else {
		newValue[ subject ] = value;
	}

	if ( Object.keys( newValue ).length ) {
		writer.setAttribute( attributeName, newValue, element );
	} else {
		writer.removeAttribute( attributeName, element );
	}
}
