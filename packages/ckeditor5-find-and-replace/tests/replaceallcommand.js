/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ModelTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/modeltesteditor.js';
import { _setModelData, _getModelData } from '@ckeditor/ckeditor5-engine';
import { FindAndReplaceEditing } from '../src/findandreplaceediting.js';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { BoldEditing } from '@ckeditor/ckeditor5-basic-styles';
import { UndoEditing } from '@ckeditor/ckeditor5-undo';

import { uid, Collection } from '@ckeditor/ckeditor5-utils';

describe( 'ReplaceAllCommand', () => {
	let editor, model, command;

	beforeEach( () => {
		return ModelTestEditor
			.create( {
				plugins: [ FindAndReplaceEditing, Paragraph, BoldEditing, UndoEditing ]
			} )
			.then( newEditor => {
				editor = newEditor;
				model = editor.model;
				command = editor.commands.get( 'replaceAll' );
			} );
	} );

	afterEach( () => {
		return editor.destroy();
	} );

	describe( 'isEnabled', () => {
		it( 'should be enabled in empty document', () => {
			_setModelData( model, '[]' );
			expect( command.isEnabled ).toBe( true );
		} );

		it( 'should be enabled by default', () => {
			_setModelData( model, '<paragraph>foo[]</paragraph>' );
			expect( command.isEnabled ).toBe( true );
		} );
	} );

	describe( 'state', () => {
		it( 'is set to plugin\'s state', () => {
			expect( command._state ).toBe( editor.plugins.get( 'FindAndReplaceEditing' ).state );
		} );
	} );

	describe( 'execute()', () => {
		it( 'should replace all text occurrences in the document', () => {
			_setModelData( model, '<paragraph>Foo bar baz</paragraph><paragraph>Foo bar baz</paragraph>' );

			editor.execute( 'replaceAll', 'new', 'bar' );

			expect( editor.getData() ).toBe( '<p>Foo new baz</p><p>Foo new baz</p>' );
		} );

		it( 'should not change model if nothing was matched', () => {
			_setModelData( model, '<paragraph>Foo bar baz</paragraph><paragraph>Foo bar baz</paragraph>' );

			editor.execute( 'replaceAll', 'new', 'baar' );

			expect( editor.getData() ).toBe( '<p>Foo bar baz</p><p>Foo bar baz</p>' );
		} );

		it( 'should return the number of replaced matches', () => {
			_setModelData( model, '<paragraph>Foo bar baz</paragraph><paragraph>Foo bar baz</paragraph>' );

			expect( editor.execute( 'replaceAll', 'new', 'bar' ) ).toBe( 2 );
			expect( editor.execute( 'replaceAll', 'new', 'bar' ) ).toBe( 0 );
		} );

		it( 'should not add search results found inside the inserted text', () => {
			_setModelData( model, '<paragraph>cat cat</paragraph><paragraph>cat</paragraph>' );

			const results = editor.plugins.get( 'FindAndReplaceEditing' ).find( 'cat' );

			expect( editor.execute( 'replaceAll', 'cats', results ) ).toBe( 3 );
			expect( editor.getData() ).toBe( '<p>cats cats</p><p>cats</p>' );
			expect( results.length ).toBe( 0 );
		} );

		// Removing the results one by one, each in its own change, froze the editor for seconds with hundreds of matches.
		it( 'should discard the search results found inside the inserted text in a constant number of model changes', () => {
			const countModelChanges = matchCount => {
				_setModelData( model, '<paragraph>' + 'cat '.repeat( matchCount ) + '</paragraph>' );

				const results = editor.plugins.get( 'FindAndReplaceEditing' ).find( 'cat' );
				const spy = vi.fn();

				model.document.on( 'change', spy );
				editor.execute( 'replaceAll', 'cats', results );
				model.document.off( 'change', spy );

				return spy.mock.calls.length;
			};

			expect( countModelChanges( 6 ) ).toBe( countModelChanges( 3 ) );
		} );

		it( 'should not add search results found inside the inserted text when replacing inside another change block', () => {
			_setModelData( model, '<paragraph>cat cat</paragraph>' );

			const results = editor.plugins.get( 'FindAndReplaceEditing' ).find( 'cat' );

			// The search re-runs only at the end of this block, after the command finished.
			model.change( () => {
				editor.execute( 'replaceAll', 'cats', results );
			} );

			expect( editor.getData() ).toBe( '<p>cats cats</p>' );
			expect( results.length ).toBe( 0 );
		} );

		it( 'should add the matches of the active search created by replacing another text', () => {
			_setModelData( model, '<paragraph>bar foo foo</paragraph>' );

			const findAndReplaceEditing = editor.plugins.get( 'FindAndReplaceEditing' );
			const { state } = findAndReplaceEditing;

			findAndReplaceEditing.find( 'bar' );
			editor.execute( 'replaceAll', 'bar', 'foo' );

			expect( editor.getData() ).toBe( '<p>bar bar bar</p>' );
			expect( state.results.length ).toBe( 3 );
		} );

		it( 'should replace all passed results in the document', () => {
			_setModelData( model, '<paragraph>Foo bar [b]az</paragraph><paragraph>[Foo] bar baz</paragraph>' );

			const ranges = editor.model.document.selection.getRanges();
			const results = new Collection();

			model.change( writer => {
				for ( const range of ranges ) {
					const id = uid();

					results.add( {
						id,
						label: 'label',
						marker: writer.addMarker( id, {
							usingOperation: false,
							affectsData: false,
							range
						} )
					} );
				}
			} );

			editor.execute( 'replaceAll', 'new', results );

			expect( editor.getData() ).toBe( '<p>Foo bar newaz</p><p>new bar baz</p>' );
		} );

		it( 'should work with empty document', () => {
			_setModelData( model, '' );

			editor.execute( 'replaceAll', 'new', 'bar' );

			expect( editor.getData() ).toBe( '' );
		} );

		it( 'should replace all occurrences in multiple roots', async () => {
			class MultiRootEditor extends ModelTestEditor {
				constructor( config ) {
					super( config );

					this.model.document.createRoot( '$root', 'second' );
				}
			}

			const multiRootEditor = await MultiRootEditor
				.create( { plugins: [ FindAndReplaceEditing, Paragraph ] } );

			_setModelData( multiRootEditor.model, '<paragraph>Foo bar baz</paragraph>' );
			_setModelData( multiRootEditor.model, '<paragraph>Foo bar baz</paragraph>', { rootName: 'second' } );

			const { results } = multiRootEditor.execute( 'find', 'z' );

			multiRootEditor.execute( 'replaceAll', 'r', results );

			expect( multiRootEditor.getData() ).toBe( '<p>Foo bar bar</p>' );
			expect( multiRootEditor.getData( { rootName: 'second' } ) ).toBe( '<p>Foo bar bar</p>' );

			await multiRootEditor.destroy();
		} );

		it( 'should not replace find results that landed in the $graveyard root (e.g. removed by collaborators)', () => {
			_setModelData( model, '<paragraph>Aoo Boo Coo Doo</paragraph>' );

			const { results } = editor.execute( 'find', 'oo' );

			model.change( writer => {
				writer.remove(
					// <paragraph>Aoo [Boo Coo] Doo</paragraph>
					model.createRange(
						model.createPositionAt( model.document.getRoot().getChild( 0 ), 4 ),
						model.createPositionAt( model.document.getRoot().getChild( 0 ), 11 )
					)
				);
			} );

			// Wrap this call in the transparent batch to make it easier to undo the above deletion only.
			// In real life scenario the above deletion would be a transparent batch from the remote user,
			// and undo would also be triggered by the remote user.
			let replacedCount;

			model.enqueueChange( { isUndoable: false }, () => {
				replacedCount = editor.execute( 'replaceAll', 'aa', results );
			} );

			expect( replacedCount ).toBe( 2 );
			expect( _getModelData( editor.model, { withoutSelection: true } ) ).toBe( '<paragraph>Aaa  Daa</paragraph>' );

			editor.execute( 'undo' );

			expect( _getModelData( editor.model, { withoutSelection: true } ) ).toBe( '<paragraph>Aaa Boo Coo Daa</paragraph>' );
		} );

		it( 'should restore every text occurrences replaced by `replace all` in the document at one undo step', () => {
			_setModelData( model,
				'<paragraph>Foo bar baz</paragraph><paragraph>Foo bar baz</paragraph><paragraph>Foo bar baz</paragraph>'
			);

			editor.execute( 'replaceAll', 'new', 'bar' );

			expect( editor.getData() ).toBe( '<p>Foo new baz</p><p>Foo new baz</p><p>Foo new baz</p>' );

			editor.execute( 'undo' );

			expect( editor.getData() ).toBe( '<p>Foo bar baz</p><p>Foo bar baz</p><p>Foo bar baz</p>' );
		} );

		it( 'should restore every text occurrences replaced by `replace all` in multiple roots at one undo step', async () => {
			class MultiRootEditor extends ModelTestEditor {
				constructor( config ) {
					super( config );

					this.model.document.createRoot( '$root', 'second' );
				}
			}

			const multiRootEditor = await MultiRootEditor
				.create( { plugins: [ FindAndReplaceEditing, Paragraph, UndoEditing ] } );

			_setModelData( multiRootEditor.model, '<paragraph>Foo bar baz</paragraph>', { rootName: 'main' } );
			_setModelData( multiRootEditor.model, '<paragraph>Ra baz baz</paragraph>', { rootName: 'second' } );

			const { results } = multiRootEditor.execute( 'find', 'z' );

			multiRootEditor.execute( 'replaceAll', 'r', results );

			expect( multiRootEditor.getData( { rootName: 'main' } ) ).toBe( '<p>Foo bar bar</p>' );
			expect( multiRootEditor.getData( { rootName: 'second' } ) ).toBe( '<p>Ra bar bar</p>' );

			multiRootEditor.execute( 'undo' );

			expect( multiRootEditor.getData( { rootName: 'main' } ) ).toBe( '<p>Foo bar baz</p>' );
			expect( multiRootEditor.getData( { rootName: 'second' } ) ).toBe( '<p>Ra baz baz</p>' );

			await multiRootEditor.destroy();
		} );

		describe( 'in inline root editor', () => {
			let inlineRootEditor, inlineRootModel;

			beforeEach( async () => {
				inlineRootEditor = await ModelTestEditor.create( {
					plugins: [ FindAndReplaceEditing ],
					root: { modelElement: '$inlineRoot' }
				} );

				inlineRootModel = inlineRootEditor.model;
			} );

			afterEach( async () => {
				await inlineRootEditor.destroy();
			} );

			it( 'should replace all text occurrences', () => {
				_setModelData( inlineRootModel, 'foo bar foo bar foo' );

				inlineRootEditor.execute( 'replaceAll', 'new', 'foo' );

				expect( _getModelData( inlineRootModel, { withoutSelection: true } ) ).toBe( 'new bar new bar new' );
			} );

			it( 'should not change model if nothing was matched', () => {
				_setModelData( inlineRootModel, 'foo bar baz' );

				inlineRootEditor.execute( 'replaceAll', 'new', 'missing' );

				expect( _getModelData( inlineRootModel, { withoutSelection: true } ) ).toBe( 'foo bar baz' );
			} );

			it( 'should work with an empty inline root', () => {
				_setModelData( inlineRootModel, '' );

				inlineRootEditor.execute( 'replaceAll', 'new', 'foo' );

				expect( _getModelData( inlineRootModel, { withoutSelection: true } ) ).toBe( '' );
			} );

			it( 'should replace all occurrences when passed a results collection', () => {
				_setModelData( inlineRootModel, 'foo bar foo baz foo' );

				const { results } = inlineRootEditor.execute( 'find', 'foo' );

				inlineRootEditor.execute( 'replaceAll', 'new', results );

				expect( _getModelData( inlineRootModel, { withoutSelection: true } ) ).toBe( 'new bar new baz new' );
			} );

			it( 'should empty the results collection after replacing all', () => {
				_setModelData( inlineRootModel, 'foo foo foo' );

				const findAndReplaceEditing = inlineRootEditor.plugins.get( 'FindAndReplaceEditing' );
				const results = findAndReplaceEditing.find( 'foo' );

				inlineRootEditor.execute( 'replaceAll', 'bar', results );

				expect( results.length ).toBe( 0 );
			} );

			it( 'should not leave orphan find result markers after replaceAll', () => {
				_setModelData( inlineRootModel, 'foo foo foo' );

				const findAndReplaceEditing = inlineRootEditor.plugins.get( 'FindAndReplaceEditing' );
				findAndReplaceEditing.find( 'foo' );

				inlineRootEditor.execute( 'replaceAll', 'bar', 'foo' );

				const findResultMarkers = [ ...inlineRootModel.markers ]
					.filter( m => m.name.startsWith( 'findResult:' ) );

				expect( findResultMarkers.length ).toBe( 0 );
			} );

			it( 'should not accumulate orphan markers across consecutive replaceAll calls', () => {
				_setModelData( inlineRootModel, 'foo bar foo bar' );

				const findAndReplaceEditing = inlineRootEditor.plugins.get( 'FindAndReplaceEditing' );

				findAndReplaceEditing.find( 'foo' );
				inlineRootEditor.execute( 'replaceAll', 'baz', 'foo' );

				findAndReplaceEditing.find( 'bar' );
				inlineRootEditor.execute( 'replaceAll', 'qux', 'bar' );

				const findResultMarkers = [ ...inlineRootModel.markers ]
					.filter( m => m.name.startsWith( 'findResult:' ) );

				expect( findResultMarkers.length ).toBe( 0 );
				expect( _getModelData( inlineRootModel, { withoutSelection: true } ) ).toBe( 'baz qux baz qux' );
			} );
		} );
	} );
} );
