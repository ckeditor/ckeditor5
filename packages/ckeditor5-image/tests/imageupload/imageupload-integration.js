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

		model.schema.register( 'heading1', { inheritAllFrom: '$block' } );
		model.schema.register( 'codeBlock', { inheritAllFrom: '$block' } );
		editor.conversion.elementToElement( { model: 'heading1', view: 'h2' } );
		editor.conversion.elementToElement( { model: 'codeBlock', view: 'pre' } );
	} );

	afterEach( () => editor.destroy() );

	it( 'replaces an empty paragraph when an image file is dropped in explicit block mode', () => {
		const fileMock = createNativeFileMock();
		const dataTransfer = new ViewDataTransfer( { files: [ fileMock ], types: [ 'Files' ], getData: () => '' } );

		const getExternalDropPositioningMode = vi.fn().mockReturnValue( 'block' );
		editor.config.set( 'clipboard.dragDrop.getExternalDropPositioningMode', getExternalDropPositioningMode );
		_setModelData( model, '<paragraph>[]</paragraph><paragraph>after</paragraph>' );

		const paragraph = doc.getRoot().getChild( 0 );
		const targetRange = model.createRange( model.createPositionAt( paragraph, 0 ) );
		const targetViewRange = editor.editing.mapper.toViewRange( targetRange );
		const targetViewElement = editor.editing.mapper.toViewElement( paragraph );
		const domEvent = { clientX: 0, clientY: 0 };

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

		expect( getExternalDropPositioningMode ).toHaveBeenCalledWith( dataTransfer );

		const id = fileRepository.getLoader( fileMock ).id;

		expect( _getModelData( model ) ).toBe(
			`[<imageBlock uploadId="${ id }" uploadStatus="reading"></imageBlock>]<paragraph>after</paragraph>`
		);
	} );

	it( 'replaces an empty heading when an image file is dropped in explicit block mode', () => {
		const fileMock = createNativeFileMock();
		const dataTransfer = new ViewDataTransfer( { files: [ fileMock ], types: [ 'Files' ], getData: () => '' } );
		const getExternalDropPositioningMode = vi.fn().mockReturnValue( 'block' );
		editor.config.set( 'clipboard.dragDrop.getExternalDropPositioningMode', getExternalDropPositioningMode );
		_setModelData( model, '<heading1>[]</heading1><paragraph>after</paragraph>' );

		fireExternalFileDrop( dataTransfer, doc.getRoot().getChild( 0 ) );

		const id = fileRepository.getLoader( fileMock ).id;
		expect( _getModelData( model ) ).toBe(
			`[<imageBlock uploadId="${ id }" uploadStatus="reading"></imageBlock>]<paragraph>after</paragraph>`
		);
	} );

	it( 'keeps an empty code block when an image file is dropped in explicit block mode', () => {
		const fileMock = createNativeFileMock();
		const dataTransfer = new ViewDataTransfer( { files: [ fileMock ], types: [ 'Files' ], getData: () => '' } );
		editor.config.set( 'clipboard.dragDrop.getExternalDropPositioningMode', () => 'block' );
		_setModelData( model, '<codeBlock>[]</codeBlock><paragraph>after</paragraph>' );

		fireExternalFileDrop( dataTransfer, doc.getRoot().getChild( 0 ) );

		const id = fileRepository.getLoader( fileMock ).id;
		expect( _getModelData( model ) ).toBe(
			`[<imageBlock uploadId="${ id }" uploadStatus="reading"></imageBlock>]<codeBlock></codeBlock><paragraph>after</paragraph>`
		);
	} );

	function fireExternalFileDrop( dataTransfer, modelElement ) {
		const targetRange = model.createRange( model.createPositionAt( modelElement, 0 ) );
		const targetViewRange = editor.editing.mapper.toViewRange( targetRange );
		const targetViewElement = editor.editing.mapper.toViewElement( modelElement );
		const domEvent = { clientX: 0, clientY: 0 };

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
