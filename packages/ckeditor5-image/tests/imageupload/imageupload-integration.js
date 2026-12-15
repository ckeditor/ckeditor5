/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { Plugin } from '@ckeditor/ckeditor5-core';
import { ClassicEditor } from '@ckeditor/ckeditor5-editor-classic';
import { ClipboardPipeline, DragDrop } from '@ckeditor/ckeditor5-clipboard';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { UndoEditing } from '@ckeditor/ckeditor5-undo';
import { ViewDataTransfer, _getModelData, _setModelData } from '@ckeditor/ckeditor5-engine';
import { FileRepository } from '@ckeditor/ckeditor5-upload';
import { UploadAdapterMock, createNativeFileMock } from '@ckeditor/ckeditor5-upload/tests/_utils/mocks.js';

import { ImageBlockEditing } from '../../src/image/imageblockediting.js';
import { ImageInlineEditing } from '../../src/image/imageinlineediting.js';
import { ImageUploadEditing } from '../../src/imageupload/imageuploadediting.js';

describe( 'Image upload drag and drop', () => {
	let editor, model, doc, viewDocument, fileRepository, loader;

	class UploadAdapterPluginMock extends Plugin {
		init() {
			fileRepository = this.editor.plugins.get( FileRepository );
			fileRepository.createUploadAdapter = newLoader => {
				loader = newLoader;

				return new UploadAdapterMock( loader );
			};
		}
	}

	beforeEach( async () => {
		const editorElement = document.createElement( 'div' );
		document.body.appendChild( editorElement );

		editor = await ClassicEditor.create( editorElement, {
			plugins: [
				ImageBlockEditing, ImageInlineEditing, ImageUploadEditing,
				Paragraph, UndoEditing, UploadAdapterPluginMock, ClipboardPipeline, DragDrop
			],
			image: { insert: { type: 'auto' } }
		} );

		editorElement.remove();
		model = editor.model;
		doc = model.document;
		viewDocument = editor.editing.view.document;
	} );

	afterEach( () => editor.destroy() );

	it( 'inserts an image file dropped on a non-empty paragraph inline when the callback is not set', () => {
		const fileMock = createNativeFileMock();
		const dataTransfer = createFileDataTransfer( fileMock );

		_setModelData( model, '<paragraph>[]foo bar</paragraph><paragraph>after</paragraph>' );

		fireExternalFileDrop( dataTransfer, model.createPositionAt( doc.getRoot().getChild( 0 ), 3 ) );

		const id = fileRepository.getLoader( fileMock ).id;

		expect( _getModelData( model ) ).toBe(
			`<paragraph>foo[<imageInline uploadId="${ id }" uploadStatus="reading"></imageInline>] bar</paragraph>` +
			'<paragraph>after</paragraph>'
		);
	} );

	it( 'inserts an image file dropped on a non-empty paragraph between blocks when the callback returns true', () => {
		const fileMock = createNativeFileMock();
		const dataTransfer = createFileDataTransfer( fileMock );
		const isExternalBlockDrag = vi.fn().mockReturnValue( true );

		editor.config.set( 'clipboard.dragDrop.isExternalBlockDrag', isExternalBlockDrag );
		_setModelData( model, '<paragraph>[]foo bar</paragraph><paragraph>after</paragraph>' );

		fireExternalFileDrop( dataTransfer, model.createPositionAt( doc.getRoot().getChild( 0 ), 3 ) );

		const id = fileRepository.getLoader( fileMock ).id;

		expect( isExternalBlockDrag ).toHaveBeenCalledWith( dataTransfer );
		expect( _getModelData( model ) ).toBe(
			'<paragraph>foo bar</paragraph>' +
			`[<imageBlock uploadId="${ id }" uploadStatus="reading"></imageBlock>]` +
			'<paragraph>after</paragraph>'
		);
	} );

	it( 'replaces an empty paragraph with an image file dropped on it when the callback returns true', () => {
		const fileMock = createNativeFileMock();
		const dataTransfer = createFileDataTransfer( fileMock );

		editor.config.set( 'clipboard.dragDrop.isExternalBlockDrag', () => true );
		_setModelData( model, '<paragraph>[]</paragraph><paragraph>after</paragraph>' );

		fireExternalFileDrop( dataTransfer, model.createPositionAt( doc.getRoot().getChild( 0 ), 0 ) );

		const id = fileRepository.getLoader( fileMock ).id;

		expect( _getModelData( model ) ).toBe(
			`[<imageBlock uploadId="${ id }" uploadStatus="reading"></imageBlock>]<paragraph>after</paragraph>`
		);
	} );

	function createFileDataTransfer( fileMock ) {
		return new ViewDataTransfer( { files: [ fileMock ], types: [ 'Files' ], getData: () => '' } );
	}

	// Fires the events over the lower half of the block that contains the position.
	function fireExternalFileDrop( dataTransfer, modelPosition ) {
		const targetViewRange = editor.editing.mapper.toViewRange( model.createRange( modelPosition ) );
		const targetViewElement = editor.editing.mapper.toViewElement( modelPosition.parent );
		const rect = editor.editing.view.domConverter.mapViewToDom( targetViewElement ).getBoundingClientRect();
		const domEvent = { clientX: rect.left + 1, clientY: rect.bottom - 1 };

		viewDocument.fire( 'dragover', {
			target: targetViewElement,
			dropRange: targetViewRange,
			dataTransfer,
			domEvent,
			preventDefault() {},
			stopPropagation() {}
		} );

		viewDocument.fire( 'drop', {
			target: targetViewElement,
			dropRange: targetViewRange,
			dataTransfer,
			domEvent,
			preventDefault() {},
			stopPropagation() {}
		} );
	}
} );
