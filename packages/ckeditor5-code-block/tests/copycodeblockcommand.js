/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CodeBlockEditing } from '../src/codeblockediting.js';
import { CopyCodeBlockCommand } from '../src/copycodeblockcommand.js';

import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { ModelTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/modeltesteditor.js';
import { _setModelData } from '@ckeditor/ckeditor5-engine';

describe( 'CopyCodeBlockCommand', () => {
	let editor, model, root, command, copyCodeBlockSpy;

	beforeEach( async () => {
		editor = await ModelTestEditor.create( {
			plugins: [ CodeBlockEditing, Paragraph ]
		} );

		model = editor.model;
		root = model.document.getRoot();
		command = editor.commands.get( 'copyCodeBlock' );
		copyCodeBlockSpy = vi.spyOn( editor.plugins.get( CodeBlockEditing ), 'copyCodeBlock' ).mockReturnValue( Promise.resolve() );
	} );

	afterEach( () => {
		return editor.destroy();
	} );

	it( 'should be an instance of CopyCodeBlockCommand', () => {
		expect( command ).toBeInstanceOf( CopyCodeBlockCommand );
	} );

	it( 'should not affect data', () => {
		expect( command.affectsData ).toBe( false );
	} );

	it( 'should have no value', () => {
		_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

		expect( command.value ).toBeUndefined();
	} );

	describe( '#isEnabled', () => {
		it( 'should be true when the selection is in a code block', () => {
			_setModelData( model, '<paragraph>foo</paragraph><codeBlock language="plaintext">b[]ar</codeBlock>' );

			expect( command.isEnabled ).toBe( true );
		} );

		it( 'should be true when the selection starts in a code block', () => {
			_setModelData( model, '<codeBlock language="plaintext">f[oo</codeBlock><paragraph>ba]r</paragraph>' );

			expect( command.isEnabled ).toBe( true );
		} );

		it( 'should be false when the selection is not in a code block', () => {
			_setModelData( model, '<paragraph>f[]oo</paragraph><codeBlock language="plaintext">bar</codeBlock>' );

			expect( command.isEnabled ).toBe( false );
		} );

		it( 'should be false when the selection starts outside of a code block', () => {
			_setModelData( model, '<paragraph>f[oo</paragraph><codeBlock language="plaintext">ba]r</codeBlock>' );

			expect( command.isEnabled ).toBe( false );
		} );

		it( 'should be true in the read-only mode', () => {
			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			editor.enableReadOnlyMode( 'test' );

			expect( command.isEnabled ).toBe( true );
		} );
	} );

	describe( 'execute()', () => {
		it( 'should copy the code block with the selection using CodeBlockEditing#copyCodeBlock()', () => {
			_setModelData( model,
				'<codeBlock language="plaintext">foo</codeBlock>' +
				'<codeBlock language="plaintext">b[a]r</codeBlock>'
			);

			command.execute();

			expect( copyCodeBlockSpy ).toHaveBeenCalledExactlyOnceWith( root.getChild( 1 ) );
		} );

		it( 'should return the result of CodeBlockEditing#copyCodeBlock()', () => {
			const promise = Promise.resolve();

			copyCodeBlockSpy.mockReturnValue( promise );
			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			expect( editor.execute( 'copyCodeBlock' ) ).toBe( promise );
		} );

		it( 'should copy in the read-only mode', () => {
			_setModelData( model, '<codeBlock language="plaintext">f[]oo</codeBlock>' );

			editor.enableReadOnlyMode( 'test' );
			editor.execute( 'copyCodeBlock' );

			expect( copyCodeBlockSpy ).toHaveBeenCalledOnce();
		} );

		it( 'should not copy when the command is disabled', () => {
			_setModelData( model, '<paragraph>f[]oo</paragraph><codeBlock language="plaintext">bar</codeBlock>' );

			expect( editor.execute( 'copyCodeBlock' ) ).toBeUndefined();
			expect( copyCodeBlockSpy ).not.toHaveBeenCalled();
		} );
	} );
} );
