/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ModelTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/modeltesteditor.js';
import { VirtualTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/virtualtesteditor.js';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { ListEditing } from '@ckeditor/ckeditor5-list';
import { _setModelData, _getModelData } from '@ckeditor/ckeditor5-engine';

import { IndentBlockCommand } from '../src/indentblockcommand.js';
import { IndentBlock } from '../src/indentblock.js';
import { IndentEditing } from '../src/indentediting.js';
import { IndentUsingClasses } from '../src/indentcommandbehavior/indentusingclasses.js';
import { IndentUsingOffset } from '../src/indentcommandbehavior/indentusingoffset.js';

describe( 'IndentBlockCommand', () => {
	let editor, command, model;

	beforeEach( () => {
		return ModelTestEditor
			.create()
			.then( newEditor => {
				editor = newEditor;
				model = editor.model;

				model.schema.register( 'parentBlock', {
					allowWhere: '$block',
					isLimit: true,
					isObject: true,
					isBlock: true
				} );

				model.schema.register( 'paragraph', {
					inheritAllFrom: '$block',
					allowAttributes: [ 'blockIndent' ],
					allowIn: 'parentBlock'
				} );

				model.schema.register( 'block', {
					inheritAllFrom: '$block'
				} );
			} );
	} );

	afterEach( () => {
		command.destroy();

		return editor.destroy();
	} );

	describe( 'common behavior', () => {
		let indentBehavior;

		beforeEach( () => {
			indentBehavior = {
				checkEnabled: vi.fn().mockReturnValue( true ),
				getNextIndent: vi.fn()
			};

			command = new IndentBlockCommand( editor, indentBehavior );
		} );

		describe( 'refresh()', () => {
			it( 'should be disabled if a top-most block disallows indentBlock attribute', () => {
				_setModelData( model, '[<parentBlock><paragraph>foo</paragraph></parentBlock>]' );
				command.refresh();
				expect( command.isEnabled ).toBe( false );
			} );
		} );

		describe( 'execute()', () => {
			it( 'should be executed for all selected blocks', () => {
				_setModelData( model,
					'<paragraph>f[oo</paragraph>' +
					'<paragraph>foo</paragraph>' +
					'<paragraph>f]oo</paragraph>'
				);
				command.execute();
				expect( indentBehavior.getNextIndent ).toHaveBeenCalledTimes( 3 );
			} );

			it( 'should be executed only for blocks that can have indentBlock attribute', () => {
				_setModelData( model,
					'<paragraph>f[oo</paragraph>' +
					'<block>foo</block>' +
					'<paragraph>f]oo</paragraph>'
				);
				command.execute();
				expect( indentBehavior.getNextIndent ).toHaveBeenCalledTimes( 2 );
			} );

			it( 'should be executed only for top-most blocks that can have indentBlock attribute', () => {
				_setModelData( model,
					'<paragraph>f[oo</paragraph>' +
					'<parentBlock><paragraph>foo</paragraph><paragraph>foo</paragraph></parentBlock>' +
					'<paragraph>f]oo</paragraph>'
				);
				command.execute();
				expect( indentBehavior.getNextIndent ).toHaveBeenCalledTimes( 2 );
			} );

			it( 'should not modify blocks for which checkEnabled() returns false', () => {
				indentBehavior.checkEnabled.mockImplementation( value => value !== 'max' );
				indentBehavior.getNextIndent.mockReturnValue( undefined );

				_setModelData( model,
					'<paragraph blockIndent="max">f[oo</paragraph>' +
					'<paragraph blockIndent="1">b]ar</paragraph>'
				);
				command.execute();

				expect( indentBehavior.getNextIndent ).toHaveBeenCalledTimes( 1 );
				expect( _getModelData( model ) ).toEqual(
					'<paragraph blockIndent="max">f[oo</paragraph>' +
					'<paragraph>b]ar</paragraph>'
				);
			} );
		} );
	} );

	describe( 'indent', () => {
		describe( 'using classes', () => {
			beforeEach( () => {
				command = new IndentBlockCommand( editor, new IndentUsingClasses( {
					classes: [
						'indent-1',
						'indent-2',
						'indent-3',
						'indent-4'
					],
					direction: 'forward'
				} ) );
			} );

			describe( 'isEnabled', () => {
				it( 'should be false in block that does not support indent', () => {
					_setModelData( model, '<block>f[]oo</block>' );
					expect( command.isEnabled ).toBe( false );
				} );

				it( 'should be true in non-indented block', () => {
					_setModelData( model, '<paragraph>f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be true in indented block and there are still indentation classes', () => {
					_setModelData( model, '<paragraph blockIndent="indent-2">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be false in indented block in last indentation class', () => {
					_setModelData( model, '<paragraph blockIndent="indent-4">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( false );
				} );

				it( 'should be true in mixed selection when at least one block can be indented (first block disallowed)', () => {
					_setModelData( model, '<block>f[oo</block><paragraph>b]ar</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be true in mixed selection when first block is at max indent and second is not', () => {
					_setModelData( model, '<paragraph blockIndent="indent-4">f[oo</paragraph><paragraph>b]ar</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be false in mixed selection when all blocks are at max indent or disallowed', () => {
					_setModelData( model, '<block>f[oo</block><paragraph blockIndent="indent-4">b]ar</paragraph>' );
					expect( command.isEnabled ).toBe( false );
				} );

				describe( 'integration with List', () => {
					let editor, model, command;

					beforeEach( () => {
						return VirtualTestEditor
							.create( {
								plugins: [ Paragraph, ListEditing, IndentEditing, IndentBlock ]
							} )
							.then( newEditor => {
								editor = newEditor;
								model = editor.model;
								command = new IndentBlockCommand( editor, new IndentUsingClasses( {
									classes: [
										'indent-1',
										'indent-2'
									],
									direction: 'forward'
								} ) );
							} );
					} );

					afterEach( () => {
						return editor.destroy();
					} );

					// Should be disabled for block items in Document Lists. See https://github.com/ckeditor/ckeditor5/issues/14155.
					it( 'should be false for a block element inside a list item', () => {
						_setModelData( model, '<paragraph listItemId="foo">[]bar</paragraph>' );
						expect( command.isEnabled ).toBe( false );
					} );
				} );
			} );

			describe( 'execute()', () => {
				it( 'should set first indent class for non-indented block', () => {
					_setModelData( model, '<paragraph>f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="indent-1">f[]oo</paragraph>' );
				} );

				it( 'should set next indent class for indented block', () => {
					_setModelData( model, '<paragraph blockIndent="indent-2">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="indent-3">f[]oo</paragraph>' );
				} );

				it( 'should indent only eligible blocks in a mixed selection with a maximally indented paragraph', () => {
					_setModelData( model,
						'<paragraph blockIndent="indent-4">f[oo</paragraph>' +
						'<paragraph>b]ar</paragraph>'
					);
					command.execute();
					expect( _getModelData( model ) ).toEqual(
						'<paragraph blockIndent="indent-4">f[oo</paragraph>' +
						'<paragraph blockIndent="indent-1">b]ar</paragraph>'
					);
				} );

				it( 'should indent only eligible blocks in a mixed selection with a non-indentable block', () => {
					_setModelData( model,
						'<block>f[oo</block>' +
						'<paragraph>b]ar</paragraph>'
					);
					command.execute();
					expect( _getModelData( model ) ).toEqual(
						'<block>f[oo</block>' +
						'<paragraph blockIndent="indent-1">b]ar</paragraph>'
					);
				} );

				it( 'should be executed only for top-most blocks that can have indentBlock attribute', () => {
					_setModelData( model,
						'<paragraph>f[oo</paragraph>' +
						'<parentBlock><paragraph>foo</paragraph><paragraph>foo</paragraph></parentBlock>' +
						'<paragraph>f]oo</paragraph>'
					);
					command.execute();
					expect( _getModelData( model ) ).toEqual(
						'<paragraph blockIndent="indent-1">f[oo</paragraph>' +
						'<parentBlock><paragraph>foo</paragraph><paragraph>foo</paragraph></parentBlock>' +
						'<paragraph blockIndent="indent-1">f]oo</paragraph>'
					);
				} );

				describe( 'integration with List', () => {
					let editor, model, command;

					beforeEach( () => {
						return VirtualTestEditor
							.create( {
								plugins: [ Paragraph, ListEditing, IndentEditing, IndentBlock ]
							} )
							.then( newEditor => {
								editor = newEditor;
								model = editor.model;
								command = new IndentBlockCommand( editor, new IndentUsingClasses( {
									classes: [
										'indent-1',
										'indent-2'
									],
									direction: 'forward'
								} ) );
							} );
					} );

					afterEach( () => {
						return editor.destroy();
					} );

					it( 'should be executed only for blocks that are not in Document Lists', () => {
						_setModelData( model,
							'<paragraph>f[oo</paragraph>' +
							'<paragraph listItemId="bar">foo</paragraph>' +
							'<paragraph>f]oo</paragraph>'
						);
						command.execute();
						expect( _getModelData( model ) ).toEqual(
							'<paragraph blockIndent="indent-1">f[oo</paragraph>' +
							'<paragraph listItemId="bar">foo</paragraph>' +
							'<paragraph blockIndent="indent-1">f]oo</paragraph>'
						);
					} );
				} );
			} );
		} );

		describe( 'using offset', () => {
			beforeEach( () => {
				command = new IndentBlockCommand( editor, new IndentUsingOffset( {
					offset: 50,
					unit: 'px',
					direction: 'forward'
				} ) );
			} );

			describe( 'isEnabled', () => {
				it( 'should be false in block that does not support indent', () => {
					_setModelData( model, '<block>f[]oo</block>' );
					expect( command.isEnabled ).toBe( false );
				} );

				it( 'should be true in non-indented block', () => {
					_setModelData( model, '<paragraph>f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be true in indented block', () => {
					_setModelData( model, '<paragraph blockIndent="50px">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be true in indented block with different unit', () => {
					_setModelData( model, '<paragraph blockIndent="2em">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				describe( 'integration with List', () => {
					let editor, model, command;

					beforeEach( () => {
						return VirtualTestEditor
							.create( {
								plugins: [ Paragraph, ListEditing, IndentEditing, IndentBlock ]
							} )
							.then( newEditor => {
								editor = newEditor;
								model = editor.model;
								command = new IndentBlockCommand( editor, new IndentUsingOffset( {
									offset: 50,
									unit: 'px',
									direction: 'forward'
								} ) );
							} );
					} );

					afterEach( () => {
						return editor.destroy();
					} );

					// Should be disabled for block items in Document Lists. See https://github.com/ckeditor/ckeditor5/issues/14155.
					it( 'should be false for a block element inside a list item', () => {
						_setModelData( model, '<paragraph listItemId="foo">[]bar</paragraph>' );
						expect( command.isEnabled ).toBe( false );
					} );
				} );
			} );

			describe( 'execute()', () => {
				it( 'should set first offset for non-indented block', () => {
					_setModelData( model, '<paragraph>f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="50px">f[]oo</paragraph>' );
				} );

				it( 'should calculate next offset for indented block', () => {
					_setModelData( model, '<paragraph blockIndent="100px">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="150px">f[]oo</paragraph>' );
				} );

				it( 'should calculate next offset for indented block even if current indent is not tied to offset', () => {
					_setModelData( model, '<paragraph blockIndent="27px">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="77px">f[]oo</paragraph>' );
				} );

				it( 'should set first offset if current indent has different unit', () => {
					_setModelData( model, '<paragraph blockIndent="3mm">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="50px">f[]oo</paragraph>' );
				} );

				describe( 'integration with List', () => {
					let editor, model, command;

					beforeEach( () => {
						return VirtualTestEditor
							.create( {
								plugins: [ Paragraph, ListEditing, IndentEditing, IndentBlock ]
							} )
							.then( newEditor => {
								editor = newEditor;
								model = editor.model;
								command = new IndentBlockCommand( editor, new IndentUsingOffset( {
									offset: 50,
									unit: 'px',
									direction: 'forward'
								} ) );
							} );
					} );

					afterEach( () => {
						return editor.destroy();
					} );

					// Should be disabled for block items in Document Lists. See https://github.com/ckeditor/ckeditor5/issues/14155.
					it( 'should be executed only for blocks that are not in Document Lists', () => {
						_setModelData( model,
							'<paragraph>f[oo</paragraph>' +
							'<paragraph listItemId="bar">foo</paragraph>' +
							'<paragraph>f]oo</paragraph>'
						);
						command.execute();
						expect( _getModelData( model ) ).toEqual(
							'<paragraph blockIndent="50px">f[oo</paragraph>' +
							'<paragraph listItemId="bar">foo</paragraph>' +
							'<paragraph blockIndent="50px">f]oo</paragraph>'
						);
					} );
				} );
			} );
		} );
	} );

	describe( 'outdent', () => {
		describe( 'using classes', () => {
			beforeEach( () => {
				command = new IndentBlockCommand( editor, new IndentUsingClasses( {
					classes: [
						'indent-1',
						'indent-2',
						'indent-3',
						'indent-4'
					],
					direction: 'backward'
				} ) );
			} );

			describe( 'isEnabled', () => {
				it( 'should be false in block that does not support indent', () => {
					_setModelData( model, '<block>f[]oo</block>' );
					expect( command.isEnabled ).toBe( false );
				} );

				it( 'should be false in non-indented block', () => {
					_setModelData( model, '<paragraph>f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( false );
				} );

				it( 'should be true in indented block on first indentation class', () => {
					_setModelData( model, '<paragraph blockIndent="indent-1">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be true in indented block and there are still indentation classes', () => {
					_setModelData( model, '<paragraph blockIndent="indent-2">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be true in indented block in last indentation class', () => {
					_setModelData( model, '<paragraph blockIndent="indent-4">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be true in mixed selection when first block is not indented and second is indented', () => {
					_setModelData( model, '<paragraph>f[oo</paragraph><paragraph blockIndent="indent-1">b]ar</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be false in mixed selection when no block is indented', () => {
					_setModelData( model, '<block>f[oo</block><paragraph>b]ar</paragraph>' );
					expect( command.isEnabled ).toBe( false );
				} );

				describe( 'integration with List', () => {
					let editor, model, command;

					beforeEach( () => {
						return VirtualTestEditor
							.create( {
								plugins: [ Paragraph, ListEditing, IndentEditing, IndentBlock ]
							} )
							.then( newEditor => {
								editor = newEditor;
								model = editor.model;
								command = new IndentBlockCommand( editor, new IndentUsingClasses( {
									classes: [
										'indent-1',
										'indent-2',
										'indent-3',
										'indent-4'
									],
									direction: 'backward'
								} ) );
							} );
					} );

					afterEach( () => {
						return editor.destroy();
					} );

					it( 'should be true in indented block and there are still indentation classes', () => {
						_setModelData( model, '<paragraph blockIndent="indent-2" listItemId="foo">[]bar</paragraph>' );
						expect( command.isEnabled ).toBe( true );
					} );

					it( 'should be true in indented block in last indentation class', () => {
						_setModelData( model, '<paragraph blockIndent="indent-4" listItemId="foo">[]bar</paragraph>' );
						expect( command.isEnabled ).toBe( true );
					} );
				} );
			} );

			describe( 'execute()', () => {
				it( 'should set previous indent class for indented block', () => {
					_setModelData( model, '<paragraph blockIndent="indent-2">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="indent-1">f[]oo</paragraph>' );
				} );

				it( 'should outdent only indented blocks in a mixed selection with an unindented paragraph', () => {
					_setModelData( model,
						'<paragraph>f[oo</paragraph>' +
						'<paragraph blockIndent="indent-2">b]ar</paragraph>'
					);
					command.execute();
					expect( _getModelData( model ) ).toEqual(
						'<paragraph>f[oo</paragraph>' +
						'<paragraph blockIndent="indent-1">b]ar</paragraph>'
					);
				} );

				describe( 'integration with List', () => {
					let editor, model, command;

					beforeEach( () => {
						return VirtualTestEditor
							.create( {
								plugins: [ Paragraph, ListEditing, IndentEditing, IndentBlock ]
							} )
							.then( newEditor => {
								editor = newEditor;
								model = editor.model;
								command = new IndentBlockCommand( editor, new IndentUsingClasses( {
									classes: [
										'indent-1',
										'indent-2',
										'indent-3',
										'indent-4'
									],
									direction: 'backward'
								} ) );
							} );
					} );

					afterEach( () => {
						return editor.destroy();
					} );

					it( 'should set previous indent class for indented block', () => {
						_setModelData( model, '<paragraph blockIndent="indent-4" listItemId="foo">[]bar</paragraph>' );
						command.execute();
						expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="indent-3" listItemId="foo">[]bar</paragraph>' );
					} );
				} );
			} );
		} );

		describe( 'using offset', () => {
			beforeEach( () => {
				command = new IndentBlockCommand( editor, new IndentUsingOffset( {
					offset: 50,
					unit: 'px',
					direction: 'backward'
				} ) );
			} );

			describe( 'isEnabled', () => {
				it( 'should be false in block that does not support indent', () => {
					_setModelData( model, '<block>f[]oo</block>' );
					expect( command.isEnabled ).toBe( false );
				} );

				it( 'should be false in non-indented block', () => {
					_setModelData( model, '<paragraph>f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( false );
				} );

				it( 'should be true in indented block', () => {
					_setModelData( model, '<paragraph blockIndent="50px">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				it( 'should be true in indented block with different unit', () => {
					_setModelData( model, '<paragraph blockIndent="2em">f[]oo</paragraph>' );
					expect( command.isEnabled ).toBe( true );
				} );

				describe( 'integration with List', () => {
					let editor, model, command;

					beforeEach( () => {
						return VirtualTestEditor
							.create( {
								plugins: [ Paragraph, ListEditing, IndentEditing, IndentBlock ]
							} )
							.then( newEditor => {
								editor = newEditor;
								model = editor.model;
								command = new IndentBlockCommand( editor, new IndentUsingOffset( {
									offset: 50,
									unit: 'px',
									direction: 'backward'
								} ) );
							} );
					} );

					afterEach( () => {
						return editor.destroy();
					} );

					it( 'should be true in indented block', () => {
						_setModelData( model, '<paragraph blockIndent="50px" listItemId="foo">[]bar</paragraph>' );
						expect( command.isEnabled ).toBe( true );
					} );

					it( 'should be true in indented block with different unit', () => {
						_setModelData( model, '<paragraph blockIndent="2em" listItemId="foo">[]bar</paragraph>' );
						expect( command.isEnabled ).toBe( true );
					} );
				} );
			} );

			describe( 'execute()', () => {
				it( 'should set remove offset if indent is on first offset', () => {
					_setModelData( model, '<paragraph blockIndent="50px">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph>f[]oo</paragraph>' );
				} );

				it( 'should calculate next offset for indented block', () => {
					_setModelData( model, '<paragraph blockIndent="100px">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="50px">f[]oo</paragraph>' );
				} );

				it( 'should calculate next offset for indented block even if current indent is not tied to offset', () => {
					_setModelData( model, '<paragraph blockIndent="92px">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="42px">f[]oo</paragraph>' );
				} );

				it( 'should remove offset if current indent has different unit', () => {
					_setModelData( model, '<paragraph blockIndent="3mm">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph>f[]oo</paragraph>' );
				} );

				it( 'should remove negative offset', () => {
					_setModelData( model, '<paragraph blockIndent="-50px">f[]oo</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph>f[]oo</paragraph>' );
				} );

				it( 'should outdent only indented blocks in a mixed selection with an unindented paragraph', () => {
					_setModelData( model,
						'<paragraph>f[oo</paragraph>' +
						'<paragraph blockIndent="50px">b]ar</paragraph>'
					);
					command.execute();
					expect( _getModelData( model ) ).toEqual(
						'<paragraph>f[oo</paragraph>' +
						'<paragraph>b]ar</paragraph>'
					);
				} );

				it( 'should remove negative offset only from eligible blocks in a mixed selection', () => {
					_setModelData( model,
						'<paragraph blockIndent="-50px">f[oo</paragraph>' +
						'<paragraph>bar</paragraph>' +
						'<paragraph blockIndent="50px">b]az</paragraph>'
					);
					command.execute();
					expect( _getModelData( model ) ).toEqual(
						'<paragraph>f[oo</paragraph>' +
						'<paragraph>bar</paragraph>' +
						'<paragraph>b]az</paragraph>'
					);
				} );
			} );

			describe( 'integration with List', () => {
				let editor, model, command;

				beforeEach( () => {
					return VirtualTestEditor
						.create( {
							plugins: [ Paragraph, ListEditing, IndentEditing, IndentBlock ]
						} )
						.then( newEditor => {
							editor = newEditor;
							model = editor.model;
							command = new IndentBlockCommand( editor, new IndentUsingOffset( {
								offset: 50,
								unit: 'px',
								direction: 'backward'
							} ) );
						} );
				} );

				afterEach( () => {
					return editor.destroy();
				} );

				it( 'should calculate next offset for indented block', () => {
					_setModelData( model, '<paragraph blockIndent="100px" listItemId="foo">[]bar</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="50px" listItemId="foo">[]bar</paragraph>' );
				} );

				it( 'should calculate next offset for indented block even if current indent is not tied to offset', () => {
					_setModelData( model, '<paragraph blockIndent="92px" listItemId="foo">[]bar</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph blockIndent="42px" listItemId="foo">[]bar</paragraph>' );
				} );

				it( 'should remove offset if current indent has different unit', () => {
					_setModelData( model, '<paragraph blockIndent="3mm" listItemId="foo">[]bar</paragraph>' );
					command.execute();
					expect( _getModelData( model ) ).toEqual( '<paragraph listItemId="foo">[]bar</paragraph>' );
				} );
			} );
		} );
	} );
} );
