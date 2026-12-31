/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, beforeEach, afterEach, vi, onTestFinished } from 'vitest';
import { DecoupledEditor } from '../src/decouplededitor.js';
import { DecoupledEditorUI } from '../src/decouplededitorui.js';
import { DecoupledEditorUIView } from '../src/decouplededitoruiview.js';

import { HtmlDataProcessor, ModelRootElement } from '@ckeditor/ckeditor5-engine';

import { Context, Plugin } from '@ckeditor/ckeditor5-core';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { Bold } from '@ckeditor/ckeditor5-basic-styles';
import { CKEditorError } from '@ckeditor/ckeditor5-utils';

import { assertCKEditorError } from '@ckeditor/ckeditor5-utils/tests/_utils/utils.js';
import { createIframe, createIframeEditor } from '@ckeditor/ckeditor5-core/tests/_utils/iframe.js';

const editorData = '<p><strong>foo</strong> bar</p>';

describe( 'DecoupledEditor', () => {
	let editor;

	beforeEach( () => {
		vi.spyOn( console, 'warn' ).mockImplementation( () => {} );
	} );

	describe( 'constructor()', () => {
		beforeEach( () => {
			editor = new DecoupledEditor();
		} );

		afterEach( async () => {
			editor.fire( 'ready' );
			await editor.destroy();
		} );

		it( 'uses HTMLDataProcessor', () => {
			expect( editor.data.processor ).toBeInstanceOf( HtmlDataProcessor );
		} );

		it( 'it\'s possible to extract editor name from editor instance', () => {
			expect( Object.getPrototypeOf( editor ).constructor.editorName ).toBe( 'DecoupledEditor' );
		} );

		it( 'has a Data Interface', () => {
			expect( DecoupledEditor.prototype ).toHaveProperty( 'setData', expect.any( Function ) );
			expect( DecoupledEditor.prototype ).toHaveProperty( 'getData', expect.any( Function ) );
		} );

		it( 'creates main root element', () => {
			expect( editor.model.document.getRoot( 'main' ) ).toBeInstanceOf( ModelRootElement );
			expect( editor.model.document.getRoot( 'main' ).name ).toBe( '$root' );
		} );

		it( 'creates main root element with the given modelElement name', () => {
			const customEditor = new DecoupledEditor( {
				root: {
					modelElement: 'customRoot',
					initialData: ''
				}
			} );

			expect( customEditor.model.document.getRoot( 'main' ).name ).toBe( 'customRoot' );

			customEditor.fire( 'ready' );

			return customEditor.destroy();
		} );

		describe( 'ui', () => {
			it( 'is created', () => {
				editor.ui.init();

				expect( editor.ui ).toBeInstanceOf( DecoupledEditorUI );
				expect( editor.ui.view ).toBeInstanceOf( DecoupledEditorUIView );

				editor.ui.destroy();
			} );

			describe( 'automatic toolbar items groupping', () => {
				it( 'should be on by default', async () => {
					const editorElement = document.createElement( 'div' );
					const editor = new DecoupledEditor( editorElement );

					expect( editor.ui.view.toolbar.options.shouldGroupWhenFull ).toBe( true );

					editorElement.remove();

					editor.fire( 'ready' );
					await editor.destroy();
				} );

				it( 'can be disabled using config.toolbar.shouldNotGroupWhenFull', async () => {
					const editorElement = document.createElement( 'div' );
					const editor = new DecoupledEditor( editorElement, {
						toolbar: {
							shouldNotGroupWhenFull: true
						}
					} );

					expect( editor.ui.view.toolbar.options.shouldGroupWhenFull ).toBe( false );

					editorElement.remove();

					editor.fire( 'ready' );
					await editor.destroy();
				} );
			} );

			describe( 'configurable editor label (aria-label)', () => {
				let editorElement;

				beforeEach( () => {
					editorElement = document.createElement( 'div' );

					document.body.appendChild( editorElement );
				} );

				afterEach( () => {
					editorElement.remove();
				} );

				it( 'should be set to the defaut value if not configured', async () => {
					const editor = await DecoupledEditor.create( editorElement, {
						plugins: [ Paragraph, Bold ]
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ) ).toBe(
						'Rich Text Editor. Editing area: main'
					);

					await editor.destroy();
				} );

				it( 'should support the legacy config.label string format', async () => {
					const editor = await DecoupledEditor.create( editorElement, {
						plugins: [ Paragraph, Bold ],
						label: 'Custom label'
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ) ).toBe(
						'Custom label'
					);

					await editor.destroy();
				} );

				it( 'should support the legacy config.label object format', async () => {
					const editor = await DecoupledEditor.create( editorElement, {
						plugins: [ Paragraph, Bold ],
						label: {
							main: 'Custom label'
						}
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ) ).toBe(
						'Custom label'
					);

					await editor.destroy();
				} );

				it( 'should keep an existing value from the source DOM element', async () => {
					editorElement.setAttribute( 'aria-label', 'Pre-existing value' );
					const editor = await DecoupledEditor.create( editorElement, {
						plugins: [ Paragraph, Bold ]
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ), 'Keep value' ).toBe(
						'Pre-existing value'
					);

					await editor.destroy();

					expect( editorElement.getAttribute( 'aria-label' ), 'Restore value' ).toBe( 'Pre-existing value' );
				} );

				it( 'should override the existing value from the source DOM element (legacy config.label)', async () => {
					editorElement.setAttribute( 'aria-label', 'Pre-existing value' );
					const editor = await DecoupledEditor.create( editorElement, {
						plugins: [ Paragraph, Bold ],
						label: 'Custom label'
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ), 'Override value' ).toBe(
						'Custom label'
					);

					await editor.destroy();

					expect( editorElement.getAttribute( 'aria-label' ), 'Restore value' ).toBe( 'Pre-existing value' );
				} );

				it( 'should use default label when creating an editor from initial data rather than a DOM element', async () => {
					const editor = await DecoupledEditor.create( '<p>Initial data</p>', {
						plugins: [ Paragraph, Bold ]
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ), 'Override value' ).toBe(
						'Rich Text Editor. Editing area: main'
					);

					await editor.destroy();
				} );

				it( 'should set custom label when creating an editor from initial data rather than a DOM element', async () => {
					const editor = await DecoupledEditor.create( '<p>Initial data</p>', {
						plugins: [ Paragraph, Bold ],
						label: 'Custom label'
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ), 'Override value' ).toBe(
						'Custom label'
					);

					await editor.destroy();
				} );

				it( 'should support root.label format', async () => {
					const editor = await DecoupledEditor.create( editorElement, {
						plugins: [ Paragraph, Bold ],
						root: { label: 'Root label' }
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ) ).toBe(
						'Root label'
					);

					await editor.destroy();
				} );

				it( 'should support root.label in config-only constructor', async () => {
					const editor = await DecoupledEditor.create( {
						plugins: [ Paragraph, Bold ],
						root: { initialData: '<p>Foo</p>', label: 'Root label' }
					} );

					expect( editor.editing.view.getDomRoot().getAttribute( 'aria-label' ) ).toBe(
						'Root label'
					);

					await editor.destroy();
				} );
			} );
		} );

		describe( 'config.roots.main.initialData', () => {
			it( 'if not set, is set using DOM element data', async () => {
				const editorElement = document.createElement( 'div' );
				editorElement.innerHTML = '<p>Foo</p>';

				const editor = new DecoupledEditor( editorElement );

				expect( editor.config.get( 'roots.main.initialData' ) ).toBe( '<p>Foo</p>' );

				editor.fire( 'ready' );
				await editor.destroy();
			} );

			it( 'if not set, is set using data passed in constructor', async () => {
				const editor = new DecoupledEditor( '<p>Foo</p>' );

				expect( editor.config.get( 'roots.main.initialData' ) ).toBe( '<p>Foo</p>' );

				editor.fire( 'ready' );
				await editor.destroy();
			} );

			it( 'if set, is not overwritten with DOM element data (legacy config.initialData)', async () => {
				const editorElement = document.createElement( 'div' );
				editorElement.innerHTML = '<p>Foo</p>';

				const editor = new DecoupledEditor( editorElement, { initialData: '<p>Bar</p>' } );

				expect( editor.config.get( 'roots.main.initialData' ) ).toBe( '<p>Bar</p>' );

				editor.fire( 'ready' );
				await editor.destroy();
			} );

			it( 'should throw if legacy config.initialData is set and initial data is passed in constructor', () => {
				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( '<p>Foo</p>', { initialData: '<p>Bar</p>' } );
				} ).toThrow( CKEditorError, 'editor-create-initial-data-overspecified' );
			} );

			it( 'should throw if config.root.initialData is set and initial data is passed in constructor', () => {
				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( '<p>Foo</p>', { root: { initialData: '<p>Bar</p>' } } );
				} ).toThrow( CKEditorError, 'editor-create-root-initial-data-overspecified' );
			} );

			it( 'should throw if config.roots.main.initialData is set and initial data is passed in constructor', () => {
				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( '<p>Foo</p>', { roots: { main: { initialData: '<p>Bar</p>' } } } );
				} ).toThrow( CKEditorError, 'editor-create-root-initial-data-overspecified' );
			} );

			it( 'should throw if config.root and config.roots.main is set', () => {
				const editorElement = document.createElement( 'div' );
				editorElement.innerHTML = '<p>Foo</p>';

				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( editorElement, {
						root: { initialData: '<p>abc</p>' },
						roots: { main: { initialData: '<p>Bar</p>' } }
					} );
				} ).toThrow( CKEditorError, 'editor-create-roots-with-main' );
			} );

			it( 'should throw if legacy config.initialData and config.root.initialData is set', () => {
				const editorElement = document.createElement( 'div' );
				editorElement.innerHTML = '<p>Foo</p>';

				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( editorElement, {
						initialData: '<p>abc</p>',
						root: { initialData: '<p>abc</p>' }
					} );
				} ).toThrow( CKEditorError, 'editor-create-legacy-initial-data-overspecified' );
			} );

			it( 'should throw if legacy config.initialData and config.roots.main.initialData is set', () => {
				const editorElement = document.createElement( 'div' );
				editorElement.innerHTML = '<p>Foo</p>';

				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( editorElement, {
						initialData: '<p>abc</p>',
						roots: { main: { initialData: '<p>abc</p>' } }
					} );
				} ).toThrow( CKEditorError, 'editor-create-legacy-initial-data-overspecified' );
			} );

			it( 'should throw if source element and config.root.element are both set', () => {
				const sourceElement = document.createElement( 'div' );
				sourceElement.innerHTML = '<p>Foo</p>';

				const existingElement = document.createElement( 'div' );

				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( sourceElement, { root: { element: existingElement } } );
				} ).toThrow( CKEditorError, 'editor-create-root-element-overspecified' );
			} );
		} );

		describe( 'config.root.placeholder', () => {
			it( 'should normalize config.root.placeholder to config.roots.main.placeholder', () => {
				const editor = new DecoupledEditor( '<p>Foo</p>', {
					root: { placeholder: 'Type here...' }
				} );

				expect( editor.config.get( 'roots.main.placeholder' ) ).toBe( 'Type here...' );
			} );

			it( 'should normalize legacy config.placeholder to config.roots.main.placeholder (legacy)', () => {
				const editor = new DecoupledEditor( '<p>Foo</p>', {
					placeholder: 'Type here...'
				} );

				expect( editor.config.get( 'roots.main.placeholder' ) ).toBe( 'Type here...' );
			} );
		} );

		describe( 'config.root.label', () => {
			it( 'should normalize config.root.label to config.roots.main.label', () => {
				const editor = new DecoupledEditor( '<p>Foo</p>', {
					root: { label: 'Custom label' }
				} );

				expect( editor.config.get( 'roots.main.label' ) ).toBe( 'Custom label' );
			} );

			it( 'should normalize legacy config.label to config.roots.main.label (legacy)', () => {
				const editor = new DecoupledEditor( '<p>Foo</p>', {
					label: 'Custom label'
				} );

				expect( editor.config.get( 'roots.main.label' ) ).toBe( 'Custom label' );
			} );
		} );

		describe( 'config.roots.main.modelAttributes', () => {
			it( 'should be possible to pass model attributes through config', async () => {
				const editor = await DecoupledEditor.create( {
					roots: {
						main: {
							modelAttributes: {
								foo: 1,
								bar: 2
							}
						}
					}
				} );

				const root = editor.model.document.getRoot();

				expect( root.getAttribute( 'foo' ) ).toBe( 1 );
				expect( root.getAttribute( 'bar' ) ).toBe( 2 );

				expect( editor.getRootAttributes() ).toEqual( {
					foo: 1,
					bar: 2
				} );

				await editor.destroy();
			} );
		} );

		describe( 'config.root.modelAttributes', () => {
			it( 'should be possible to pass model attributes through config', async () => {
				const editor = await DecoupledEditor.create( {
					root: {
						modelAttributes: {
							foo: 1,
							bar: 2
						}
					}
				} );

				const root = editor.model.document.getRoot();

				expect( root.getAttribute( 'foo' ) ).toBe( 1 );
				expect( root.getAttribute( 'bar' ) ).toBe( 2 );

				expect( editor.getRootAttributes() ).toEqual( {
					foo: 1,
					bar: 2
				} );

				await editor.destroy();
			} );
		} );

		describe( 'config-only constructor', () => {
			it( 'should create editor with config.root.initialData', async () => {
				const editor = new DecoupledEditor( {
					root: {
						initialData: '<p>Foo</p>'
					}
				} );

				expect( editor.config.get( 'roots.main.initialData' ) ).toBe( '<p>Foo</p>' );

				editor.fire( 'ready' );
				await editor.destroy();
			} );

			it( 'should create editor with config.root.element', async () => {
				const el = document.createElement( 'div' );
				el.innerHTML = '<p>Bar</p>';

				const editor = new DecoupledEditor( {
					root: {
						element: el
					}
				} );

				expect( editor.sourceElement ).toBe( el );
				expect( editor.config.get( 'roots.main.initialData' ) ).toBe( '<p>Bar</p>' );

				editor.fire( 'ready' );
				await editor.destroy();
			} );

			it( 'should create editor with config.root.element and initialData', async () => {
				const el = document.createElement( 'div' );
				el.innerHTML = '<p>Foo</p>';

				const editor = new DecoupledEditor( {
					root: {
						element: el,
						initialData: '<p>Bar</p>'
					}
				} );

				expect( editor.sourceElement ).toBe( el );
				expect( editor.config.get( 'roots.main.initialData' ) ).toBe( '<p>Bar</p>' );

				editor.fire( 'ready' );
				await editor.destroy();
			} );

			it( 'should throw when config.attachTo is set', () => {
				const el = document.createElement( 'div' );

				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( {
						attachTo: el,
						root: {
							initialData: '<p>Foo</p>'
						}
					} );
				} ).toThrow( CKEditorError, 'editor-create-attachto-ignored' );
			} );

			it( 'should throw when config.root.element is a textarea', () => {
				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( {
						root: {
							element: document.createElement( 'textarea' )
						}
					} );
				} ).toThrow( CKEditorError, 'editor-wrong-element' );
			} );

			it( 'should throw when config.root.element is an input', () => {
				expect( () => {
					// eslint-disable-next-line no-new
					new DecoupledEditor( {
						root: {
							element: document.createElement( 'input' )
						}
					} );
				} ).toThrow( CKEditorError, 'editor-wrong-element' );
			} );
		} );

		describe( 'config.root.element', () => {
			describe( 'as a tag name string', () => {
				it( 'should create the editable element with the given tag name', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: 'h1' }
					} );

					expect( newEditor.ui.getEditableElement( 'main' ).tagName ).toBe( 'H1' );

					await newEditor.destroy();
				} );

				it( 'should reflect the tag name on the view root', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: 'h1' }
					} );

					expect( newEditor.editing.view.document.getRoot( 'main' ).name ).toBe( 'h1' );

					await newEditor.destroy();
				} );

				it( 'should leave editor.sourceElement undefined', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: 'h1' }
					} );

					expect( newEditor.sourceElement ).toBeUndefined();

					await newEditor.destroy();
				} );

				it( 'should not treat the tag name as initial data', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: 'h1' }
					} );

					expect( newEditor.getData() ).toBe( '' );

					await newEditor.destroy();
				} );

				it( 'should keep initial data from the constructor argument', async () => {
					const newEditor = await DecoupledEditor.create( '<p>Hello</p>', {
						plugins: [ Paragraph ],
						root: { element: 'h1' }
					} );

					expect( newEditor.getData() ).toBe( '<p>Hello</p>' );

					await newEditor.destroy();
				} );

				it( 'should throw when the tag name is `textarea`', () => {
					expect( () => {
						// eslint-disable-next-line no-new
						new DecoupledEditor( { root: { element: 'textarea' } } );
					} ).toThrow( CKEditorError, 'editor-wrong-element' );
				} );

				it( 'should throw when the tag name is `input`', () => {
					expect( () => {
						// eslint-disable-next-line no-new
						new DecoupledEditor( { root: { element: 'input' } } );
					} ).toThrow( CKEditorError, 'editor-wrong-element' );
				} );

				it( 'should allow two editors with the same tag name', async () => {
					const a = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: 'h1' }
					} );
					const b = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: 'h1' }
					} );

					expect( a.ui.getEditableElement( 'main' ).tagName ).toBe( 'H1' );
					expect( b.ui.getEditableElement( 'main' ).tagName ).toBe( 'H1' );
					expect( a.ui.getEditableElement( 'main' ) ).not.toBe( b.ui.getEditableElement( 'main' ) );

					await a.destroy();
					await b.destroy();
				} );
			} );

			describe( 'as a view element definition object', () => {
				it( 'should create the editable element with the given tag name', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: { name: 'section' } }
					} );

					expect( newEditor.ui.getEditableElement( 'main' ).tagName ).toBe( 'SECTION' );

					await newEditor.destroy();
				} );

				it( 'should reflect the element shape on the view root', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: {
							element: {
								name: 'section',
								classes: [ 'foo' ],
								attributes: { 'data-id': '123' }
							}
						}
					} );

					const viewRoot = newEditor.editing.view.document.getRoot( 'main' );

					expect( viewRoot.name ).toBe( 'section' );
					expect( viewRoot.hasClass( 'foo' ) ).toBe( true );
					expect( viewRoot.getAttribute( 'data-id' ) ).toBe( '123' );

					await newEditor.destroy();
				} );

				it( 'should apply the `classes` array on top of the editor classes', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: { name: 'section', classes: [ 'foo', 'bar' ] } }
					} );

					const editable = newEditor.ui.getEditableElement( 'main' );

					expect( editable.classList.contains( 'ck' ) ).toBe( true );
					expect( editable.classList.contains( 'ck-content' ) ).toBe( true );
					expect( editable.classList.contains( 'foo' ) ).toBe( true );
					expect( editable.classList.contains( 'bar' ) ).toBe( true );

					await newEditor.destroy();
				} );

				it( 'should accept `classes` as a string', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: { name: 'section', classes: 'foo bar' } }
					} );

					const editable = newEditor.ui.getEditableElement( 'main' );

					expect( editable.classList.contains( 'foo' ) ).toBe( true );
					expect( editable.classList.contains( 'bar' ) ).toBe( true );

					await newEditor.destroy();
				} );

				it( 'should apply the `styles` object', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: {
							element: {
								name: 'section',
								styles: { color: 'rgb(255, 0, 0)', 'font-weight': 'bold' }
							}
						}
					} );

					const editable = newEditor.ui.getEditableElement( 'main' );

					expect( editable.style.color ).toBe( 'rgb(255, 0, 0)' );
					expect( editable.style.fontWeight ).toBe( 'bold' );

					await newEditor.destroy();
				} );

				it( 'should apply arbitrary attributes', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: {
							element: {
								name: 'section',
								attributes: { 'data-id': '123', 'data-role': 'editor' }
							}
						}
					} );

					const editable = newEditor.ui.getEditableElement( 'main' );

					expect( editable.getAttribute( 'data-id' ) ).toBe( '123' );
					expect( editable.getAttribute( 'data-role' ) ).toBe( 'editor' );

					await newEditor.destroy();
				} );

				it( 'should support `class` shorthand inside `attributes`', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: {
							element: {
								name: 'section',
								attributes: { class: 'foo bar' }
							}
						}
					} );

					const editable = newEditor.ui.getEditableElement( 'main' );

					expect( editable.classList.contains( 'foo' ) ).toBe( true );
					expect( editable.classList.contains( 'bar' ) ).toBe( true );

					await newEditor.destroy();
				} );

				it( 'should support `style` shorthand inside `attributes`', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: {
							element: {
								name: 'section',
								attributes: { style: 'color: rgb(255, 0, 0); font-weight: bold' }
							}
						}
					} );

					const editable = newEditor.ui.getEditableElement( 'main' );

					expect( editable.style.color ).toBe( 'rgb(255, 0, 0)' );
					expect( editable.style.fontWeight ).toBe( 'bold' );

					await newEditor.destroy();
				} );

				it( 'should concatenate `classes` with `attributes.class`', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: {
							element: {
								name: 'section',
								classes: [ 'foo' ],
								attributes: { class: 'bar' }
							}
						}
					} );

					const editable = newEditor.ui.getEditableElement( 'main' );

					expect( editable.classList.contains( 'foo' ) ).toBe( true );
					expect( editable.classList.contains( 'bar' ) ).toBe( true );

					await newEditor.destroy();
				} );

				it( 'should prefer `styles` object over `attributes.style` string when both are set', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: {
							element: {
								name: 'section',
								styles: { color: 'rgb(0, 128, 0)' },
								attributes: { style: 'color: rgb(255, 0, 0)' }
							}
						}
					} );

					const editable = newEditor.ui.getEditableElement( 'main' );

					expect( editable.style.color ).toBe( 'rgb(0, 128, 0)' );

					await newEditor.destroy();
				} );

				it( 'should throw when the name is `textarea`', () => {
					expect( () => {
						// eslint-disable-next-line no-new
						new DecoupledEditor( { root: { element: { name: 'textarea' } } } );
					} ).toThrow( CKEditorError, 'editor-wrong-element' );
				} );

				it( 'should throw when the name is `input`', () => {
					expect( () => {
						// eslint-disable-next-line no-new
						new DecoupledEditor( { root: { element: { name: 'input' } } } );
					} ).toThrow( CKEditorError, 'editor-wrong-element' );
				} );

				it( 'should leave editor.sourceElement undefined', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { element: { name: 'section' } }
					} );

					expect( newEditor.sourceElement ).toBeUndefined();

					await newEditor.destroy();
				} );
			} );

			describe( 'omitted', () => {
				it( 'should default to a `<div>` editable when no element is provided', async () => {
					const newEditor = await DecoupledEditor.create( {
						plugins: [ Paragraph ],
						root: { initialData: '<p>Foo</p>' }
					} );

					expect( newEditor.ui.getEditableElement( 'main' ).tagName ).toBe( 'DIV' );

					await newEditor.destroy();
				} );
			} );
		} );
	} );

	describe( 'create()', () => {
		it( 'should properly handled async data initialization', async () => {
			const spy = vi.fn();
			let resolver;

			class AsyncDataInit extends Plugin {
				init() {
					this.editor.data.on( 'ready', () => spy( 'ready' ) );

					this.editor.data.on( 'init', evt => {
						evt.stop();
						evt.return = new Promise( resolve => {
							resolver = () => {
								spy( 'asyncInit' );
								// Since we stop `init` event, `data#ready` needs to be fired manually.
								this.editor.data.fire( 'ready' );
								resolve();
							};
						} );
					}, { priority: 'high' } );
				}
			}

			const editorPromise = DecoupledEditor.create( '<p>foo bar</p>', {
				plugins: [ Paragraph, Bold, AsyncDataInit ]
			} );

			// Resolve init promise in next cycle to hold data initialization.
			setTimeout( () => resolver() );

			const editor = await editorPromise;

			expect( spy ).toHaveBeenNthCalledWith( 1, 'asyncInit' );
			expect( spy ).toHaveBeenNthCalledWith( 2, 'ready' );

			await editor.destroy();
		} );

		it( 'should reject if a root element is not a limit element', async () => {
			class NonLimitRootPlugin extends Plugin {
				init() {
					this.editor.model.schema.register( 'nonLimit', { isBlock: true } );
				}
			}

			const createPromise = DecoupledEditor.create( {
				plugins: [ Paragraph, NonLimitRootPlugin ],
				root: { modelElement: 'nonLimit' }
			} );

			await expect( createPromise ).rejects.toThrow( CKEditorError );
			await expect( createPromise ).rejects.toThrow( /editor-root-element-is-not-limit/ );
		} );

		describe( 'editor with data', () => {
			test( () => editorData );
		} );

		describe( 'editor with editable element', () => {
			let editableElement;

			beforeEach( () => {
				editableElement = document.createElement( 'div' );
				editableElement.innerHTML = editorData;
			} );

			test( () => editableElement );
		} );

		it( 'initializes with legacy config.initialData', () => {
			return DecoupledEditor.create( document.createElement( 'div' ), {
				initialData: '<p>Hello world!</p>',
				plugins: [ Paragraph ]
			} ).then( editor => {
				expect( editor.getData() ).toBe( '<p>Hello world!</p>' );

				return editor.destroy();
			} );
		} );

		// https://github.com/ckeditor/ckeditor5/issues/8974
		it( 'initializes with empty content if legacy config.initialData is set to an empty string', () => {
			return DecoupledEditor.create( document.createElement( 'div' ), {
				initialData: '',
				plugins: [ Paragraph ]
			} ).then( editor => {
				expect( editor.getData() ).toBe( '' );

				return editor.destroy();
			} );
		} );

		// See: https://github.com/ckeditor/ckeditor5/issues/746
		it( 'should throw when trying to create the editor using the same source element more than once', () => {
			const sourceElement = document.createElement( 'div' );

			// eslint-disable-next-line no-new
			new DecoupledEditor( sourceElement );

			return DecoupledEditor.create( sourceElement )
				.then(
					() => {
						expect.fail( 'Decoupled editor should not initialize on an element already used by other instance.' );
					},
					err => {
						assertCKEditorError( err, 'editor-source-element-already-used' );
					}
				);
		} );

		it( 'throws error if it is initialized in textarea', () => {
			return DecoupledEditor.create( document.createElement( 'textarea' ) )
				.then(
					() => {
						expect.fail( 'Decoupled editor should throw an error when is initialized in textarea.' );
					},
					err => {
						assertCKEditorError( err, 'editor-wrong-element', null );
					}
				);
		} );

		it( 'throws error if it is initialized in input', () => {
			return DecoupledEditor.create( document.createElement( 'input' ) )
				.then(
					() => {
						expect.fail( 'Decoupled editor should throw an error when is initialized in input.' );
					},
					err => {
						assertCKEditorError( err, 'editor-wrong-element', null );
					}
				);
		} );

		it( 'creates editor from config-only', () => {
			return DecoupledEditor
				.create( {
					root: { initialData: '<p>Hello world!</p>' },
					plugins: [ Paragraph ]
				} )
				.then( newEditor => {
					expect( newEditor.getData() ).toBe( '<p>Hello world!</p>' );
					expect( newEditor.sourceElement ).toBeUndefined();

					return newEditor.destroy();
				} );
		} );

		it( 'creates editor from config-only with root.element', () => {
			const el = document.createElement( 'div' );
			el.innerHTML = '<p>Hello world!</p>';
			document.body.appendChild( el );

			return DecoupledEditor
				.create( {
					root: { element: el },
					plugins: [ Paragraph, Bold ]
				} )
				.then( newEditor => {
					expect( newEditor.getData() ).toBe( '<p>Hello world!</p>' );
					expect( newEditor.sourceElement ).toBe( el );

					return newEditor.destroy();
				} )
				.then( () => {
					el.remove();
				} );
		} );

		it( 'creates editor from config-only with root.element and initialData', () => {
			const el = document.createElement( 'div' );
			el.innerHTML = '<p>Foo</p>';
			document.body.appendChild( el );

			return DecoupledEditor
				.create( {
					root: { element: el, initialData: '<p>Hello world!</p>' },
					plugins: [ Paragraph, Bold ]
				} )
				.then( newEditor => {
					expect( newEditor.getData() ).toBe( '<p>Hello world!</p>' );
					expect( newEditor.sourceElement ).toBe( el );

					return newEditor.destroy();
				} )
				.then( () => {
					el.remove();
				} );
		} );

		function test( getElementOrData ) {
			it( 'creates an instance which inherits from the DecoupledEditor', () => {
				return DecoupledEditor
					.create( getElementOrData(), {
						plugins: [ Paragraph, Bold ]
					} )
					.then( newEditor => {
						expect( newEditor ).toBeInstanceOf( DecoupledEditor );

						return newEditor.destroy();
					} );
			} );

			it( 'loads the initial data', () => {
				return DecoupledEditor
					.create( getElementOrData(), {
						plugins: [ Paragraph, Bold ]
					} )
					.then( newEditor => {
						expect( newEditor.getData() ).toBe( '<p><strong>foo</strong> bar</p>' );

						return newEditor.destroy();
					} );
			} );

			it( 'should not require config object', () => {
				// Just being safe with `builtinPlugins` static property.
				class CustomDecoupledEditor extends DecoupledEditor {}
				CustomDecoupledEditor.builtinPlugins = [ Paragraph, Bold ];

				return CustomDecoupledEditor.create( getElementOrData() )
					.then( newEditor => {
						expect( newEditor.getData() ).toBe( '<p><strong>foo</strong> bar</p>' );

						return newEditor.destroy();
					} );
			} );

			// https://github.com/ckeditor/ckeditor5-editor-classic/issues/53
			it( 'creates an instance of a DecoupledEditor child class', () => {
				class CustomDecoupledEditor extends DecoupledEditor {}

				return CustomDecoupledEditor
					.create( getElementOrData(), {
						plugins: [ Paragraph, Bold ]
					} )
					.then( newEditor => {
						expect( newEditor ).toBeInstanceOf( CustomDecoupledEditor );
						expect( newEditor ).toBeInstanceOf( DecoupledEditor );

						expect( newEditor.getData() ).toBe( '<p><strong>foo</strong> bar</p>' );

						return newEditor.destroy();
					} );
			} );

			// https://github.com/ckeditor/ckeditor5-editor-decoupled/issues/3
			it( 'initializes the data controller', () => {
				let dataInitSpy;

				class DataInitAssertPlugin extends Plugin {
					constructor( editor ) {
						super();

						this.editor = editor;
					}

					init() {
						dataInitSpy = vi.spyOn( this.editor.data, 'init' );
					}
				}

				return DecoupledEditor
					.create( getElementOrData(), {
						plugins: [ Paragraph, Bold, DataInitAssertPlugin ]
					} )
					.then( newEditor => {
						expect( dataInitSpy ).toHaveBeenCalledTimes( 1 );

						return newEditor.destroy();
					} );
			} );

			describe( 'events', () => {
				it( 'fires all events in the right order', () => {
					const fired = [];

					function spy( evt ) {
						fired.push( `${ evt.name }-${ evt.source.constructor.name.toLowerCase() }` );
					}

					class EventWatcher extends Plugin {
						init() {
							this.editor.ui.on( 'ready', spy );
							this.editor.data.on( 'ready', spy );
							this.editor.on( 'ready', spy );
						}
					}

					return DecoupledEditor
						.create( getElementOrData(), {
							plugins: [ EventWatcher ]
						} )
						.then( newEditor => {
							expect( fired ).toEqual( [
								'ready-decouplededitorui',
								'ready-datacontroller',
								'ready-decouplededitor'
							] );

							return newEditor.destroy();
						} );
				} );

				it( 'fires ready once UI is rendered', () => {
					let isReady;

					class EventWatcher extends Plugin {
						init() {
							this.editor.ui.on( 'ready', () => {
								isReady = this.editor.ui.view.isRendered;
							} );
						}
					}

					return DecoupledEditor
						.create( getElementOrData(), {
							plugins: [ EventWatcher ]
						} )
						.then( newEditor => {
							expect( isReady ).toBe( true );

							return newEditor.destroy();
						} );
				} );
			} );
		}
	} );

	describe( 'in an iframe', () => {
		it( 'should use the window of the `config.root.element` element as EditorUI#domWindow', async () => {
			const { editor, domWindow, destroy } = await createIframeEditor(
				element => DecoupledEditor.create( { root: { element }, plugins: [ Paragraph ] } )
			);

			onTestFinished( destroy );

			expect( editor.ui.domWindow ).toBe( domWindow );
			expect( console.warn ).not.toHaveBeenCalled();
		} );

		it( 'should warn when the editable element of an editor created from data is moved into an iframe', async () => {
			const { domDocument, destroy } = await createIframe();

			onTestFinished( destroy );

			const editor = await DecoupledEditor.create( { root: { initialData: '<p>foo</p>' }, plugins: [ Paragraph ] } );
			const editableElement = editor.ui.view.editable.element;

			onTestFinished( () => editor.destroy() );

			domDocument.body.appendChild( editableElement );
			editor.ui.update();

			expect( editor.ui.domWindow ).toBe( window );
			expect( console.warn ).toHaveBeenCalledOnce();
			expect( console.warn ).toHaveBeenCalledWith(
				expect.stringMatching( /^ui-editable-in-another-window/ ),
				{ elements: [ editableElement ] },
				expect.any( String )
			);
		} );
	} );

	describe( 'destroy', () => {
		describe( 'editor with data', () => {
			beforeEach( function() {
				return DecoupledEditor
					.create( editorData, { plugins: [ Paragraph ] } )
					.then( newEditor => {
						editor = newEditor;
					} );
			} );

			test( () => editorData );
		} );

		describe( 'editor with editable element', () => {
			let editableElement;

			beforeEach( function() {
				editableElement = document.createElement( 'div' );
				editableElement.innerHTML = editorData;

				return DecoupledEditor
					.create( editableElement, { plugins: [ Paragraph ] } )
					.then( newEditor => {
						editor = newEditor;
					} );
			} );

			// We don't update the source element by default, so after destroy, it should become empty.
			it( 'don\'t set data back to the element', () => {
				editor.setData( '<p>foo</p><p>bar</p>' );

				return editor.destroy()
					.then( () => {
						expect( editableElement.innerHTML ).toBe( '' );
					} );
			} );

			// Adding `updateSourceElementOnDestroy` config to the editor allows setting the data
			// back to the source element after destroy.
			it( 'sets data back to the element', () => {
				editor.config.set( 'updateSourceElementOnDestroy', true );
				editor.setData( '<p>foo</p>' );

				return editor.destroy()
					.then( () => {
						expect( editableElement.innerHTML ).toBe( '<p>foo</p>' );
					} );
			} );

			test( () => editableElement );
		} );

		function test() {
			it( 'destroys the UI', () => {
				const spy = vi.spyOn( editor.ui, 'destroy' );

				return editor.destroy()
					.then( () => {
						expect( spy ).toHaveBeenCalledTimes( 1 );
					} );
			} );
		}
	} );

	describe( 'static fields', () => {
		it( 'DecoupledEditor.Context', () => {
			expect( DecoupledEditor.Context ).toBe( Context );
		} );
	} );
} );
