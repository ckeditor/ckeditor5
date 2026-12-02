/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { Heading } from '@ckeditor/ckeditor5-heading';
import { GeneralHtmlSupport } from '@ckeditor/ckeditor5-html-support';
import { ClassicTestEditor } from '@ckeditor/ckeditor5-core/tests/_utils/classictesteditor.js';
import { ImageBlock, ImageCaption } from '@ckeditor/ckeditor5-image';
import { BlockQuote } from '@ckeditor/ckeditor5-block-quote';
import { List } from '@ckeditor/ckeditor5-list';
import { CodeBlock } from '@ckeditor/ckeditor5-code-block';
import { ListStyleSupport } from '../../src/integrations/list.js';

import { Style } from '../../src/style.js';

describe( 'ListStyleSupport', () => {
	let editor, editorElement, command, model, doc, root;

	beforeEach( async () => {
		await createEditor( [
			{
				name: 'OL style',
				element: 'ol',
				classes: [ 'ol-styled' ]
			},
			{
				name: 'UL style',
				element: 'ul',
				classes: [ 'ul-styled' ]
			},
			{
				name: 'LI style',
				element: 'li',
				classes: [ 'li-styled' ]
			},
			{
				name: 'P style',
				element: 'p',
				classes: [ 'p-styled' ]
			}
		] );
	} );

	afterEach( async () => {
		editorElement.remove();
		await editor.destroy();
	} );

	it( 'should have `isOfficialPlugin` static flag set to `true`', () => {
		expect( ListStyleSupport.isOfficialPlugin ).toBe( true );
	} );

	it( 'should have `isPremiumPlugin` static flag set to `false`', () => {
		expect( ListStyleSupport.isPremiumPlugin ).toBe( false );
	} );

	describe( 'enabled styles', () => {
		beforeEach( () => {
			editor.setData(
				'<p>foo</p>' +
				'<ol>' +
					'<li>' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul>' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li>' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol>' +
							'<li>' +
								'<p>10</p>' +
							'</li>' +
						'</ol>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>'
			);
		} );

		it( 'OL style should be enabled for OL blocks (selection in the first list block)', () => {
			model.change( writer => writer.setSelection( root.getChild( 1 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );

			changeListType( root.getChild( 1 ), 'customNumbered' );

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );
		} );

		it( 'OL style should be enabled for OL blocks (selection in the second block of the first list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 2 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );

			changeListType( root.getChild( 2 ), 'customNumbered' );

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );
		} );

		it( 'OL style should be enabled for OL blocks (selection in the second list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 3 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );

			changeListType( root.getChild( 3 ), 'customNumbered' );

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );
		} );

		it( 'OL style should be disabled for UL blocks (selection in the nested list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 4 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'UL style', 'P style' ] ) );

			changeListType( root.getChild( 4 ), 'customBulleted' );

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'UL style', 'P style' ] ) );
		} );

		it( 'OL style should be enabled for OL blocks (selection in the nested list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 10 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );

			changeListType( root.getChild( 10 ), 'customNumbered' );

			expect( command.enabledStyles ).toHaveLength( 3 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );
		} );

		it( 'OL style should be disabled for non list block', () => {
			model.change( writer => writer.setSelection( root.getChild( 0 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 1 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'P style' ] ) );
		} );

		it( 'OL style should be disabled if htmlOlAttributes is disabled', () => {
			model.schema.addAttributeCheck( ( context, attributeName ) => {
				if ( attributeName == 'htmlOlAttributes' ) {
					return false;
				}
			} );

			model.change( writer => writer.setSelection( root.getChild( 1 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 2 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'P style' ] ) );
		} );

		it( 'UL style should be disabled if htmlUlAttributes is disabled', () => {
			model.schema.addAttributeCheck( ( context, attributeName ) => {
				if ( attributeName == 'htmlUlAttributes' ) {
					return false;
				}
			} );

			model.change( writer => writer.setSelection( root.getChild( 4 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 2 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'P style' ] ) );
		} );

		it( 'LI style should be disabled if htmlLiAttributes is disabled', () => {
			model.schema.addAttributeCheck( ( context, attributeName ) => {
				if ( attributeName == 'htmlLiAttributes' ) {
					return false;
				}
			} );

			model.change( writer => writer.setSelection( root.getChild( 1 ), 0 ) );
			command.refresh();

			expect( command.enabledStyles ).toHaveLength( 2 );
			expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'OL style', 'P style' ] ) );
		} );
	} );

	describe( 'active styles', () => {
		beforeEach( () => {
			editor.setData(
				'<p>foo</p>' +
				'<ol class="ol-styled">' +
					'<li class="li-styled">' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul class="ul-styled">' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li class="li-styled">' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol class="ol-styled">' +
							'<li class="li-styled">' +
								'<p>10</p>' +
							'</li>' +
						'</ol>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>'
			);
		} );

		it( 'OL style should be active for OL blocks (selection in the first list block)', () => {
			model.change( writer => writer.setSelection( root.getChild( 1 ), 0 ) );
			command.refresh();

			expect( command.value ).toHaveLength( 2 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style' ] ) );

			changeListType( root.getChild( 1 ), 'customNumbered' );

			expect( command.value ).toHaveLength( 2 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style' ] ) );
		} );

		it( 'OL style should be active for OL blocks (selection in the second block of the first list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 2 ), 0 ) );
			command.refresh();

			expect( command.value ).toHaveLength( 2 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style' ] ) );

			changeListType( root.getChild( 2 ), 'customNumbered' );

			expect( command.value ).toHaveLength( 2 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style' ] ) );
		} );

		it( 'OL style should be active for OL blocks (selection in the second list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 3 ), 0 ) );
			command.refresh();

			expect( command.value ).toHaveLength( 1 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'OL style' ] ) );

			changeListType( root.getChild( 3 ), 'customNumbered' );

			expect( command.value ).toHaveLength( 1 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'OL style' ] ) );
		} );

		it( 'UL style should be active for UL blocks (selection in the nested list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 4 ), 0 ) );
			command.refresh();

			expect( command.value ).toHaveLength( 1 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'UL style' ] ) );

			changeListType( root.getChild( 4 ), 'customBulleted' );

			expect( command.value ).toHaveLength( 1 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'UL style' ] ) );
		} );

		it( 'OL style should be enabled for OL blocks (selection in the nested list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 10 ), 0 ) );
			command.refresh();

			expect( command.value ).toHaveLength( 2 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style' ] ) );

			changeListType( root.getChild( 10 ), 'customNumbered' );

			expect( command.value ).toHaveLength( 2 );
			expect( command.value ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style' ] ) );
		} );

		it( 'OL style should be disabled for non list block', () => {
			model.change( writer => writer.setSelection( root.getChild( 0 ), 0 ) );
			command.refresh();

			expect( command.value ).toEqual( [] );
		} );
	} );

	describe( 'apply style', () => {
		beforeEach( () => {
			editor.setData(
				'<p>foo</p>' +
				'<ol>' +
					'<li>' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul>' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li>' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol>' +
							'<li>' +
								'<p>10</p>' +
							'</li>' +
						'</ol>' +
						'<p>11</p>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>' +
				'<ol>' +
					'<li>13</li>' +
				'</ol>'
			);
		} );

		it( 'OL style should be applied to the whole list (without sublist)', () => {
			model.change( writer => writer.setSelection( root.getChild( 1 ), 0 ) );
			command.refresh();
			command.execute( { styleName: 'OL style' } );

			expect( editor.getData( { skipListItemIds: true } ) ).toBe(
				'<p>foo</p>' +
				'<ol class="ol-styled">' +
					'<li>' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul>' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li>' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol><li>10</li></ol>' +
						'<p>11</p>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>' +
				'<ol>' +
					'<li>13</li>' +
				'</ol>'
			);
		} );

		it( 'OL style should be applied to the `customNumbered` list', () => {
			model.change( writer => writer.setSelection( root.getChild( 1 ), 0 ) );
			command.refresh();

			changeListType( root.getChild( 1 ), 'customNumbered' );

			command.execute( { styleName: 'OL style' } );

			expect( root.getChild( 1 ).getAttribute( 'htmlOlAttributes' ).classes ).toEqual( expect.arrayContaining( [ 'ol-styled' ] ) );
		} );

		it( 'OL style should be applied to the closest list (without parent list)', () => {
			model.change( writer => writer.setSelection( root.getChild( 10 ), 0 ) );
			command.refresh();
			command.execute( { styleName: 'OL style' } );

			expect( editor.getData( { skipListItemIds: true } ) ).toBe(
				'<p>foo</p>' +
				'<ol>' +
					'<li>' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul>' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li>' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol class="ol-styled">' +
							'<li>10</li>' +
						'</ol>' +
						'<p>11</p>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>' +
				'<ol>' +
					'<li>13</li>' +
				'</ol>'
			);
		} );

		it( 'UL style should be applied to the whole list', () => {
			model.change( writer => writer.setSelection( root.getChild( 4 ), 0 ) );
			command.refresh();
			command.execute( { styleName: 'UL style' } );

			expect( editor.getData( { skipListItemIds: true } ) ).toBe(
				'<p>foo</p>' +
				'<ol>' +
					'<li>' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul class="ul-styled">' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li>' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol><li>10</li></ol>' +
						'<p>11</p>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>' +
				'<ol>' +
					'<li>13</li>' +
				'</ol>'
			);
		} );

		it( 'UL style should be applied to the `customBulleted` list', () => {
			model.change( writer => writer.setSelection( root.getChild( 4 ), 0 ) );
			command.refresh();

			changeListType( root.getChild( 4 ), 'customBulleted' );

			command.execute( { styleName: 'UL style' } );

			expect( root.getChild( 4 ).getAttribute( 'htmlUlAttributes' ).classes ).toEqual( expect.arrayContaining( [ 'ul-styled' ] ) );
		} );

		it( 'LI style should be applied to the whole list item', () => {
			model.change( writer => writer.setSelection( root.getChild( 1 ), 0 ) );
			command.refresh();
			command.execute( { styleName: 'LI style' } );

			expect( editor.getData( { skipListItemIds: true } ) ).toBe(
				'<p>foo</p>' +
				'<ol>' +
					'<li class="li-styled">' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul>' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li>' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol><li>10</li></ol>' +
						'<p>11</p>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>' +
				'<ol>' +
					'<li>13</li>' +
				'</ol>'
			);
		} );

		it( 'LI style should be applied to the whole list item (selection in the second block of list item)', () => {
			model.change( writer => writer.setSelection( root.getChild( 2 ), 0 ) );
			command.refresh();
			command.execute( { styleName: 'LI style' } );

			expect( editor.getData( { skipListItemIds: true } ) ).toBe(
				'<p>foo</p>' +
				'<ol>' +
					'<li class="li-styled">' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul>' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li>' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol><li>10</li></ol>' +
						'<p>11</p>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>' +
				'<ol>' +
					'<li>13</li>' +
				'</ol>'
			);
		} );

		it( 'style should be applied only to lists', () => {
			model.change( writer => {
				writer.setSelection( writer.createRange(
					writer.createPositionAt( root.getChild( 11 ), 0 ),
					writer.createPositionAt( root.getChild( 13 ), 1 )
				) );
			} );

			command.refresh();
			command.execute( { styleName: 'OL style' } );

			expect( editor.getData( { skipListItemIds: true } ) ).toBe(
				'<p>foo</p>' +
				'<ol class="ol-styled">' +
					'<li>' +
						'<p>1</p>' +
						'<p>2</p>' +
					'</li>' +
					'<li>' +
						'<p>3</p>' +
						'<ul>' +
							'<li>' +
								'<p>4</p>' +
								'<p>5</p>' +
							'</li>' +
							'<li>' +
								'<p>6</p>' +
								'<p>7</p>' +
							'</li>' +
						'</ul>' +
						'<p>8</p>' +
					'</li>' +
					'<li>' +
						'<p>9</p>' +
						'<ol>' +
							'<li>10</li>' +
						'</ol>' +
						'<p>11</p>' +
					'</li>' +
				'</ol>' +
				'<p>bar</p>' +
				'<ol class="ol-styled">' +
					'<li>' +
						'13' +
					'</li>' +
				'</ol>'
			);
		} );
	} );

	it( 'should apply OL style to the whole list and remove it', () => {
		editor.setData(
			'<ol>' +
				'<li>' +
					'<p>1</p>' +
					'<p>2</p>' +
				'</li>' +
				'<li>' +
					'<p>3</p>' +
					'<ul>' +
						'<li><p>4</p><p>5</p></li>' +
						'<li><p>6</p><p>7</p></li>' +
					'</ul>' +
					'<p>8</p>' +
				'</li>' +
			'</ol>'
		);

		model.change( writer => writer.setSelection( root.getChild( 0 ), 0 ) );
		command.refresh();

		expect( command.enabledStyles ).toHaveLength( 3 );
		expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );
		expect( command.value ).toEqual( [] );

		command.execute( { styleName: 'OL style' } );

		expect( command.enabledStyles ).toHaveLength( 3 );
		expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );
		expect( command.value ).toHaveLength( 1 );
		expect( command.value ).toEqual( expect.arrayContaining( [ 'OL style' ] ) );

		expect( editor.getData( { skipListItemIds: true } ) ).toBe(
			'<ol class="ol-styled">' +
				'<li>' +
					'<p>1</p>' +
					'<p>2</p>' +
				'</li>' +
				'<li>' +
					'<p>3</p>' +
					'<ul>' +
						'<li><p>4</p><p>5</p></li>' +
						'<li><p>6</p><p>7</p></li>' +
					'</ul>' +
					'<p>8</p>' +
				'</li>' +
			'</ol>'
		);

		command.execute( { styleName: 'OL style' } );

		expect( command.enabledStyles ).toHaveLength( 3 );
		expect( command.enabledStyles ).toEqual( expect.arrayContaining( [ 'LI style', 'OL style', 'P style' ] ) );
		expect( command.value ).toEqual( [] );

		expect( editor.getData( { skipListItemIds: true } ) ).toBe(
			'<ol>' +
				'<li>' +
					'<p>1</p>' +
					'<p>2</p>' +
				'</li>' +
				'<li>' +
					'<p>3</p>' +
					'<ul>' +
						'<li><p>4</p><p>5</p></li>' +
						'<li><p>6</p><p>7</p></li>' +
					'</ul>' +
					'<p>8</p>' +
				'</li>' +
			'</ol>'
		);
	} );

	describe( 'list marker formatting', () => {
		beforeEach( async () => {
			editorElement.remove();
			await editor.destroy();

			await createEditor( [
				{ name: 'LI style', element: 'li', classes: [ 'li-styled' ] },
				{ name: 'OL style', element: 'ol', classes: [ 'ol-styled' ] },
				{ name: 'P style', element: 'p', classes: [ 'p-styled' ] },
				{ name: 'Blockquote style', element: 'blockquote', classes: [ 'bq-styled' ] }
			], { enableListItemMarkerFromFirstBlock: true } );
		} );

		it( 'should not render the marker by the block when enableListItemMarkerFromFirstBlock is not set', async () => {
			editorElement.remove();
			await editor.destroy();

			await createEditor( [
				{ name: 'P style', element: 'p', classes: [ 'p-styled' ] }
			] );

			editor.setData( '<ol><li><p class="p-styled">foo</p></li></ol>' );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual( '<ol><li><p class="p-styled">foo</p></li></ol>' );
		} );

		it( 'should render the marker by the first block when a block style is applied to it', () => {
			editor.setData( '<ol><li><p>foo</p><p>bar</p></li></ol>' );

			model.change( writer => {
				writer.setSelection( root.getChild( 0 ), 0 );
			} );

			command.execute( { styleName: 'P style' } );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li class="ck-list-marker-from-first-block"><p class="p-styled">foo</p><p>bar</p></li></ol>'
			);
			expect( root.getChild( 1 ).getAttribute( 'listItemMarkerFromFirstBlock' ) ).toBe( true );
		} );

		it( 'should restore the default marker when the block style is removed', () => {
			editor.setData( '<ol><li><p class="p-styled">foo</p></li></ol>' );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li class="ck-list-marker-from-first-block"><p class="p-styled">foo</p></li></ol>'
			);

			model.change( writer => {
				writer.setSelection( root.getChild( 0 ), 0 );
			} );

			command.execute( { styleName: 'P style' } );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual( '<ol><li>foo</li></ol>' );
		} );

		it( 'should not render the marker by the block when the style is applied to a block that is not first in the list item', () => {
			editor.setData( '<ol><li><p>foo</p><p class="p-styled">bar</p></li></ol>' );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual( '<ol><li><p>foo</p><p class="p-styled">bar</p></li></ol>' );
		} );

		it( 'should not render the marker by the block for list item and list styles', () => {
			editor.setData(
				'<ol class="ol-styled">' +
					'<li class="li-styled"><p>foo</p></li>' +
				'</ol>'
			);

			expect( root.getChild( 0 ).hasAttribute( 'listItemMarkerFromFirstBlock' ) ).toBe( false );
		} );

		it( 'should not render the marker by the block for a styled block that is not a text block', () => {
			editor.setData( '<ol><li><blockquote class="bq-styled"><p>foo</p></blockquote></li></ol>' );

			expect( root.getChild( 0 ).name ).toBe( 'blockQuote' );
			expect( root.getChild( 0 ).hasAttribute( 'listItemMarkerFromFirstBlock' ) ).toBe( false );
		} );

		it( 'should not render the marker by the block for a styled code block', async () => {
			editorElement.remove();
			await editor.destroy();

			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			editor = await ClassicTestEditor.create( editorElement, {
				plugins: [ Paragraph, CodeBlock, List, GeneralHtmlSupport, Style ],
				style: {
					definitions: [ { name: 'Fancy code', element: 'pre', classes: [ 'fancy-code' ] } ]
				},
				list: {
					enableListItemMarkerFromFirstBlock: true
				}
			} );

			editor.setData( '<ol><li><pre class="fancy-code"><code class="language-plaintext">foo</code></pre></li></ol>' );

			expect( editor.model.document.getRoot().getChild( 0 ).name ).toBe( 'codeBlock' );
			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li><pre class="fancy-code"><code class="language-plaintext">foo</code></pre></li></ol>'
			);
		} );

		it( 'should not render the marker by the block for a styled div', async () => {
			editorElement.remove();
			await editor.destroy();

			await createEditor( [
				{ name: 'Fancy div', element: 'div', classes: [ 'fancy-div' ] }
			], { enableListItemMarkerFromFirstBlock: true } );

			editor.setData( '<ol><li><div class="fancy-div">foo</div></li></ol>' );

			expect( root.getChild( 0 ).name ).toBe( 'htmlDivParagraph' );
			expect( editor.getData( { skipListItemIds: true } ) ).toEqual( '<ol><li><div class="fancy-div">foo</div></li></ol>' );
		} );

		it( 'should work without style definitions', async () => {
			editorElement.remove();
			await editor.destroy();

			editorElement = document.createElement( 'div' );
			document.body.appendChild( editorElement );

			editor = await ClassicTestEditor.create( editorElement, {
				plugins: [ Paragraph, Heading, List, GeneralHtmlSupport, Style ],
				list: {
					enableListItemMarkerFromFirstBlock: true
				}
			} );

			editor.setData( '<ol><li><p>foo</p></li><li><h2>bar</h2></li></ol>' );

			expect( editor.getData( { skipListItemIds: true } ) ).toEqual(
				'<ol><li>foo</li><li class="ck-list-marker-from-first-block"><h2>bar</h2></li></ol>'
			);
		} );

		it( 'should not render the marker by the block for a to-do like list type change', () => {
			editor.setData( '<ul><li><p class="p-styled">foo</p></li></ul>' );

			expect( root.getChild( 0 ).getAttribute( 'listItemMarkerFromFirstBlock' ) ).toBe( true );

			changeListType( root.getChild( 0 ), 'todo' );

			expect( root.getChild( 0 ).hasAttribute( 'listItemMarkerFromFirstBlock' ) ).toBe( false );
		} );
	} );

	async function createEditor( styleDefinitions, listConfig = {} ) {
		editorElement = document.createElement( 'div' );
		document.body.appendChild( editorElement );

		editor = await ClassicTestEditor.create( editorElement, {
			plugins: [
				Paragraph, ImageBlock, ImageCaption, Heading, BlockQuote, List, GeneralHtmlSupport, Style
			],
			style: {
				definitions: styleDefinitions
			},
			list: listConfig
		} );

		model = editor.model;
		command = editor.commands.get( 'style' );
		doc = model.document;
		root = doc.getRoot();
	}

	function changeListType( item, newLisType ) {
		model.change( writer => {
			writer.setAttribute( 'listType', newLisType, item );
		} );
	}
} );
