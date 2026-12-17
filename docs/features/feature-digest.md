---
category: features
menu-title: Feature digest
meta-title: Feature digest | CKEditor 5 Documentation
meta-description: CKEditor 5 is a rich text editor with over 150 features, from bold and italics to real-time collaboration. This page lists them all, grouped by capability.
modified_at: 2026-12-14
order: -998
---

CKEditor&nbsp;5 is a rich text editor with over 150 features, from basic formatting like bold and italics to real-time collaboration, where several people edit one document at the same time. This page lists them all, grouped by capability, with links to each feature guide.

Features marked **Premium** are included in selected [CKEditor plans](https://ckeditor.com/pricing/). Some of them, such as Paste from Office, Bookmarks, and Find and replace, are also available to GPL-compliant projects, as listed in {@link getting-started/licensing/license-and-legal License and legal}. Features marked **Experimental** may still change. Features without a label are open source.


{@snippet features/feature-digest-tools}

## AI

Use CKEditor&nbsp;AI to generate, summarize, correct, translate, and review content in the editor, and the Editing Toolkit to bring changes from your own AI agents and scripts into the document.

<ck:heading-badge heading-id='editing-toolkit' badge='premium'>Editing Toolkit</ck:heading-badge>

Bring changes from your own AI agents, chats, scripts, or imported documents into CKEditor&nbsp;5, directly or as suggestions that users review first. Read the {@link features/editing-toolkit-overview Editing Toolkit overview}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M1.95.001a.95.95 0 0 0-.95.95v16.6c0 .525.425.95.95.95h5.641c.415 0 .75-.313.75-.727 0-.415-.335-.773-.75-.773H2.5v-15.5h6v4.55c0 .525.425.95.95.95H14V8.24c0 .414.342.75.757.75a.744.744 0 0 0 .743-.75v-2.3L9.56.001zm10.99 5.5L10 2.561v2.94z"/><path d="M18.03 11.531a.75.75 0 0 0-1.06-1.06L12 15.44l-2.47-2.47a.75.75 0 0 0-1.06 1.06L12 17.56z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='compare' href='{@link features/editing-toolkit-comparing-documents}' toc>Compare</ck:card-title>
		<ck:card-description>
			Apply HTML from AI, scripts, or imported files as granular changes, track changes suggestions, or proposals that users review before accepting.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M13.903 7.617a3.35 3.35 0 0 0 1.98 1.98L19 10.752l-3.117 1.153a3.35 3.35 0 0 0-1.98 1.98l-1.154 3.117-1.153-3.116a3.35 3.35 0 0 0-1.98-1.98L6.5 10.75l3.116-1.153a3.35 3.35 0 0 0 1.98-1.98L12.75 4.5zm-9.647 4.755c.15.404.469.723.872.872l1.372.507-1.372.507c-.403.15-.722.468-.872.872L3.75 16.5l-.507-1.371a1.48 1.48 0 0 0-.872-.872L1 13.75l1.37-.507a1.48 1.48 0 0 0 .873-.872L3.75 11zM6.441 2.87c.204.55.639.985 1.19 1.189L9.5 4.75l-1.87.691A2.02 2.02 0 0 0 6.44 6.63L5.75 8.5l-.692-1.87a2.01 2.01 0 0 0-1.19-1.189L2 4.751l1.869-.692a2.02 2.02 0 0 0 1.19-1.189L5.748 1z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='coauthor' href='{@link features/editing-toolkit-coauthor}' toc>Coauthor (CKEditor MCP)</ck:card-title>
		<ck:card-description>
			Let AI agents read and edit documents on the server through MCP, even when no one has the document open.
		</ck:card-description>
	</ck:card>
</ck:columns>

<ck:heading-badge heading-id='ckeditor-ai' badge='premium'>CKEditor AI</ck:heading-badge>

CKEditor&nbsp;AI adds chat, one-click quick actions, document review, and translation to the editor, also in multi-root and multi-editor setups. Read the {@link features/ckeditor-ai-overview CKEditor&nbsp;AI overview}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M.773 12.536a.75.75 0 0 1 .945.498l.018.051a9 9 0 0 0 .42.964c.317.62.799 1.397 1.473 2.072.701.7 1.38 1.191 1.88 1.505a8 8 0 0 0 .746.417l.037.016.005.003a.75.75 0 0 1-.522 1.404l-.072-.027-.01-.004-.018-.008-.058-.027a10 10 0 0 1-.905-.504 12.3 12.3 0 0 1-2.143-1.715c-.82-.82-1.388-1.744-1.748-2.451a10 10 0 0 1-.5-1.145l-.026-.075-.006-.021-.003-.007v-.003l-.001-.001L1 13.25l-.715.228a.75.75 0 0 1 .488-.942M13.314.953a.75.75 0 0 1 .913-.419l.072.028.009.004.018.007.059.028q.075.034.204.1c.172.09.413.223.701.404a12.3 12.3 0 0 1 2.143 1.715c.82.82 1.387 1.744 1.748 2.45a10 10 0 0 1 .499 1.145l.026.075.007.022.003.007v.003h.001c-.002.002-.043.015-.715.228l.715-.227a.751.751 0 0 1-1.43.455l-.004-.011-.017-.052a9 9 0 0 0-.42-.964c-.317-.619-.8-1.397-1.474-2.07a10.8 10.8 0 0 0-1.88-1.507 8 8 0 0 0-.746-.417l-.036-.015-.006-.003a.75.75 0 0 1-.39-.986M11.29 6.84a3.76 3.76 0 0 0 2.22 2.22L17 10.35l-3.49 1.292a3.76 3.76 0 0 0-2.219 2.22L10 17.35l-1.292-3.49a3.76 3.76 0 0 0-2.22-2.22L3 10.35l3.49-1.291A3.76 3.76 0 0 0 8.71 6.84L10 3.35zm6.009 8.66a.75.75 0 1 1 1.5 0 .75.75 0 0 1-1.5 0M14.8 18a.75.75 0 1 1 1.5 0 .75.75 0 0 1-1.5 0M3.798 2.001a.75.75 0 1 1 1.5 0 .75.75 0 0 1-1.5 0m-2.499 2.5a.75.75 0 1 1 1.5 0 .75.75 0 0 1-1.5 0"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='ai-chat' href='{@link features/ckeditor-ai-chat}' toc>AI Chat</ck:card-title>
		<ck:card-description>
			Ask AI to write, edit, or explain content in a chat that sees your document and keeps its history.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M15.739 13.009c0-.416.44-.644.749-.422l.06.05 3.297 3.232.036.039a.53.53 0 0 1 0 .666l-.036.039-3.297 3.232c-.288.283-.747.098-.803-.292l-.006-.08v-1.468c-.343.04-.898.142-1.57.404l-.189.077c-.654.276-1.15.766-1.464 1.156l-.123.16a.48.48 0 0 1-.574.163.516.516 0 0 1-.314-.56l.064-.388c.074-.426.184-.955.335-1.474.196-.676.483-1.408.906-1.854l.113-.114c.986-.957 2.195-1.094 2.816-1.094zM.773 12.536a.75.75 0 0 1 .945.498l.018.052a9 9 0 0 0 .42.964c.316.619.8 1.396 1.473 2.07.701.702 1.38 1.193 1.88 1.507a8 8 0 0 0 .746.417l.037.015.005.003a.75.75 0 0 1-.522 1.404l-.072-.027-.01-.004-.018-.008-.058-.027a10 10 0 0 1-.905-.504 12.3 12.3 0 0 1-2.143-1.715c-.82-.82-1.388-1.744-1.748-2.45a10 10 0 0 1-.5-1.145l-.026-.076-.006-.021-.003-.007v-.003H.285a.75.75 0 0 1 .488-.943M11.29 6.84a3.76 3.76 0 0 0 2.22 2.218L17 10.35l-3.49 1.291a3.76 3.76 0 0 0-2.22 2.22L10 17.35l-1.291-3.49a3.76 3.76 0 0 0-2.22-2.22l-3.49-1.29 3.49-1.292a3.76 3.76 0 0 0 2.22-2.218l1.29-3.49zM13.314.953a.75.75 0 0 1 .913-.42l.072.028.01.004.018.008.058.027q.076.035.204.1c.172.09.413.223.702.404.576.362 1.348.92 2.142 1.715.82.82 1.388 1.744 1.748 2.451a10 10 0 0 1 .5 1.145l.026.075.006.021.003.007v.003l.001.001a.75.75 0 0 1-1.43.455l-.003-.01-.018-.052-.079-.21a9 9 0 0 0-.342-.754c-.315-.62-.798-1.397-1.472-2.071a10.8 10.8 0 0 0-1.88-1.506 8 8 0 0 0-.746-.417l-.037-.016-.005-.003a.75.75 0 0 1-.391-.985M2.05 3.75a.75.75 0 1 1-.002 1.502.75.75 0 0 1 .001-1.501M4.548 1.25a.75.75 0 1 1 0 1.501.75.75 0 0 1 0-1.5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='ai-chat-shortcuts' href='{@link features/ckeditor-ai-chat#chat-shortcuts}' toc>AI Chat Shortcuts</ck:card-title>
		<ck:card-description>
			Start a chat with one click on a predefined prompt, review, or translation.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7.718 5.12c.285.77.893 1.378 1.663 1.663l2.618.97-2.618.968a2.82 2.82 0 0 0-1.663 1.664l-.969 2.617-.969-2.617A2.82 2.82 0 0 0 4.117 8.72l-2.618-.969 2.618-.969A2.82 2.82 0 0 0 5.78 5.12l.969-2.618zm10.609 9.086a.75.75 0 0 1 0 1.492l-.078.004h-8a.75.75 0 0 1 0-1.5h8zm-.077-4.504a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5zm.002-4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5zM3.461 12.749c.136.367.425.657.791.793l1.247.46-1.247.46a1.34 1.34 0 0 0-.79.793l-.463 1.247-.46-1.246a1.34 1.34 0 0 0-.793-.793l-1.247-.46 1.247-.461a1.34 1.34 0 0 0 .792-.793L3 11.502z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='ai-quick-actions' href='{@link features/ckeditor-ai-actions}' toc>AI Quick Actions</ck:card-title>
		<ck:card-description>
			Transform selected text with predefined AI commands.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m14.57 9.33-8.194 8.194H3.598V14.75l8.193-8.198 2.779 2.78Zm-.108-5.14a.73.73 0 0 1 .522.217l1.734 1.73a.736.736 0 0 1 0 1.043l-1.355 1.36-2.78-2.78 1.357-1.352a.74.74 0 0 1 .522-.218M4.05.19l.692 1.869c.204.55.638.985 1.189 1.189l1.87.691-1.87.692c-.55.204-.985.638-1.189 1.189L4.05 7.69l-.69-1.87a2.01 2.01 0 0 0-1.19-1.189L.3 3.94l1.87-.691c.55-.204.985-.638 1.189-1.189z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='ai-review' href='{@link features/ckeditor-ai-review}' toc>AI Review</ck:card-title>
		<ck:card-description>
			Check grammar, style, and tone, then review the edits in place.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M19 19h-1.486l-1.289-3.5h-5.85L8.989 19H7.501l4.957-12h1.586zm-8.13-4.7h4.76l-2.38-5.8z" clip-rule="evenodd"/><path d="M5.648.5c.414 0 .75.337.75.751v.95h4.35a.75.75 0 0 1 0 1.5H9.486c-.337 1.817-1.254 4.38-3.062 6.917.234.25.42.434.56.563a5 5 0 0 0 .293.253h.001a.75.75 0 0 1-.857 1.231H6.42l-.003-.002-.004-.003-.01-.008-.028-.02-.092-.072a7 7 0 0 1-.317-.278 12 12 0 0 1-.472-.463c-1.345 1.606-2.094 2.28-4.376 3.584a.75.75 0 0 1-.736-1.306c2.018-.997 2.852-1.878 4.11-3.42-.546-.738-.982-1.637-1.286-2.357a19 19 0 0 1-.563-1.516l-.008-.026-.002-.007-.001-.002-.019-.076A.75.75 0 0 1 4.04 6.26l.026.072.001.004.006.02.025.078.101.297c.09.255.22.61.388 1.005.233.553.525 1.152.852 1.67C6.86 7.313 7.63 5.146 7.953 3.7H.948a.75.75 0 0 1 0-1.5h3.95v-.949A.75.75 0 0 1 5.648.5m11.293 1.37c.204.55.638.984 1.189 1.188l1.869.692-1.87.691c-.55.204-.984.638-1.188 1.189L16.25 7.5l-.692-1.87a2.01 2.01 0 0 0-1.188-1.19l-1.87-.691 1.87-.692c.55-.204.985-.638 1.188-1.189L16.25 0z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='ai-translate' href='{@link features/ckeditor-ai-translate}' toc>AI Translate</ck:card-title>
		<ck:card-description>
			Translate content and review the translations in the document.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='ai-multi-root' href='{@link features/ckeditor-ai-multi-root-multi-editor-support}' toc>AI in multi-root and multi-editor setups</ck:card-title>
		<ck:card-description>
			Use CKEditor&nbsp;AI across several editable areas, such as a title and a body, or across several editors on one page.
		</ck:card-description>
	</ck:card>
</ck:columns>

## Core editing

Create, edit, and format content with the essential editing tools.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.68 3.417a.24.24 0 0 0-.24.236v12.66l3.793-3.102a1.215 1.215 0 0 1 1.534 0l3.793 3.103V3.654a.24.24 0 0 0-.24-.237zM4 3.653C4 2.74 4.752 2 5.68 2h8.64c.928 0 1.68.74 1.68 1.653v13.164c0 1-1.185 1.547-1.967.908L10 14.426l-4.033 3.299c-.782.64-1.967.092-1.967-.908z" clip-rule="evenodd"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='bookmarks' href='{@link features/bookmarks}' toc>Bookmarks</ck:card-title>
		<ck:card-description>
			Add anchors for fast access to important sections.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2.801a.7.7 0 0 0-.7.7v11.5a.8.8 0 0 1-1.6 0v-11.5a2.3 2.3 0 0 1 2.3-2.3h6.5a.8.8 0 0 1 0 1.6zm.7 3.7a2.3 2.3 0 0 1 2.3-2.3h7a2.3 2.3 0 0 1 2.3 2.3v10a2.3 2.3 0 0 1-2.3 2.3H8a2.3 2.3 0 0 1-2.3-2.3zm2.3-.7a.7.7 0 0 0-.7.7v10a.7.7 0 0 0 .7.7h7a.7.7 0 0 0 .7-.7v-10a.7.7 0 0 0-.7-.7z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='clipboard' href='{@link framework/deep-dive/clipboard}' toc>Clipboard</ck:card-title>
		<ck:card-description>
			Copy, cut, and paste within the editor or from outside.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M12.87 12.61a.75.75 0 0 1-.089.976l-.085.07-3.154 2.254 3.412 2.414a.75.75 0 0 1 .237.95l-.057.095a.75.75 0 0 1-.95.237l-.096-.058-4.272-3.022-.003-1.223 4.01-2.867a.75.75 0 0 1 1.047.174m2.795-.231.095.057 4.011 2.867-.003 1.223-4.272 3.022-.095.058a.75.75 0 0 1-.88-.151l-.07-.086-.058-.095a.75.75 0 0 1 .15-.88l.087-.07 3.412-2.414-3.154-2.253-.085-.071a.75.75 0 0 1 .862-1.207M16 0a2 2 0 0 1 2 2v9.354l-.663-.492-.837-.001V2a.5.5 0 0 0-.5-.5H2a.5.5 0 0 0-.5.5v15a.5.5 0 0 0 .5.5h3.118L7.156 19H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zM5.009 15l.003 1H3v-1zm2.188-2-1.471 1H5v-1zM10 11v.095L8.668 12H7v-1zm4-2v1H7V9zm0-2v1H7V7zm-4-2v1H5V5zM6 3v1H3V3z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='code-blocks' href='{@link features/code-blocks}' toc>Code blocks</ck:card-title>
		<ck:card-description>
			Insert pre-formatted code snippets with distinct styling.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 0v1H1v3H0V.5A.5.5 0 0 1 .5 0zm8 0h3.5a.5.5 0 0 1 .5.5V4h-1V1h-3zM4 16H.5a.5.5 0 0 1-.5-.5V12h1v3h3zm8 0v-1h3v-3h1v3.5a.5.5 0 0 1-.5.5z"/><path fill-opacity=".256" d="M1 1h14v14H1z"/><g class="ck-icon__selected-indicator"><path d="M7 0h2v1H7zM0 7h1v2H0zm15 0h1v2h-1zm-8 8h2v1H7z"/><path fill-opacity=".254" d="M1 1h14v14H1z"/></g></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='drag-and-drop' href='{@link features/drag-drop}' toc>Drag and drop</ck:card-title>
		<ck:card-description>
			Rearrange text, images, and other content by dragging.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m11.077 15 .991-1.416a.75.75 0 1 1 1.229.86l-1.148 1.64a.8.8 0 0 1-.217.206 5.251 5.251 0 0 1-8.503-5.955.7.7 0 0 1 .12-.274l1.147-1.639a.75.75 0 1 1 1.228.86L4.933 10.7l.006.003a3.75 3.75 0 0 0 6.132 4.294zm5.494-5.335a.8.8 0 0 1-.12.274l-1.147 1.639a.75.75 0 1 1-1.228-.86l.86-1.23a3.75 3.75 0 0 0-6.144-4.301l-.86 1.229a.75.75 0 0 1-1.229-.86l1.148-1.64a.8.8 0 0 1 .217-.206 5.251 5.251 0 0 1 8.503 5.955m-4.563-2.532a.75.75 0 0 1 .184 1.045l-3.155 4.505a.75.75 0 1 1-1.229-.86l3.155-4.506a.75.75 0 0 1 1.045-.184"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='links' href='{@link features/link}' toc>Links</ck:card-title>
		<ck:card-description>
			Add, edit, and remove links in the content.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h6v4H4z"/><path d="M14 16h6v4h-6z"/><path d="M7 8v4h10v4"/><path d="M7 12v8"/></svg></ck:card-icon>
			<ck:badge variant='experiment' label='Experimental' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='mermaid' href='{@link features/mermaid}' toc>Mermaid</ck:card-title>
		<ck:card-description>
			Create flowcharts and diagrams with Mermaid syntax.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M8.69 14.915q.08.078.36.093a.366.366 0 0 1 .345.485l-.003.01a.74.74 0 0 1-.697.497h-2.67a.374.374 0 0 1-.353-.496l.013-.038a.68.68 0 0 1 .644-.458q.295-.018.386-.093a.3.3 0 0 0 .072-.11L9.592 4.5H6.269q-.538-.026-.75.09-.213.117-.442.563c-.192.29-.516.464-.864.464H4.17a.43.43 0 0 1-.407-.569L4.46 3h13.08l-.62 2.043a.81.81 0 0 1-.775.574h-.114a.486.486 0 0 1-.486-.486q.002-.426-.167-.54-.168-.114-.766-.091h-3.28l-2.68 10.257q-.009.111.038.158M3 17h8a.5.5 0 1 1 0 1H3a.5.5 0 1 1 0-1m11.299 1.17a.75.75 0 1 1-1.06-1.06l1.414-1.415-1.415-1.414a.75.75 0 0 1 1.06-1.06l1.415 1.414 1.414-1.415a.75.75 0 1 1 1.06 1.06l-1.413 1.415 1.414 1.415a.75.75 0 0 1-1.06 1.06l-1.415-1.414z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='remove-formatting' href='{@link features/remove-format}' toc>Remove formatting</ck:card-title>
		<ck:card-description>
			Remove inline formatting, such as bold, italic, or font styles, in one click. Headings and links stay.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M.75 15.5a.75.75 0 0 1 .75.75V18l.008.09A.5.5 0 0 0 2 18.5h1.75a.75.75 0 1 1 0 1.5H1.5l-.144-.007a1.5 1.5 0 0 1-1.35-1.349L0 18.5v-2.25a.75.75 0 0 1 .75-.75m18.5 0a.75.75 0 0 1 .75.75v2.25l-.007.144a1.5 1.5 0 0 1-1.349 1.35L18.5 20h-2.25a.75.75 0 1 1 0-1.5H18a.5.5 0 0 0 .492-.41L18.5 18v-1.75a.75.75 0 0 1 .75-.75m-10.45 3c.11 0 .2.09.2.2v1.1a.2.2 0 0 1-.2.2H7.2a.2.2 0 0 1-.2-.2v-1.1c0-.11.09-.2.2-.2zm4 0c.11 0 .2.09.2.2v1.1a.2.2 0 0 1-.2.2h-1.6a.2.2 0 0 1-.2-.2v-1.1c0-.11.09-.2.2-.2zm.45-5.5a.75.75 0 1 1 0 1.5h-8.5a.75.75 0 1 1 0-1.5zM1.3 11c.11 0 .2.09.2.2v1.6a.2.2 0 0 1-.2.2H.2a.2.2 0 0 1-.2-.2v-1.6c0-.11.09-.2.2-.2zm18.5 0c.11 0 .2.09.2.2v1.6a.2.2 0 0 1-.2.2h-1.1a.2.2 0 0 1-.2-.2v-1.6c0-.11.09-.2.2-.2zm-4.55-2a.75.75 0 1 1 0 1.5H4.75a.75.75 0 1 1 0-1.5zM1.3 7c.11 0 .2.09.2.2v1.6a.2.2 0 0 1-.2.2H.2a.2.2 0 0 1-.2-.2V7.2c0-.11.09-.2.2-.2zm18.5 0c.11 0 .2.09.2.2v1.6a.2.2 0 0 1-.2.2h-1.1a.2.2 0 0 1-.2-.2V7.2c0-.11.09-.2.2-.2zm-4.55-2a.75.75 0 1 1 0 1.5h-2.5a.75.75 0 1 1 0-1.5zm-5 0a.75.75 0 1 1 0 1.5h-5.5a.75.75 0 0 1 0-1.5zm-6.5-5a.75.75 0 0 1 0 1.5H2a.5.5 0 0 0-.492.41L1.5 2v1.75a.75.75 0 0 1-1.5 0V1.5l.007-.144A1.5 1.5 0 0 1 1.356.006L1.5 0zM18.5 0l.144.007a1.5 1.5 0 0 1 1.35 1.349L20 1.5v2.25a.75.75 0 1 1-1.5 0V2l-.008-.09A.5.5 0 0 0 18 1.5h-1.75a.75.75 0 1 1 0-1.5zM8.8 0c.11 0 .2.09.2.2v1.1a.2.2 0 0 1-.2.2H7.2a.2.2 0 0 1-.2-.2V.2c0-.11.09-.2.2-.2zm4 0c.11 0 .2.09.2.2v1.1a.2.2 0 0 1-.2.2h-1.6a.2.2 0 0 1-.2-.2V.2c0-.11.09-.2.2-.2z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='select-all' href='{@link features/select-all}' toc>Select all</ck:card-title>
		<ck:card-description>
			Select all content with one command or shortcut.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 3.75c0 .414.336.75.75.75h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 0 0-.75.75m0 8c0 .414.336.75.75.75h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 0 0-.75.75m0 4c0 .414.336.75.75.75h9.929a.75.75 0 1 0 0-1.5H2.75a.75.75 0 0 0-.75.75m0-8c0 .414.336.75.75.75h9.929a.75.75 0 1 0 0-1.5H2.75a.75.75 0 0 0-.75.75"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='text-alignment' href='{@link features/text-alignment}' toc>Text alignment</ck:card-title>
		<ck:card-description>
			Align text to the left, right, or center, or justify it.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m5.042 9.367 2.189 1.837a.75.75 0 0 1-.965 1.149l-3.788-3.18a.75.75 0 0 1-.21-.284.75.75 0 0 1 .17-.945L6.23 4.762a.75.75 0 1 1 .964 1.15L4.863 7.866h8.917A.8.8 0 0 1 14 7.9a4 4 0 1 1-1.477 7.718l.344-1.489a2.5 2.5 0 1 0 1.094-4.73l.008-.032z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='undoredo' href='{@link features/undo-redo}' toc>Undo/redo</ck:card-title>
		<ck:card-description>
			Reverse or repeat recent changes with buttons or shortcuts.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Advanced HTML editing

Control which HTML elements, attributes, and styles the editor accepts, edit the HTML source code, keep HTML comments, and edit full-page HTML with meta tags.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M17 0a2 2 0 0 1 2 2v7a1 1 0 0 1 1 1v5a1 1 0 0 1-.883.993l-.118.006L19 17a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2l-.001-1.001-.116-.006A1 1 0 0 1 0 15v-5a1 1 0 0 1 .999-1L1 2a2 2 0 0 1 2-2zm.499 15.999h-15L2.5 17a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5zm-3.478-6.013-.014.014H14v.007l-1.525 1.525-1.46-1.46-.015.013V10h-1v5h1v-3.53l1.428 1.43.048.043.131-.129L14 11.421V15h1v-5h-.965zM2 10H1v5h1v-2h2v2h1v-5H4v2H2zm7 0H6v1h1v4h1v-4h1zm8 0h-1v5h3v-1h-2zm0-8.5H3a.5.5 0 0 0-.5.5l-.001 6.999h15L17.5 2a.5.5 0 0 0-.5-.5M10 7v1H4V7zm3-2v1H4V5zm-3-2v1H4V3z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='full-page-html' href='{@link features/full-page-html}' toc>Full page HTML</ck:card-title>
		<ck:card-description>
			Edit entire HTML pages, including the page metadata.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 8l-4 4 4 4"/><path d="M17 8l4 4-4 4"/><path d="M14 4l-4 16"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='general-html-support' href='{@link features/general-html-support}' toc>General HTML Support (GHS)</ck:card-title>
		<ck:card-description>
			Allow HTML elements, attributes, classes, and styles without dedicated plugins.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M9 9l-2 2 2 2M15 9l2 2-2 2"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='html-comments' href='{@link features/html-comments}' toc>HTML comment</ck:card-title>
		<ck:card-description>
			Keep HTML comments in the document without showing them.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M17 0a2 2 0 0 1 2 2v7a1 1 0 0 1 1 1v5a1 1 0 0 1-.883.993l-.118.006L19 17a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2l-.001-1.001-.116-.006A1 1 0 0 1 0 15v-5a1 1 0 0 1 .999-1L1 2a2 2 0 0 1 2-2zm.499 15.999h-15L2.5 17a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5zm-3.478-6.013-.014.014H14v.007l-1.525 1.525-1.46-1.46-.015.013V10h-1v5h1v-3.53l1.428 1.43.048.043.131-.129L14 11.421V15h1v-5h-.965zM2 10H1v5h1v-2h2v2h1v-5H4v2H2zm7 0H6v1h1v4h1v-4h1zm8 0h-1v5h3v-1h-2zm0-8.5H3a.5.5 0 0 0-.5.5l-.001 6.999h15L17.5 2a.5.5 0 0 0-.5-.5M10 7v1H4V7zm3-2v1H4V5zm-3-2v1H4V3z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='html-embed' href='{@link features/html-embed}' toc>HTML embed</ck:card-title>
		<ck:card-description>
			Embed any HTML snippet in your content.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m6.395 9.196 2.545-.007V6.498a.6.6 0 0 1 .598-.598h.299a.6.6 0 0 1 .598.598v6.877a.6.6 0 0 1-.598.598h-.299a.6.6 0 0 1-.598-.598v-2.691l-2.545.007v2.691a.6.6 0 0 1-.598.598h-.299a.6.6 0 0 1-.598-.598V6.505a.6.6 0 0 1 .598-.598h.299a.6.6 0 0 1 .598.598zm8.699 4.221V6.462a.56.56 0 0 0-.562-.562h-.782a1 1 0 0 0-.39.08l-1.017.43a.56.56 0 0 0-.343.517v.197c0 .4.406.67.775.519l.819-.337v6.111c0 .31.251.562.561.562h.377c.31 0 .562-.251.562-.562M0 15.417v1.5h1.5v-1.5zm18.5 0v1.5H20v-1.5zm0-3.084v1.5H20v-1.5zm0-3.083v1.5H20v-1.5zm0-3.083v1.5H20v-1.5zM0 18.5v.5a1 1 0 0 0 1 1h.5v-1.5zm3.083 0V20h1.5v-1.5zm3.084 0V20h1.5v-1.5zm3.083 0V20h1.5v-1.5zm3.083 0V20h1.5v-1.5zm3.084 0V20h1.5v-1.5zm3.083 0V20h.5a1 1 0 0 0 1-1v-.5z"/><path d="M0 1a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v3.583h-1.5V1.5h-17v12.333H0z" clip-rule="evenodd"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='show-blocks' href='{@link features/show-blocks}' toc>Show blocks</ck:card-title>
		<ck:card-description>
			Outline block-level elements and label them with their names.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m12.5 0 5 4.5v15.003h-16V0zM3 1.5v3.25l-1.497 1-.003 8 1.5 1v3.254L7.685 18l-.001 1.504H17.5V8.002L16 9.428l-.004-4.22-4.222-3.692z"/><path d="M4.06 6.64a.75.75 0 0 1 .958 1.15l-.085.07L2.29 9.75l2.646 1.89c.302.216.4.62.232.951l-.058.095a.75.75 0 0 1-.951.232l-.095-.058-3.5-2.5V9.14zm4.194 6.22a.75.75 0 0 1-.958-1.149l.085-.07 2.643-1.89-2.646-1.89a.75.75 0 0 1-.232-.952l.058-.095a.75.75 0 0 1 .95-.232l.096.058 3.5 2.5v1.22zm7.644-.836 2.122 2.122-5.825 5.809-2.125-.005.003-2.116zm2.539-1.847 1.414 1.414a.5.5 0 0 1 0 .707l-1.06 1.06-2.122-2.12 1.061-1.061a.5.5 0 0 1 .707 0"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='source-editing' href='{@link features/source-editing}' toc>Source code editing</ck:card-title>
		<ck:card-description>
			View and edit the source of your document.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m12.5 0 5 4.5v15.003h-16V0zM3 1.5v3.25l-1.497 1-.003 8 1.5 1v3.254L7.685 18l-.001 1.504H17.5V8.002L16 9.428l-.004-4.22-4.222-3.692z"/><path d="M4.06 6.64a.75.75 0 0 1 .958 1.15l-.085.07L2.29 9.75l2.646 1.89c.302.216.4.62.232.951l-.058.095a.75.75 0 0 1-.951.232l-.095-.058-3.5-2.5V9.14zm4.194 6.22a.75.75 0 0 1-.958-1.149l.085-.07 2.643-1.89-2.646-1.89a.75.75 0 0 1-.232-.952l.058-.095a.75.75 0 0 1 .95-.232l.096.058 3.5 2.5v1.22zm7.644-.836 2.122 2.122-5.825 5.809-2.125-.005.003-2.116zm2.539-1.847 1.414 1.414a.5.5 0 0 1 0 .707l-1.06 1.06-2.122-2.12 1.061-1.061a.5.5 0 0 1 .707 0"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='enhanced-source-editing' href='{@link features/source-editing-enhanced}' toc>Enhanced source code editing</ck:card-title>
		<ck:card-description>
			Edit the source in a modal with syntax highlighting and autocompletion.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Block formatting

Structure content with headings and paragraphs, block quotes, horizontal lines, and block indentation to organize sections and highlight important passages.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 10.423a6.5 6.5 0 0 1 6.056-6.408l.038.67C6.448 5.423 5.354 7.663 5.22 10H9c.552 0 .5.432.5.986v4.511c0 .554-.448.503-1 .503h-5c-.552 0-.5-.449-.5-1.003zm8 0a6.5 6.5 0 0 1 6.056-6.408l.038.67c-2.646.739-3.74 2.979-3.873 5.315H17c.552 0 .5.432.5.986v4.511c0 .554-.448.503-1 .503h-5c-.552 0-.5-.449-.5-1.003z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='block-quote' href='{@link features/block-quote}' toc>Block quote</ck:card-title>
		<ck:card-description>
			Set off quotations or pull quotes as their own block.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M19 9v10h-2v-8h-2V9zM4 8.5h5V4a1 1 0 0 1 1-1h.5a1 1 0 0 1 1 1v11.5a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V11H4v4.5a1 1 0 0 1-1 1h-.5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1H3a1 1 0 0 1 1 1z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='headings' href='{@link features/headings}' toc>Headings/paragraph</ck:card-title>
		<ck:card-description>
			Structure content with headings that readers and search engines can scan.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 9h16v2H2z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='horizontal-line' href='{@link features/horizontal-line}' toc>Horizontal line</ck:card-title>
		<ck:card-description>
			Divide content into sections with horizontal lines.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 3.75c0 .414.336.75.75.75h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 0 0-.75.75m5 6c0 .414.336.75.75.75h9.5a.75.75 0 1 0 0-1.5h-9.5a.75.75 0 0 0-.75.75M2.75 16.5h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 1 0 0 1.5M1.632 6.95 5.02 9.358a.4.4 0 0 1-.013.661l-3.39 2.207A.4.4 0 0 1 1 11.892V7.275a.4.4 0 0 1 .632-.326z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='indent' href='{@link features/indent}' toc>Block indentation</ck:card-title>
		<ck:card-description>
			Indent paragraphs, headings, or lists.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Font formatting

Change the font family, font size, font color, and background color of text, with configurable lists of available options.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2m8.38 9.262H7.62L10 5.506zm.532 1.285L14.34 16h1.426L10.804 4H9.196L4.234 16H5.66l1.428-3.453z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='font-background-color' href='{@link features/font#configuring-the-font-color-and-font-background-color-features}' toc>Font background color</ck:card-title>
		<ck:card-description>
			Make words stand out with a colored background.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M12.4 10.3 10 4.5l-2.4 5.8zm.5 1.2H7.1L5.7 15H4.2l5-12h1.6l5 12h-1.5L13 11.5zm3.1 7H4a1 1 0 0 1 0-2h12a1 1 0 0 1 0 2"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='font-color' href='{@link features/font#configuring-the-font-color-and-font-background-color-features}' toc>Font color</ck:card-title>
		<ck:card-description>
			Change the color of text from a configurable palette.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M11.03 3h6.149a.75.75 0 1 1 0 1.5h-5.514zm1.27 3h4.879a.75.75 0 1 1 0 1.5h-4.244zm1.27 3h3.609a.75.75 0 1 1 0 1.5h-2.973zm-2.754 2.5L8.038 4.785 5.261 11.5zm.62 1.5H4.641l-1.666 4.028H1.312l5.789-14h1.875l5.789 14h-1.663z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='font-family' href='{@link features/font#configuring-the-font-family-feature}' toc>Font family</ck:card-title>
		<ck:card-description>
			Choose from a predefined set of fonts.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.816 11.5 7.038 4.785 4.261 11.5zm.62 1.5H3.641l-1.666 4.028H.312l5.789-14h1.875l5.789 14h-1.663zm7.55 2.279.779-.779.707.707-2.265 2.265-2.193-2.265.707-.707.765.765V4.825q0-.063.002-.123l-.77.77-.707-.707L17.207 2.5l2.265 2.265-.707.707-.782-.782q.003.065.003.135z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='font-size' href='{@link features/font#configuring-the-font-size-feature}' toc>Font size</ck:card-title>
		<ck:card-description>
			Make text larger or smaller with predefined or numeric sizes.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Image

Insert, upload, paste, resize, caption, style, and link images, and add alt text and responsive image sources. Read the {@link features/images-overview images overview}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3.035 1C2.446 1 2 1.54 2 2.098V10.5h1.5v-8h13v8H18V2.098C18 1.539 17.48 1 16.9 1zm10.453 2.61a1.89 1.89 0 0 0-1.442.736 1.89 1.89 0 0 0 1.011 2.976 1.9 1.9 0 0 0 2.253-1.114 1.887 1.887 0 0 0-1.822-2.598M7.463 8.163a.6.6 0 0 0-.432.154L5.071 10.5h5.119L7.88 8.348a.63.63 0 0 0-.417-.185m6.236 1.059a.62.62 0 0 0-.42.164L12.07 10.5h2.969l-.92-1.113a.62.62 0 0 0-.42-.165M.91 11.5a.91.91 0 0 0-.91.912v6.877c0 .505.405.91.91.91h18.178a.91.91 0 0 0 .912-.91v-6.877a.91.91 0 0 0-.912-.912zM3.668 13h1.947l2.135 5.7H5.898l-.28-.946H3.601l-.278.945H1.516zm4.947 0h1.801v4.3h2.7v1.4h-4.5zm4.5 0h5.4v1.4h-1.798v4.3h-1.701v-4.3h-1.9zm-8.517 1.457-.614 2.059h1.262z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='image-alt-text' href='{@link features/images-text-alternative}' toc>Image alt text</ck:card-title>
		<ck:card-description>
			Add alternative text for screen readers and search engines.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 16h9a1 1 0 0 1 0 2H2a1 1 0 0 1 0-2"/><path fill-opacity=".6" d="M17 1a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zm0 1.5H3a.5.5 0 0 0-.492.41L2.5 3v9a.5.5 0 0 0 .41.492L3 12.5h14a.5.5 0 0 0 .492-.41L17.5 12V3a.5.5 0 0 0-.41-.492z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='image-captions' href='{@link features/images-captions}' toc>Image captions</ck:card-title>
		<ck:card-description>
			Show optional captions below images.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M1.201 1C.538 1 0 1.47 0 2.1v14.363c0 .64.534 1.037 1.186 1.037h7.029a5.4 5.4 0 0 1 .615-4.338l.762-1.232-2.975-2.78a.696.696 0 0 0-.957-.033L1.5 13.6V2.5h15v6.023q.675.195 1.307.573l.058.033q.068.042.135.086V2.1c0-.63-.547-1.1-1.2-1.1zm11.713 2.803a2.15 2.15 0 0 0-1.611.834 2.1 2.1 0 0 0-.438 1.158 2.14 2.14 0 0 0 1.277 2.096 2.132 2.132 0 0 0 2.645-3.11 2.13 2.13 0 0 0-1.873-.978"/><path d="M16.63 10.294a3.003 3.003 0 0 0-4.142.887l-.117.177a.65.65 0 0 0-.096.492.66.66 0 0 0 .278.418.7.7 0 0 0 .944-.234 1.74 1.74 0 0 1 2.478-.463 1.87 1.87 0 0 1 .476 2.55.64.64 0 0 0-.071.5.65.65 0 0 0 .309.396.627.627 0 0 0 .869-.19l.027-.041a3.226 3.226 0 0 0-.956-4.492Zm-6.061 3.78-.044.066a3.23 3.23 0 0 0 .82 4.403 3.005 3.005 0 0 0 4.275-.798l.13-.197a.63.63 0 0 0 .092-.475.64.64 0 0 0-.268-.402.713.713 0 0 0-.99.26l-.018.029a1.74 1.74 0 0 1-2.477.461 1.87 1.87 0 0 1-.475-2.55l.029-.047a.65.65 0 0 0 .086-.485.66.66 0 0 0-.275-.408l-.04-.027a.61.61 0 0 0-.845.17"/><path d="M15.312 13.925c.24-.36.154-.838-.19-1.067-.346-.23-.82-.124-1.059.236l-1.268 1.907c-.239.36-.153.838.192 1.067.345.23.818.123 1.057-.236z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='image-insert-via-url' href='{@link features/images-inserting}' toc>Image insert via URL</ck:card-title>
		<ck:card-description>
			Insert an image from the web by pasting its URL.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m11.077 15 .991-1.416a.75.75 0 1 1 1.229.86l-1.148 1.64a.8.8 0 0 1-.217.206 5.251 5.251 0 0 1-8.503-5.955.7.7 0 0 1 .12-.274l1.147-1.639a.75.75 0 1 1 1.228.86L4.933 10.7l.006.003a3.75 3.75 0 0 0 6.132 4.294zm5.494-5.335a.8.8 0 0 1-.12.274l-1.147 1.639a.75.75 0 1 1-1.228-.86l.86-1.23a3.75 3.75 0 0 0-6.144-4.301l-.86 1.229a.75.75 0 0 1-1.229-.86l1.148-1.64a.8.8 0 0 1 .217-.206 5.251 5.251 0 0 1 8.503 5.955m-4.563-2.532a.75.75 0 0 1 .184 1.045l-3.155 4.505a.75.75 0 1 1-1.229-.86l3.155-4.506a.75.75 0 0 1 1.045-.184"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='image-linking' href='{@link features/images-linking}' toc>Image linking</ck:card-title>
		<ck:card-description>
			Use images as links.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2.5 16.5v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zM1 15v1H0v-1zm19 0v1h-1v-1zM1 13v1H0v-1zm19 0v1h-1v-1zM1 11v1H0v-1zm19 0v1h-1v-1zM1 9v1H0V9zm19 0v1h-1V9zM1 7v1H0V7zm19 0v1h-1V7zM1 5v1H0V5zm19 0v1h-1V5zm0-2v1h-1V3zM1 3v1H0V3zm13.5-1.5v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm-8 0v1h-1v-1zm-2 0v1h-1v-1zm-2 0v1h-1v-1zm-2 0v1h-1v-1zm8 0v1h-1v-1zm-10 0v1h-1v-1z"/><path d="M10 7.5H2a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2M10 9a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-.5.5H2a.5.5 0 0 1-.5-.5v-6A.5.5 0 0 1 2 9z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='image-resize' href='{@link features/images-resizing}' toc>Image resize</ck:card-title>
		<ck:card-description>
			Change the width of images in the content.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 3h16v1.5H2zm0 12h16v1.5H2z" opacity=".5"/><path d="M12.003 7v5.5a1 1 0 0 1-1 1H2.996a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h8.007a1 1 0 0 1 1 1m-1.506.5H3.5V12h6.997z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='image-styles' href='{@link features/images-styles}' toc>Image styles</ck:card-title>
		<ck:card-description>
			Align images, or place them inline or as blocks, with predefined or custom styles.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M1.201 1C.538 1 0 1.47 0 2.1v14.363c0 .64.534 1.037 1.186 1.037h9.494a3 3 0 0 1-.414-.287 3 3 0 0 1-1.055-2.03 3 3 0 0 1 .693-2.185l.383-.455-.02.018-3.65-3.41a.695.695 0 0 0-.957-.034L1.5 13.6V2.5h15v5.535a2.97 2.97 0 0 1 1.412.932l.088.105V2.1c0-.63-.547-1.1-1.2-1.1zm11.713 2.803a2.146 2.146 0 0 0-2.049 1.992 2.14 2.14 0 0 0 1.28 2.096 2.13 2.13 0 0 0 2.644-3.11 2.13 2.13 0 0 0-1.875-.978"/><path d="M15.522 19.1a.79.79 0 0 0 .79-.79v-5.373l2.059 2.455a.79.79 0 1 0 1.211-1.015l-3.352-3.995a.79.79 0 0 0-.995-.179.8.8 0 0 0-.299.221l-3.35 3.99a.79.79 0 1 0 1.21 1.017l1.936-2.306v5.185c0 .436.353.79.79.79"/><path d="M15.522 19.1a.79.79 0 0 0 .79-.79v-5.373l2.059 2.455a.79.79 0 1 0 1.211-1.015l-3.352-3.995a.79.79 0 0 0-.995-.179.8.8 0 0 0-.299.221l-3.35 3.99a.79.79 0 1 0 1.21 1.017l1.936-2.306v5.185c0 .436.353.79.79.79"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='image-upload' href='{@link features/image-upload}' toc>Image upload</ck:card-title>
		<ck:card-description>
			Upload images from disk, by drag and drop, or by pasting them.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.66 9.118a.693.693 0 0 1 .956.032l3.65 3.411 2.422-2.238a.695.695 0 0 1 .945 0L17.5 13.6V2.5h-15v11.1zM17.8 1c.652 0 1.2.47 1.2 1.1v14.362c0 .64-.532 1.038-1.184 1.038H2.184C1.532 17.5 1 17.103 1 16.462V2.1C1 1.47 1.537 1 2.2 1zm-5.655 6a2.13 2.13 0 0 1 .157-2.364A2.133 2.133 0 1 1 12.145 7"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='responsive-images' href='{@link features/images-responsive}' toc>Responsive images</ck:card-title>
		<ck:card-description>
			Serve optimized image sizes per screen with CKBox.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Lists

Organize content into clear steps and hierarchies with bulleted, numbered, to-do, and multi-level lists, and control their styles, start numbers, order, nesting, and indentation. Read the {@link features/lists lists overview}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 3.75c0 .414.336.75.75.75h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 0 0-.75.75m5 6c0 .414.336.75.75.75h9.5a.75.75 0 1 0 0-1.5h-9.5a.75.75 0 0 0-.75.75M2.75 16.5h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 1 0 0 1.5M1.632 6.95 5.02 9.358a.4.4 0 0 1-.013.661l-3.39 2.207A.4.4 0 0 1 1 11.892V7.275a.4.4 0 0 1 .632-.326z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='list-indentation' href='{@link features/lists-editing#indenting-lists}' toc>List indentation</ck:card-title>
		<ck:card-description>
			Nest list items with the indent and outdent buttons.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="5 4 34 34" fill="currentColor" aria-hidden="true"><path fill-opacity=".45" d="M35 29a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H18a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1zm0-9a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H18a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1zm0-9a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H18a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1z"/><path d="M10.29 15V8.531H9.286q-.21.59-.778 1.03-.567.442-1.05.6v1.121a4.3 4.3 0 0 0 1.595-.936V15h1.235zm3.343 0v-1.235h-1.235V15zM11.3 24v-1.147H8.848q.096-.167.252-.343.156-.175.74-.712.585-.536.81-.821.338-.431.494-.824.156-.394.156-.829 0-.765-.545-1.279t-1.499-.514q-.87 0-1.45.444t-.69 1.463l1.23.124q.036-.54.264-.774.23-.233.616-.233.39 0 .613.222t.222.635q0 .374-.255.756-.19.277-1.024 1.055-1.038.962-1.389 1.544T6.971 24zm2.333 0v-1.235h-1.235V24zM9.204 34.11q.922 0 1.542-.598.62-.597.62-1.446 0-.585-.332-.997a1.5 1.5 0 0 0-.886-.532q.928-.505.928-1.353 0-.598-.453-1.073-.549-.58-1.459-.58a2.25 2.25 0 0 0-.96.2 1.6 1.6 0 0 0-.668.55q-.24.349-.358.933l1.138.194q.048-.422.272-.642t.54-.22q.322 0 .515.194c.193.194.193.302.193.518q0 .383-.263.613-.263.231-.765.218l-.136 1.006q.33-.092.567-.092.36 0 .61.272.251.273.251.739 0 .492-.261.782a.83.83 0 0 1-.644.29.84.84 0 0 1-.607-.242q-.251-.241-.307-.698l-1.196.145q.093.813.668 1.316t1.45.503zm4.43-.11v-1.235h-1.236V34h1.235z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='list-start-index' href='{@link features/lists-properties#list-start-index}' toc>List start index</ck:card-title>
		<ck:card-description>
			Start an ordered list from any number or letter.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="5 4 34 34" fill="currentColor" aria-hidden="true"><path fill-opacity=".45" d="M35 29a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H18a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1zm0-9a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H18a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1zm0-9a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H18a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1z"/><path d="M11 27a3 3 0 1 1 0 6 3 3 0 0 1 0-6m0 1a2 2 0 1 0 0 4 2 2 0 0 0 0-4m0-10a3 3 0 1 1 0 6 3 3 0 0 1 0-6m0 1a2 2 0 1 0 0 4 2 2 0 0 0 0-4m0-10a3 3 0 1 1 0 6 3 3 0 0 1 0-6m0 1a2 2 0 1 0 0 4 2 2 0 0 0 0-4"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='list-styles' href='{@link features/lists-properties#list-styles}' toc>List styles</ck:card-title>
		<ck:card-description>
			Choose marker styles for bulleted and numbered lists.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7.85 6.5a.75.75 0 0 1 0-1.5h9.5a.75.75 0 1 1 0 1.5zM3 8V2.7H.5v1h1V8zm10.42 6.185a.75.75 0 0 0 .53 1.28h3.4a.75.75 0 1 0 0-1.5h-3.4a.75.75 0 0 0-.53.22m-7.784-6.15V6.8H4.4v1.235zM9 17.865v-5.3H6.5v1h1v4.3zm2.636.035v-1.235H10.4V17.9zM3.2 17.865v-5.3H.7v1h1v4.3zm2.636.035v-1.235H4.6V17.9z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='multi-level-lists' href='{@link features/multi-level-lists}' toc>Multi-level lists</ck:card-title>
		<ck:card-description>
			Number nested lists legal-style (1, 1.1, 1.1.1), compatible with Word.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 3.75c0 .414.336.75.75.75h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 0 0-.75.75m5 6c0 .414.336.75.75.75h9.5a.75.75 0 1 0 0-1.5h-9.5a.75.75 0 0 0-.75.75M2.75 16.5h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 1 0 0 1.5M1.632 6.95 5.02 9.358a.4.4 0 0 1-.013.661l-3.39 2.207A.4.4 0 0 1 1 11.892V7.275a.4.4 0 0 1 .632-.326z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='nested-lists' href='{@link features/lists-editing#indenting-lists}' toc>Nested lists</ck:card-title>
		<ck:card-description>
			Put lists inside list items to show a hierarchy.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 5.75c0 .414.336.75.75.75h9.5a.75.75 0 1 0 0-1.5h-9.5a.75.75 0 0 0-.75.75M3.5 3v5H2V3.7H1v-1h2.5zM.343 17.857l2.59-3.257H2.92a.6.6 0 1 0-1.04 0H.302a2 2 0 1 1 3.995 0h-.001q-.073.607-.333.988-.263.381-1.244 1.312H4.3v1h-4zM7 14.75a.75.75 0 0 1 .75-.75h9.5a.75.75 0 1 1 0 1.5h-9.5a.75.75 0 0 1-.75-.75"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='ordered-lists' href='{@link features/lists}' toc>Ordered lists</ck:card-title>
		<ck:card-description>
			Create numbered lists that can hold any content in each item.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10"/><path d="M5 5v13"/><path d="M3 15l2 3 2-3"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='reversed-list' href='{@link features/lists-properties#reversed-list}' toc>Reversed list</ck:card-title>
		<ck:card-description>
			Reverse the numbering order of a list.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 3.75c0 .414.336.75.75.75h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 0 0-.75.75m5 6c0 .414.336.75.75.75h9.5a.75.75 0 1 0 0-1.5h-9.5a.75.75 0 0 0-.75.75M2.75 16.5h14.5a.75.75 0 1 0 0-1.5H2.75a.75.75 0 1 0 0 1.5M1.632 6.95 5.02 9.358a.4.4 0 0 1-.013.661l-3.39 2.207A.4.4 0 0 1 1 11.892V7.275a.4.4 0 0 1 .632-.326z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='skip-level-lists' href='{@link features/lists-editing#skip-level-lists}' toc>Skip-level lists</ck:card-title>
		<ck:card-description>
			Indent list items by more than one level at a time.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m2.315 14.705 2.224-2.24a.69.69 0 0 1 .963 0 .664.664 0 0 1 0 .949L2.865 16.07a.7.7 0 0 1-.112.089.65.65 0 0 1-.852-.051L.688 14.886a.635.635 0 0 1 0-.903.647.647 0 0 1 .91 0zm5.185.045a.75.75 0 0 1 .75-.75h9.5a.75.75 0 1 1 0 1.5h-9.5a.75.75 0 0 1-.75-.75M2.329 5.745l2.21-2.226a.69.69 0 0 1 .963 0 .664.664 0 0 1 0 .95L2.865 7.125a.7.7 0 0 1-.496.196.64.64 0 0 1-.468-.187L.688 5.912a.635.635 0 0 1 0-.903.647.647 0 0 1 .91 0l.73.736zM7.5 5.75A.75.75 0 0 1 8.25 5h9.5a.75.75 0 1 1 0 1.5h-9.5a.75.75 0 0 1-.75-.75"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='to-do-lists' href='{@link features/todo-lists}' toc>To-do lists</ck:card-title>
		<ck:card-description>
			Track tasks with lists of interactive checkboxes.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 5.75c0 .414.336.75.75.75h9.5a.75.75 0 1 0 0-1.5h-9.5a.75.75 0 0 0-.75.75m-6 0C1 4.784 1.777 4 2.75 4c.966 0 1.75.777 1.75 1.75 0 .966-.777 1.75-1.75 1.75C1.784 7.5 1 6.723 1 5.75m6 9c0 .414.336.75.75.75h9.5a.75.75 0 1 0 0-1.5h-9.5a.75.75 0 0 0-.75.75m-6 0c0-.966.777-1.75 1.75-1.75.966 0 1.75.777 1.75 1.75 0 .966-.777 1.75-1.75 1.75-.966 0-1.75-.777-1.75-1.75"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='unordered-lists' href='{@link features/lists}' toc>Unordered lists</ck:card-title>
		<ck:card-description>
			Create bulleted lists that can hold any content in each item.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Tables

Present data clearly with tables: merge and split cells, resize columns and rows, style tables and cells, add captions and headers, and nest tables. Read the {@link features/tables tables overview}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2.5 1h15A1.5 1.5 0 0 1 19 2.5v15a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 1 17.5v-15A1.5 1.5 0 0 1 2.5 1M2 2v16h16V2z" opacity=".6"/><path d="M18 7v1H2V7zm0 5v1H2v-1z" opacity=".6"/><path d="M14 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1m-2 1H8v4h4zm0 6H8v4h4zm0 6H8v4h4z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='columns-resizing' href='{@link features/tables-resize}' toc>Column and row resizing</ck:card-title>
		<ck:card-description>
			Resize tables, columns, and rows by dragging or by entering exact values.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2.5 1h15A1.5 1.5 0 0 1 19 2.5v15a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 1 17.5v-15A1.5 1.5 0 0 1 2.5 1M2 2v16h16V2z" opacity=".6"/><path d="M7 2h1v16H7zm5 0h1v16h-1z" opacity=".6"/><path d="M1 6h18a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1m1 2v4h4V8zm6 0v4h4V8zm6 0v4h4V8z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='insert-delete-columns-rows' href='{@link features/tables#table-contextual-toolbar}' toc>Insert/delete columns & rows</ck:card-title>
		<ck:card-description>
			Insert tables and add or remove columns and rows.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2.5 1h15A1.5 1.5 0 0 1 19 2.5v15a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 1 17.5v-15A1.5 1.5 0 0 1 2.5 1M2 2v16h16V2z" opacity=".6"/><path d="M7 2h1v16H7zm5 0h1v7h-1zm6 5v1H2V7zM8 12v1H2v-1z" opacity=".6"/><path d="M7 7h12a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1m1 2v9h10V9z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='merge-split-cells' href='{@link features/tables#table-contextual-toolbar}' toc>Merge & split cells</ck:card-title>
		<ck:card-description>
			Merge or split table cells.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 5.5v3h4v-3zm0 4v3h4v-3zm0 4v3h4v-3zm5 3h4v-3H8zm5 0h4v-3h-4zm4-4v-3h-4v3zm0-4v-3h-4v3zm1.5 8A1.5 1.5 0 0 1 17 18H3a1.5 1.5 0 0 1-1.5-1.5V3c.222-.863 1.068-1.5 2-1.5h13c.932 0 1.778.637 2 1.5zm-6.5-4v-3H8v3zm0-4v-3H8v3z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='nesting' href='{@link features/tables#nesting-tables}' toc>Nesting</ck:card-title>
		<ck:card-description>
			Nest tables inside table cells.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M8 2v5h4V2h1v5h5v1h-5v4h.021l-.172.351-1.916.28-.151.027c-.287.063-.54.182-.755.341L8 13v5H7v-5H2v-1h5V8H2V7h5V2zm4 6H8v4h4z" opacity=".6"/><path d="m15.5 11.5 1.323 2.68 2.957.43-2.14 2.085.505 2.946L15.5 18.25l-2.645 1.39.505-2.945-2.14-2.086 2.957-.43zM17 1a2 2 0 0 1 2 2v9.475l-.85-.124-.857-1.736a2 2 0 0 0-.292-.44L17 3H3v14h7.808l.402.392L10.935 19H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='styling-tables-cells' href='{@link features/tables-styling}' toc>Styling tables & cells</ck:card-title>
		<ck:card-description>
			Control borders, background, padding, and alignment.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m11.105 18-.17 1H2.5A1.5 1.5 0 0 1 1 17.5v-15A1.5 1.5 0 0 1 2.5 1h15A1.5 1.5 0 0 1 19 2.5v9.975l-.85-.124-.15-.302V8h-5v4h.021l-.172.351-1.916.28-.151.027c-.287.063-.54.182-.755.341L8 13v5zM2 12h5V8H2zm10-4H8v4h4zM2 2v5h5V2zm0 16h5v-5H2zM13 7h5V2h-5zM8 2v5h4V2z" opacity=".6"/><path d="m15.5 11.5 1.323 2.68 2.957.43-2.14 2.085.505 2.946L15.5 18.25l-2.645 1.39.505-2.945-2.14-2.086 2.957-.43zM13 6a1 1 0 0 1 1 1v3.172a2 2 0 0 0-.293.443l-.858 1.736-1.916.28-.151.027A1.98 1.98 0 0 0 9.315 14H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm-1 2H8v4h4z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='table-headers' href='{@link features/tables-installation#default-table-headers}' toc>Table headers</ck:card-title>
		<ck:card-description>
			Start new tables with a set number of header rows and columns.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 5.5v3h4v-3zm0 4v3h4v-3zm0 4v3h4v-3zm5 3h4v-3H8zm5 0h4v-3h-4zm4-4v-3h-4v3zm0-4v-3h-4v3zm1.5 8A1.5 1.5 0 0 1 17 18H3a1.5 1.5 0 0 1-1.5-1.5V3c.222-.863 1.068-1.5 2-1.5h13c.932 0 1.778.637 2 1.5zm-6.5-4v-3H8v3zm0-4v-3H8v3z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='table-selection' href='{@link features/tables#table-selection}' toc>Table selection</ck:card-title>
		<ck:card-description>
			Select rectangular table fragments and format them at once.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 16h9a1 1 0 0 1 0 2H2a1 1 0 0 1 0-2"/><path fill-opacity=".6" d="M17 1a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zm0 1.5H3a.5.5 0 0 0-.492.41L2.5 3v9a.5.5 0 0 0 .41.492L3 12.5h14a.5.5 0 0 0 .492-.41L17.5 12V3a.5.5 0 0 0-.41-.492z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='table-caption' href='{@link features/tables-caption}' toc>Table caption</ck:card-title>
		<ck:card-description>
			Add captions to tables, also read by screen readers.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M1.5 4.121C1.5 2.95 2.426 2 3.568 2h12.864c1.142 0 2.068.95 2.068 2.121V16.38c0 1.171-.926 2.121-2.068 2.121H3.568c-1.142 0-2.068-.95-2.068-2.121zm2.068-.707a.7.7 0 0 0-.69.707V6.38h14.244V4.12a.7.7 0 0 0-.69-.707zm13.554 4.38h-4.968v3.939h4.968zm0 5.353h-4.968v3.939h4.278c.381 0 .69-.317.69-.707zm-6.347 3.939V7.794H2.878v8.585c0 .39.309.707.69.707z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='layout-tables' href='{@link features/layout-tables}' toc>Layout tables</ck:card-title>
		<ck:card-description>
			Use tables to arrange content in columns, such as in newsletters, not to present data.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Text formatting

Give text the right emphasis with bold, italic, underline, strikethrough, subscript, superscript, inline code, highlight, line height, and custom styles.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10.187 17H5.773q-.956 0-1.364-.415-.41-.416-.409-1.323V4.738q0-.926.419-1.332.418-.405 1.354-.406h4.68q1.035 0 1.793.124.76.124 1.36.478.512.296.906.75a3.26 3.26 0 0 1 .808 2.162q0 2.102-2.167 3.075 2.846.879 2.847 3.421a3.76 3.76 0 0 1-2.296 3.504 6 6 0 0 1-1.517.377q-.857.11-2 .11zm-.217-6.217H7v4.087h3.069q2.965 0 2.965-2.072 0-1.061-.768-1.537-.768-.478-2.296-.478M7 5.13v3.619h2.606q1.093 0 1.69-.2a1.6 1.6 0 0 0 .91-.765q.247-.4.247-.897 0-1.06-.778-1.409-.778-.348-2.375-.348z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='bold' href='{@link features/basic-styles}' toc>Bold</ck:card-title>
		<ck:card-description>
			Make text bold.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m12.5 5.7 5.2 3.9v1.3l-5.6 4c-.1.2-.3.2-.5.2-.3-.1-.6-.7-.6-1l.3-.4 4.7-3.5L11.5 7l-.2-.2c-.1-.3-.1-.6 0-.8.2-.2.5-.4.8-.4a.8.8 0 0 1 .4.1m-5.2 0L2 9.6v1.3l5.6 4c.1.2.3.2.5.2.3-.1.7-.7.6-1 0-.1 0-.3-.2-.4l-5-3.5L8.2 7l.2-.2c.1-.3.1-.6 0-.8-.2-.2-.5-.4-.8-.4a.8.8 0 0 0-.3.1"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='code' href='{@link features/basic-styles}' toc>Code</ck:card-title>
		<ck:card-description>
			Mark inline code inside a sentence.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10.798 1.59 3.002 12.875l1.895 1.852 2.521 1.402 6.997-12.194z" class="ck-icon__fill"/><path d="m2.556 16.727.234-.348q-.445-.226-.498-.426-.054-.206.115-.837.14-.375.169-.595a4.5 4.5 0 0 0 0-.725q-.313-.931-.284-1.26.03-.327.475-.862l6.77-9.414q.808-1.365 3.199.18 2.39 1.549 1.784 2.686l-5.877 10.36q-.237.618-.526.782-.29.163-1.232.21-.543.196-.738.318t-.526.47q-.44.397-.632.397-.143 0-.524-.226l-.31.41zm-.279.415 1.575 1.103-.392.515H1.19zm8.1-13.656-4.953 6.9L8.75 12.57l4.247-7.574q.263-.375-1.092-1.192-1.354-.819-1.528-.32zM8.244 18.5 9.59 17h9.406v1.5z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='highlight' href='{@link features/highlight}' toc>Highlight</ck:card-title>
		<ck:card-description>
			Mark text with colored markers or pens, like a highlighter.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m9.586 14.633.021.004q-.054.502.393.962.123.125.274.201h1.474a.6.6 0 1 1 0 1.2H5.304a.6.6 0 0 1 0-1.2h1.15q.711-.106 1.005-.334.235-.182.404-.597l2.416-9.55a1.05 1.05 0 0 0-.281-.823 1.1 1.1 0 0 0-.442-.296H8.15a.6.6 0 0 1 0-1.2h6.443a.6.6 0 1 1 0 1.2h-1.195q-.564.084-.823.296-.323.263-.623.79z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='italic' href='{@link features/basic-styles}' toc>Italic</ck:card-title>
		<ck:card-description>
			Make text italic.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m17.975 15.279.779-.779.707.707-2.265 2.265-2.193-2.265.707-.707.765.765V4.825q0-.063.002-.123l-.77.77L15 4.765 17.196 2.5l2.265 2.265-.707.707-.782-.782q.003.065.003.135zM1 15.75c0 .414.273.75.61.75h8.067a.56.56 0 0 0 .43-.22.85.85 0 0 0 .18-.53.85.85 0 0 0-.18-.53.56.56 0 0 0-.43-.22H1.609a.56.56 0 0 0-.43.22.85.85 0 0 0-.179.53m0-12c0 .414.273.75.61.75h11.78a.56.56 0 0 0 .431-.22.85.85 0 0 0 .179-.53.85.85 0 0 0-.178-.53.56.56 0 0 0-.431-.22H1.609a.56.56 0 0 0-.43.22.85.85 0 0 0-.179.53m0 4c0 .414.273.75.61.75h11.78a.56.56 0 0 0 .431-.22.85.85 0 0 0 .179-.53.85.85 0 0 0-.178-.53.56.56 0 0 0-.431-.22H1.609a.56.56 0 0 0-.43.22.85.85 0 0 0-.179.53m0 4c0 .414.273.75.61.75h11.78a.56.56 0 0 0 .431-.22.85.85 0 0 0 .179-.53.85.85 0 0 0-.178-.53.56.56 0 0 0-.431-.22H1.609a.56.56 0 0 0-.43.22.85.85 0 0 0-.179.53"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='line-height' href='{@link features/line-height}' toc>Line height</ck:card-title>
		<ck:card-description>
			Adjust the spacing between lines of text.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 16.4c-.8-.4-1.5-.9-2.2-1.5a.6.6 0 0 1-.2-.5l.3-.6h1c1 1.2 2.1 1.7 3.7 1.7 1 0 1.8-.3 2.3-.6.6-.4.6-1.2.6-1.3.2-1.2-.9-2.1-.9-2.1h2.1c.3.7.4 1.2.4 1.7v.8l-.6 1.2c-.6.8-1.1 1-1.6 1.2a6 6 0 0 1-2.4.6c-1 0-1.8-.3-2.5-.6M6.8 9 6 8.3c-.4-.5-.5-.8-.5-1.6 0-.7.1-1.3.5-1.8.4-.6 1-1 1.6-1.3a6.3 6.3 0 0 1 4.7 0 4 4 0 0 1 1.7 1l.3.7c0 .1.2.4-.2.7-.4.2-.9.1-1 0a3 3 0 0 0-1.2-1c-.4-.2-1-.3-2-.4-.7 0-1.4.2-2 .6-.8.6-1 .8-1 1.5 0 .8.5 1 1.2 1.5.6.4 1.1.7 1.9 1H6.8z"/><path d="M3 10.5V9h14v1.5z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='strikethrough' href='{@link features/basic-styles}' toc>Strikethrough</ck:card-title>
		<ck:card-description>
			Strike through text.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10.209 18.717A8.5 8.5 0 1 1 18.686 9.6h-.008l.002.12a3 3 0 0 1-2.866 2.997h-.268l-.046-.002v.002h-4.791a2 2 0 1 0 0 4 1 1 0 1 1-.128 1.992 9 9 0 0 1-.372.008m-3.918-7.01a1.25 1.25 0 1 0-2.415-.648 1.25 1.25 0 0 0 2.415.647ZM5.723 8.18a1.25 1.25 0 1 0 .647-2.414 1.25 1.25 0 0 0-.647 2.414M9.76 6.155a1.25 1.25 0 1 0 .647-2.415 1.25 1.25 0 0 0-.647 2.415m4.028 1.759a1.25 1.25 0 1 0 .647-2.415 1.25 1.25 0 0 0-.647 2.415"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='styles' href='{@link features/style}' toc>Styles</ck:card-title>
		<ck:card-description>
			Apply predefined styles to block and inline content.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m7.03 10.349 3.818-3.819a.8.8 0 1 1 1.132 1.132L8.16 11.48l3.819 3.818a.8.8 0 1 1-1.132 1.132L7.03 12.61l-3.818 3.82a.8.8 0 1 1-1.132-1.132L5.9 11.48 2.08 7.662A.8.8 0 1 1 3.212 6.53zm8.147 7.829h2.549q.38 0 .58.152a.49.49 0 0 1 .201.413.54.54 0 0 1-.159.393q-.158.162-.48.162h-3.594q-.367 0-.572-.197a.62.62 0 0 1-.205-.463q0-.171.132-.453a1.6 1.6 0 0 1 .288-.444q.65-.654 1.172-1.122t.747-.615q.401-.275.667-.553t.405-.57.139-.57a1.01 1.01 0 0 0-.554-.917 1.2 1.2 0 0 0-.56-.133q-.639 0-1.005.546a2.3 2.3 0 0 0-.164.39 1.6 1.6 0 0 1-.258.488q-.144.17-.423.17a.56.56 0 0 1-.405-.156.57.57 0 0 1-.161-.427q0-.327.151-.683.152-.357.452-.646c.3-.289.454-.349.762-.467a3 3 0 0 1 1.081-.178q.747 0 1.274.228a1.92 1.92 0 0 1 1.004 1.032 1.98 1.98 0 0 1-.156 1.794q-.3.48-.613.754-.312.273-1.048.857-.735.584-1.008.906a3 3 0 0 0-.24.309z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='subscript' href='{@link features/basic-styles}' toc>Subscript</ck:card-title>
		<ck:card-description>
			Write text slightly below the line.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m7.184 10.353 3.818-3.819a.8.8 0 0 1 1.132 1.132l-3.82 3.818 3.82 3.818a.802.802 0 0 1-.873 1.306.8.8 0 0 1-.26-.174l-3.817-3.82-3.818 3.82a.8.8 0 0 1-1.305-.26.8.8 0 0 1 .173-.872l3.82-3.818-3.82-3.818a.8.8 0 0 1 1.132-1.132l3.818 3.82M15.68 6.88h2.549q.38 0 .58.153a.49.49 0 0 1 .201.413.54.54 0 0 1-.159.393q-.158.162-.48.162h-3.594q-.367 0-.572-.197A.62.62 0 0 1 14 7.34q0-.171.132-.453a1.6 1.6 0 0 1 .288-.444q.65-.654 1.172-1.122t.747-.615q.401-.275.667-.553.266-.277.405-.57.14-.291.139-.57a1.01 1.01 0 0 0-.554-.917 1.2 1.2 0 0 0-.56-.133q-.639 0-1.005.546a2.3 2.3 0 0 0-.164.39 1.6 1.6 0 0 1-.258.488q-.144.17-.423.17a.56.56 0 0 1-.405-.156.57.57 0 0 1-.161-.427q0-.327.151-.683.152-.357.452-.646t.762-.467A3 3 0 0 1 16.466 1q.747 0 1.274.228c.456.2.816.57 1.004 1.032a1.99 1.99 0 0 1-.156 1.794q-.3.48-.613.754-.312.273-1.048.857-.735.583-1.008.906-.131.146-.24.309z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='superscript' href='{@link features/basic-styles}' toc>Superscript</ck:card-title>
		<ck:card-description>
			Write text slightly above the line.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 18v-1.5h14V18zm2.2-8V3.6c0-.4.4-.6.8-.6.3 0 .7.2.7.6v6.2c0 2 1.3 2.8 3.2 2.8s3.4-.9 3.4-2.9V3.6c0-.3.4-.5.8-.5.3 0 .7.2.7.5V10c0 2.7-2.2 4-4.9 4-2.6 0-4.7-1.2-4.7-4"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='underline' href='{@link features/basic-styles}' toc>Underline</ck:card-title>
		<ck:card-description>
			Underline text.
		</ck:card-description>
	</ck:card>
</ck:columns>

## Collaboration

Write, review, and discuss content with your team, in real time or in turns.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 005 0V12a9 9 0 10-3.5 7.1"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='mentions' href='{@link features/mentions}' toc>Mentions</ck:card-title>
		<ck:card-description>
			Mention people, tags, or other items from an autocomplete list after typing @ or #.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M11 1a9 9 0 1 1-8.027 13.075l1.128-1.129A7.502 7.502 0 0 0 18.5 10a7.5 7.5 0 1 0-14.962.759l-.745-.746-.76.76A9 9 0 0 1 11 1"/><path d="M.475 8.17a.75.75 0 0 1 .978.047l.075.082 1.284 1.643 1.681-1.284a.75.75 0 0 1 .978.057l.073.083a.75.75 0 0 1-.057.978l-.083.073-2.27 1.737a.75.75 0 0 1-.973-.052l-.074-.082-1.741-2.23a.75.75 0 0 1 .13-1.052zM11.5 5v4.999l3.196 3.196-1.06 1.06L10.1 10.72l-.1-.113V5z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='revision-history' href='{@link features/revision-history}' toc>Revision history</ck:card-title>
		<ck:card-description>
			Create, compare, and restore document versions with a full version history in a side panel.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.182 5.514a.643.643 0 0 0-.636.64v-.001a.636.636 0 0 0 .636.639h5.682a.64.64 0 0 0 .636-.638.637.637 0 0 0-.636-.64zm0 2.986a.642.642 0 0 0-.588.882.64.64 0 0 0 .588.395h5.682a.64.64 0 0 0 .636-.639.635.635 0 0 0-.636-.638zm-.002 3a.64.64 0 0 0 0 1.278h3.133a.64.64 0 0 0 0-1.278zm5.592 6.808.154-.23q-.292-.148-.328-.28-.037-.135.076-.551.093-.248.11-.393a3 3 0 0 0 0-.479q-.206-.614-.186-.83.02-.218.313-.57l4.465-6.207q.534-.9 2.11.118 1.576 1.021 1.177 1.772l-3.876 6.833q-.157.407-.347.515c-.128.07-.4.119-.813.139a3 3 0 0 0-.487.21q-.191.135-.347.31-.29.261-.416.262-.095 0-.346-.15l-.204.27zm-.184.274 1.039.727-.26.34h-1.496z"/><path d="M3.272 1A1.28 1.28 0 0 0 2 2.28v14.439a1.276 1.276 0 0 0 1.272 1.28h6.838a2.1 2.1 0 0 1 .003-.61 4 4 0 0 1 .156-.67l.025-.069v-.008l-.042-.142H3.5V2.46s11 .002 11 .005v6.341l.627-.872c.204-.32.49-.614.873-.819V2.281c0-.707-.569-1.28-1.272-1.28zM16 9.29l-1.5 2.085V16.5h-2.708q.007.177-.007.354l-.013.075-.001.005a3 3 0 0 1-.097.312q-.04.152-.062.266a.7.7 0 0 0-.014.287.25.25 0 0 0 .068.105 1 1 0 0 0 .088.074l.017.011.016.01h.175L14.73 18c.697 0 1.271-.573 1.271-1.281v-7.43Z" clip-rule="evenodd"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='track-changes' href='{@link features/track-changes}' toc>Track changes</ck:card-title>
		<ck:card-description>
			Turn edits into suggestions to accept or discard.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor" aria-hidden="true"><path d="M5.5 5C8.538 5 11 7.015 11 9.5q0 .255-.034.5H.034A4 4 0 0 1 0 9.5C0 7.015 2.462 5 5.5 5m0-5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='users-list-and-permissions' href='{@link features/users}' toc>Users list and permissions</ck:card-title>
		<ck:card-description>
			Manage user data and permissions for shared documents.
		</ck:card-description>
	</ck:card>
</ck:columns>

<ck:heading-badge heading-id='asynchronous-collaboration' badge='premium'>Asynchronous collaboration</ck:heading-badge>

Teams write, review, and discuss content in turns with track changes, comments, and revision history, and the collaboration data stays on your own servers. Read the {@link features/collaboration collaboration overview}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4.2 3c-.584 0-1.145.23-1.557.643A2.2 2.2 0 0 0 2 5.199v8.719a2.194 2.194 0 0 0 2.2 2.195h11.624a2.194 2.194 0 0 0 2.196-2.195V7.621a2.194 2.194 0 0 0-2.195-2.2h-5.393l-1.237-2.06A.75.75 0 0 0 8.56 3zm0 1.488h3.935l1.236 2.06a.75.75 0 0 0 .64.362h5.813a.71.71 0 0 1 .707.71v6.298a.707.707 0 0 1-.707.707H4.2a.71.71 0 0 1-.71-.707V5.199a.71.71 0 0 1 .71-.71Z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='local-data-storage' href='{@link features/collaboration}' toc>Local data storage</ck:card-title>
		<ck:card-description>
			Keep collaboration data on your own servers.
		</ck:card-description>
	</ck:card>
</ck:columns>

<ck:heading-badge heading-id='comments' badge='premium'>Comments</ck:heading-badge>

Add comments to text and to block elements such as images, discuss them in threads, and resolve or archive them. Read the {@link features/comments comments overview}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M14 3.5A3.5 3.5 0 0 1 17.5 7v6l-.005.192a3.5 3.5 0 0 1-2.927 3.262l-.062.008v1.813a1.5 1.5 0 0 1-2.193 1.33l-.37-.193-.38-.212a13.5 13.5 0 0 1-3.272-2.63l-.062-.07-4.729-.046a3.5 3.5 0 0 1-3.5-3.5v-6a3.5 3.5 0 0 1 3.5-3.5zM3.5 4.954a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2L8.924 15a11.9 11.9 0 0 0 3.71 3.081l.372.194v-3.268L12.962 15H14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z" clip-rule="evenodd"/><path d="M16.5.5h-10a3.5 3.5 0 0 0-3.162 2h1.84A2 2 0 0 1 6.5 2h10a2 2 0 0 1 2 2v8.873a3.5 3.5 0 0 0 1.495-2.681L20 10V4A3.5 3.5 0 0 0 16.5.5"/><path d="M12.013 7.453a.75.75 0 0 1 .034 1.06l-3.75 4a.75.75 0 0 1-1.045.048l-2.25-2a.75.75 0 0 1 .996-1.122l1.704 1.515 3.25-3.467a.75.75 0 0 1 1.061-.034" clip-rule="evenodd"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='comments-archive' href='{@link features/comments}' toc>Comments archive</ck:card-title>
		<ck:card-description>
			Resolve threads to archive them, then view or restore them.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 1.5h12A3.5 3.5 0 0 1 19.5 5v8l-.005.192a3.5 3.5 0 0 1-2.927 3.262l-.062.008v1.813a1.5 1.5 0 0 1-2.193 1.33l-.371-.193-.38-.212a13.5 13.5 0 0 1-3.271-2.63l-.062-.07H4A3.5 3.5 0 0 1 .5 13V5A3.5 3.5 0 0 1 4 1.5M4 3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6.924a11.9 11.9 0 0 0 3.71 3.081l.372.194v-3.268L14.962 15H16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm1.55 5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m4.5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m4.5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='comments-outside-editor' href='{@link features/comments-outside-editor}' toc>Comments outside editor</ck:card-title>
		<ck:card-description>
			Add comments to form fields and other content outside the editor.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 1.5h12A3.5 3.5 0 0 1 19.5 5v8l-.005.192a3.5 3.5 0 0 1-2.927 3.262l-.062.008v1.813a1.5 1.5 0 0 1-2.193 1.33l-.371-.193-.38-.212a13.5 13.5 0 0 1-3.271-2.63l-.062-.07H4A3.5 3.5 0 0 1 .5 13V5A3.5 3.5 0 0 1 4 1.5M4 3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6.924a11.9 11.9 0 0 0 3.71 3.081l.372.194v-3.268L14.962 15H16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm1.55 5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m4.5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m4.5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='sidebar-modes' href='{@link features/annotations-display-mode}' toc>Sidebar modes</ck:card-title>
		<ck:card-description>
			Show comments and suggestions in a wide or narrow sidebar, or in inline balloons.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 1.5h12A3.5 3.5 0 0 1 19.5 5v8l-.005.192a3.5 3.5 0 0 1-2.927 3.262l-.062.008v1.813a1.5 1.5 0 0 1-2.193 1.33l-.371-.193-.38-.212a13.5 13.5 0 0 1-3.271-2.63l-.062-.07H4A3.5 3.5 0 0 1 .5 13V5A3.5 3.5 0 0 1 4 1.5M4 3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h6.924a11.9 11.9 0 0 0 3.71 3.081l.372.194v-3.268L14.962 15H16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm1.55 5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m4.5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5m4.5 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='wide-sidebar' href='{@link features/annotations-display-mode#wide-sidebar}' toc>Wide sidebar</ck:card-title>
		<ck:card-description>
			Show comments and suggestions in a wide sidebar.
		</ck:card-description>
	</ck:card>
</ck:columns>

<ck:heading-badge heading-id='real-time-collaboration' badge='premium'>Real-time collaboration</ck:heading-badge>

Several users edit, review, and comment on the same document at the same time, and the editor resolves conflicting changes automatically. Read about {@link features/real-time-collaboration real-time collaboration}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 10" fill="currentColor" aria-hidden="true"><path d="M5.5 5C8.538 5 11 7.015 11 9.5q0 .255-.034.5H.034A4 4 0 0 1 0 9.5C0 7.015 2.462 5 5.5 5m0-5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='co-authoring' href='{@link features/users-in-real-time-collaboration}' toc>Co-authoring</ck:card-title>
		<ck:card-description>
			Edit one document together and see the changes of other users as they happen.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4.2 3c-.584 0-1.145.23-1.557.643A2.2 2.2 0 0 0 2 5.199v8.719a2.194 2.194 0 0 0 2.2 2.195h11.624a2.194 2.194 0 0 0 2.196-2.195V7.621a2.194 2.194 0 0 0-2.195-2.2h-5.393l-1.237-2.06A.75.75 0 0 0 8.56 3zm0 1.488h3.935l1.236 2.06a.75.75 0 0 0 .64.362h5.813a.71.71 0 0 1 .707.71v6.298a.707.707 0 0 1-.707.707H4.2a.71.71 0 0 1-.71-.707V5.199a.71.71 0 0 1 .71-.71Z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='on-premises' href='https://ckeditor.com/docs/cs/latest/onpremises/index.html' toc>On-premises</ck:card-title>
		<ck:card-description>
			Real-time collaboration deployed on your own infrastructure.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M20 10.001c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10 10 4.477 10 10m-9.662 8.493a9 9 0 0 1-.676 0c-.838-1.316-1.492-2.931-1.877-4.743h4.43c-.385 1.812-1.039 3.427-1.877 4.743m1.815-.268c.671-1.327 1.184-2.84 1.497-4.475h3.98a8.52 8.52 0 0 1-5.477 4.475m6.046-5.975a8.5 8.5 0 0 0 .301-2.25 8.5 8.5 0 0 0-.301-2.25h-4.323a20.3 20.3 0 0 1 0 4.5zm-.569-6a8.52 8.52 0 0 0-5.477-4.475c.671 1.327 1.184 2.84 1.497 4.475zm-7.292-4.743c.838 1.316 1.492 2.93 1.877 4.743h-4.43c.385-1.812 1.039-3.427 1.877-4.743a9 9 0 0 1 .676 0m-2.49.268c-.672 1.327-1.185 2.84-1.498 4.475H2.37a8.52 8.52 0 0 1 5.477-4.475M1.8 7.751a8.5 8.5 0 0 0-.301 2.25c0 .779.105 1.533.301 2.25h4.323a20.3 20.3 0 0 1 0-4.5zm.569 6a8.52 8.52 0 0 0 5.477 4.475c-.671-1.327-1.184-2.84-1.497-4.475zm10.095-1.5h-4.93a18.5 18.5 0 0 1 0-4.5h4.93a18.5 18.5 0 0 1 0 4.5" clip-rule="evenodd"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='saas' href='https://ckeditor.com/docs/cs/latest/guides/collaboration/quick-start.html' toc>SaaS</ck:card-title>
		<ck:card-description>
			Real-time collaboration provided as a service by CKSource.
		</ck:card-description>
	</ck:card>
</ck:columns>

## Content conversion & embedding

Convert editor content to and from other formats, such as Markdown, XML, PDF, and Word, and embed media from external services.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M19 4.5 14 0H3v12.673l.868-1.041c.185-.222.4-.402.632-.54V1.5h8v5h5v7.626a2.24 2.24 0 0 1 1.5.822zM14 5V2l3.3 3zm-3.692 12.5q.093.157.213.303L11.52 19H8v-.876a2.24 2.24 0 0 0 1.82-.624zm7.518-.657a.75.75 0 0 0-1.152-.96L15.5 17.29V12H14v5.29l-1.174-1.408a.75.75 0 0 0-1.152.96l2.346 2.816a.95.95 0 0 0 1.46 0zm-15.056-.38a.75.75 0 0 1-.096-1.056l2.346-2.815a.95.95 0 0 1 1.46 0l2.346 2.815a.75.75 0 1 1-1.152.96L6.5 14.96V20H5v-5.04l-1.174 1.408a.75.75 0 0 1-1.056.096Z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='export-with-inline-styles' href='{@link features/export-with-inline-styles}' toc>Export with inline styles</ck:card-title>
		<ck:card-description>
			Turn style sheet rules into inline styles, so content displays correctly in emails.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18v12H3z"/><path d="M6 15V9l3 3 3-3v6"/><path d="M17 9v6"/><path d="M15 13l2 2 2-2"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='markdown-output' href='{@link features/markdown}' toc>Markdown output</ck:card-title>
		<ck:card-description>
			Output Markdown instead of HTML and, with autoformatting, use CKEditor&nbsp;5 as a Markdown editor.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M10 12l-2 2 2 2M14 12l2 2-2 2"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='xml-output' href='{@link module:engine/dataprocessor/xmldataprocessor~XmlDataProcessor}' toc>XML output</ck:card-title>
		<ck:card-description>
			Turn content into parsable XML.
		</ck:card-description>
	</ck:card>
</ck:columns>

<ck:heading-badge heading-id='content-generation' badge='premium'>Content generation</ck:heading-badge>

Export content to PDF and Word, and import Word files as HTML. The Word export and import keep comments and tracked changes.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M19 4.5 14 0H3v6.5h1.5v-5h8v5h5V11H19zM14 2l3.3 3H14zm-1.548 16.5 1.25 1.5H3v-3h1.5v1.5zm7.374-1.657a.75.75 0 1 0-1.152-.96L17.5 17.29V13H16v4.29l-1.174-1.408a.75.75 0 1 0-1.152.96l2.346 2.816a.95.95 0 0 0 1.46 0z"/><path d="M1.63 14.24V12.3h.88c.66 0 1.14-.15 1.46-.45s.48-.71.48-1.24c0-.52-.15-.91-.44-1.2C3.7 9.15 3.28 9 2.69 9H0v5.24zm.4-3h-.4v-1.17h.46c.3 0 .5.05.62.17.1.11.16.25.16.42 0 .16-.06.3-.19.41s-.34.16-.66.16zm5.7 3c.28 0 .6-.05.96-.14.26-.07.5-.21.73-.42.22-.2.4-.47.53-.77.12-.31.19-.75.19-1.3 0-.37-.04-.7-.13-1.02a2.3 2.3 0 0 0-.42-.84c-.19-.24-.43-.43-.72-.56C8.57 9.06 8.2 9 7.72 9h-2.4v5.24zm-.4-1.19h-.4v-2.86h.4c.43 0 .73.1.91.3s.27.59.27 1.14c0 .42-.04.73-.12.91a.76.76 0 0 1-.34.4c-.14.07-.38.11-.72.11m5.3 1.2V12.1h2.02v-1.06h-2.03v-.91H15V9h-4v5.24h1.62z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='export-to-pdf' href='{@link features/export-pdf}' toc>Export to PDF</ck:card-title>
		<ck:card-description>
			Create a PDF with headers, footers, page breaks, and images.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M17.826 16.843a.75.75 0 0 0-1.152-.96L15.5 17.29V12H14v5.29l-1.174-1.408a.75.75 0 0 0-1.152.96l2.346 2.816a.95.95 0 0 0 1.46 0z"/><path d="m14 0 5 4.5v9.741a2.74 2.74 0 0 0-1.5-.617V6.5h-5v-5h-8v3H3V0zm0 2v3h3.3zM3 17.5h6.746q.15.331.391.623l.731.877H3z"/><path d="M8.5 6a1.5 1.5 0 0 1 1.493 1.356L10 7.5v7a1.5 1.5 0 0 1-1.356 1.493L8.5 16h-7a1.5 1.5 0 0 1-1.493-1.356L0 14.5v-7a1.5 1.5 0 0 1 1.356-1.493L1.5 6zM7.483 8.795l-.042.088-.986 2.534-.947-2.528-.043-.092a.601.601 0 0 0-1.042.008l-.042.093-.883 2.465-.937-2.475-.042-.089a.6.6 0 0 0-1.107.42l.027.093 1.514 4 .044.092a.6.6 0 0 0 1.041-.01l.041-.092.88-2.458.925 2.467.046.096a.6.6 0 0 0 1.032 0l.043-.09 1.554-4 .028-.093a.6.6 0 0 0-1.104-.43z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='export-to-word' href='{@link features/export-word}' toc>Export to Word</ck:card-title>
		<ck:card-description>
			Convert content to a Word document in one click, with suggestions, comments, page breaks, and images.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m14 0 5 4.5v8.892l-1.5-1.8V6.5h-5v-5h-8v3H3V0zm0 2v3h3.3zm-3.26 16a2.8 2.8 0 0 1-.469-.5H3V19h9.25v-.374A2.74 2.74 0 0 1 10.74 18"/><path d="M8.5 6a1.5 1.5 0 0 1 1.493 1.356L10 7.5v7a1.5 1.5 0 0 1-1.356 1.493L8.5 16h-7a1.5 1.5 0 0 1-1.493-1.356L0 14.5v-7a1.5 1.5 0 0 1 1.356-1.493L1.5 6zM7.483 8.795l-.042.088-.986 2.534-.947-2.528-.043-.092a.601.601 0 0 0-1.042.008l-.042.093-.883 2.465-.937-2.475-.042-.089a.6.6 0 0 0-1.107.42l.027.093 1.514 4 .044.092a.6.6 0 0 0 1.041-.01l.041-.092.88-2.458.925 2.467.046.096a.602.602 0 0 0 1.032 0l.043-.09 1.554-4 .028-.093a.6.6 0 0 0-1.104-.43zm4.191 6.612a.75.75 0 1 0 1.152.96L14 14.96V20h1.5v-5.04l1.174 1.408a.75.75 0 1 0 1.152-.96l-2.346-2.816a.95.95 0 0 0-1.46 0z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='import-from-word' href='{@link features/import-word}' toc>Import from Word</ck:card-title>
		<ck:card-description>
			Turn Word documents into clean HTML with comments and changes.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Media embed

Embed YouTube, Vimeo, and other media by pasting a URL or from the toolbar, and resize and style the embeds. Read about {@link features/media-embed media embed}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 20" fill="currentColor" aria-hidden="true"><path d="M1.587 1.5c-.612 0-.601-.029-.601.551v14.84c0 .59-.01.559.591.559h18.846c.602 0 .591.03.591-.56V2.052c0-.58.01-.55-.591-.55H1.587Zm.701.971h1.003v1H2.288zm16.448 0h1.003v1h-1.003zm-14.24 1h13.008v12H4.467zm-2.208 1h1.003v1H2.288zm16.448 0h1.003v1h-1.003zm-16.448 2h1.003v1H2.288zm16.448 0h1.003v1h-1.003zm-16.448 2h1.003v1H2.288zm16.448 0h1.003v1h-1.003zm-16.448 2h1.003v1H2.288zm16.448 0h1.003v1h-1.003zm-16.448 2h1.003l-.029 1h-.974zm16.448 0h1.003v1h-1.003zm-16.448 2h.974v1h-.974zm16.448 0h1.003v1h-1.003z"/><path d="M8.374 6.648a.4.4 0 0 1 .395-.4.4.4 0 0 1 .2.049l5.148 2.824a.4.4 0 0 1 0 .7l-5.148 2.824a.403.403 0 0 1-.595-.35z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='media-embed-feature' href='{@link features/media-embed}' toc>Media embed</ck:card-title>
		<ck:card-description>
			Embed media with the toolbar button or by pasting a URL.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2.5 16.5v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zM1 15v1H0v-1zm19 0v1h-1v-1zM1 13v1H0v-1zm19 0v1h-1v-1zM1 11v1H0v-1zm19 0v1h-1v-1zM1 9v1H0V9zm19 0v1h-1V9zM1 7v1H0V7zm19 0v1h-1V7zM1 5v1H0V5zm19 0v1h-1V5zm0-2v1h-1V3zM1 3v1H0V3zm13.5-1.5v1h-1v-1zm2 0v1h-1v-1zm2 0v1h-1v-1zm-8 0v1h-1v-1zm-2 0v1h-1v-1zm-2 0v1h-1v-1zm-2 0v1h-1v-1zm8 0v1h-1v-1zm-10 0v1h-1v-1z"/><path d="M10 7.5H2a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2M10 9a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-.5.5H2a.5.5 0 0 1-.5-.5v-6A.5.5 0 0 1 2 9z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='media-embed-resize' href='{@link features/media-embed-resize}' toc>Media embed resize</ck:card-title>
		<ck:card-description>
			Change the width of media embeds.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 3h16v1.5H2zm0 12h16v1.5H2z" opacity=".5"/><path d="M15.003 7v5.5a1 1 0 0 1-1 1H5.996a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h8.007a1 1 0 0 1 1 1m-1.506.5H6.5V12h6.997z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='media-embed-styles' href='{@link features/media-embed-styles}' toc>Media embed styles</ck:card-title>
		<ck:card-description>
			Apply alignments and custom styles to media embeds.
		</ck:card-description>
	</ck:card>
</ck:columns>

## Page management

Lay out, organize, and navigate long documents with pages, an outline, and a table of contents.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2.474 19.467a1.88 1.88 0 0 1-1.882-1.881V4.415a1.88 1.88 0 0 1 1.882-1.882h15.053a1.88 1.88 0 0 1 1.881 1.882v13.17a1.88 1.88 0 0 1-1.881 1.882zm5.645-1.41h9.408a.47.47 0 0 0 .47-.471V4.415a.47.47 0 0 0-.47-.47H8.119zM6.707 3.943H2.474a.47.47 0 0 0-.47.47v13.172a.47.47 0 0 0 .47.47h4.233z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='document-outline' href='{@link features/document-outline}' toc>Document outline</ck:card-title>
		<ck:card-description>
			List document headings in a sidebar for navigation.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 56 18" fill="currentColor" aria-hidden="true"><path d="m12.527 14.733-.514.022-.057-.057-.058-.058.006-2.44.007-2.44-.834-.023-.833-.022.023-.406.024-.405.536-.1.536-.098.25-.145.25-.145.17-.429.172-.428.399-.024.398-.023v7.08l.02.059.02.059zm17.894.016h-.457l.043-.138.043-.137.635-2.004.636-2.004.437-1.375.436-1.375.055-.196.054-.197.38-.024.378-.024.07.069.07.07-1.162 3.667-1.16 3.667zm11.733 0h-.55V9.72h-1.65v-.864h.385l.4-.086.398-.086.233-.195.232-.196.138-.386.137-.387h.827v7.229zm6.404 0h-.51V13.02h-3.143v-1.01l1.044-1.44 1.045-1.44.59-.824.592-.825h.854l.02 2.298.021 2.298h1.02v.943H49.07v1.729zM47 12.06l1.008-.022.022-1.4.021-1.401-.07.044-.07.043-.901 1.279-.901 1.278-.058.1-.059.101zM12.256 22.893l-10.53.01-.157-.038-.157-.038-.255-.12L.9 22.59v-.19l.228-.218.228-.218.16.086.16.085h20.922l.16-.085.16-.086.228.218.227.218v.189l-.294.146-.295.147z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='pagination' href='{@link features/pagination}' toc>Pagination</ck:card-title>
		<ck:card-description>
			Show where pages begin and end for print or export.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 19a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8.022a6.5 6.5 0 0 0-1.5-.709V2a.5.5 0 0 0-.5-.5H3a.5.5 0 0 0-.5.5v15a.5.5 0 0 0 .5.5h6.313c.173.534.412 1.037.709 1.5z"/><path d="M9.174 14a6.5 6.5 0 0 0-.155 1H6v-1zm.848-2a6.5 6.5 0 0 0-.524 1H4v-1zm2.012-2c-.448.283-.86.62-1.224 1H6v-1zM12 4v1H4V4zm2 3V6H6v1zm1 2V8H7v1z"/><path d="M20 15.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0M15.5 13a.5.5 0 0 0-.5.5V15h-1.5a.5.5 0 0 0 0 1H15v1.5a.5.5 0 0 0 1 0V16h1.5a.5.5 0 0 0 0-1H16v-1.5a.5.5 0 0 0-.5-.5" clip-rule="evenodd"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='table-of-contents' href='{@link features/table-of-contents}' toc>Table of contents</ck:card-title>
		<ck:card-description>
			Insert a linked table of contents that updates live.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Page utilities

Structure and print documents with page breaks, a separate document title field, and a content minimap for navigating long documents.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h11v16H4z"/><path d="M18 4h2v16h-2"/><path d="M7 8h5M7 11h5M7 14h3"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='content-minimap' href='{@link features/minimap}' toc>Content minimap</ck:card-title>
		<ck:card-description>
			Navigate long documents quickly with a bird's-eye view of the content.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M2.75 1.701a.95.95 0 0 1 .95-.95h7.61l5.94 5.94V18.3a.95.95 0 0 1-.95.95H3.7a.95.95 0 0 1-.95-.95zm1.5.55v15.5h11.5v-10H11.2a.95.95 0 0 1-.95-.95v-4.55zm7.5 1.06 2.94 2.94h-2.94z" clip-rule="evenodd"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='document-title' href='{@link features/title}' toc>Document title</ck:card-title>
		<ck:card-description>
			Set and edit the document title in the editor.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3.598.687h1.5v5h-1.5zm14.5 0h1.5v5h-1.5z"/><path d="M19.598 4.187v1.5h-16v-1.5zm-16 14.569h1.5v-5h-1.5zm14.5 0h1.5v-5h-1.5z"/><path d="M19.598 15.256v-1.5h-16v1.5zM5.081 9h6v2h-6zm8 0h6v2h-6zm-9.483 1L0 12.5v-5z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='page-break' href='{@link features/page-break}' toc>Page break</ck:card-title>
		<ck:card-description>
			Insert manual page breaks for print layout.
		</ck:card-description>
	</ck:card>
</ck:columns>

## Productivity

Save time with shortcuts, templates, automation, and smarter pasting from other apps.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5.789 3 0 17h1.664l1.664-4.027h6.797l.227.548c.046-.172.112-.352.209-.545.217-.436.556-.609.898-.798L7.664 3H5.79Zm.938 1.758 2.777 6.715H3.949zM15.956 7.5c-1.584-.02-3.226.824-3.843 2.882l1.495.106c.904-2.082 4.594-2.13 4.375.534-3.245 1.024-4.838.117-6.082 2.62-.208.418-.17 1.57.54 2.397s2.014 1.149 3.409.85 2.24-1.386 2.24-1.386L18.205 17h1.493l-.059-1.72-.056-5.274C19.51 8.612 17.75 7.524 15.956 7.5m2.027 4.696s.641 2.453-1.528 3.27c-3.376 1.269-4.188-2.141-1.775-2.638 1.704-.352 1.873-.25 3.303-.632"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='case-change' href='{@link features/case-change}' toc>Case change</ck:card-title>
		<ck:card-description>
			Switch text between uppercase, lowercase, and title case.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M8.5 8.25a1.25 1.25 0 1 1-2.499.001A1.25 1.25 0 0 1 8.5 8.25m5.5 0a1.25 1.25 0 1 1-2.499.001A1.25 1.25 0 0 1 14 8.25m-6.873 3.838a.75.75 0 1 0-1.254.824C6.88 14.444 8.423 15.25 10 15.25c1.578 0 3.12-.805 4.127-2.338a.75.75 0 0 0-1.254-.824C12.13 13.221 11.048 13.75 10 13.75c-1.047 0-2.13-.529-2.873-1.662" clip-rule="evenodd"/><path d="M10 19a9 9 0 1 0 0-18 9 9 0 0 0 0 18m0-1.5a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='emoji' href='{@link features/emoji}' toc>Emoji</ck:card-title>
		<ck:card-description>
			Insert emojis from the toolbar or while typing.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m12.87 13.786 1.532-1.286 3.857 4.596a1 1 0 1 1-1.532 1.286z"/><path d="M16.004 8.5a6.5 6.5 0 0 1-9.216 5.905c-1.154-.53-.863-1.415-.663-1.615.194-.194.564-.592 1.635-.141a4.5 4.5 0 0 0 5.89-5.904l-.104-.227 1.332-1.331c.045-.046.196-.041.224.007a6.47 6.47 0 0 1 .902 3.306m-3.4-5.715c.562.305.742 1.106.354 1.494s-.995.414-1.476.178a4.5 4.5 0 0 0-6.086 5.882l.114.236-1.348 1.349c-.038.037-.17.022-.198-.023a6.5 6.5 0 0 1 5.54-9.9 6.5 6.5 0 0 1 3.1.784"/><path d="M4.001 11.93.948 8.877a.2.2 0 0 1 .141-.341h6.106a.2.2 0 0 1 .141.341L4.283 11.93a.2.2 0 0 1-.282 0m11.083-6.789 3.053 3.053a.2.2 0 0 1-.14.342H11.89a.2.2 0 0 1-.14-.342l3.052-3.053a.2.2 0 0 1 .282 0"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='find-and-replace' href='{@link features/find-and-replace}' toc>Find and replace</ck:card-title>
		<ck:card-description>
			Search for text and replace it.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M16 3.25a1.5 1.5 0 0 1 1.5 1.5v1.7a2.25 2.25 0 0 1-1.932 2.226l-4.424.632a.75.75 0 0 0-.644.743V11a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1v-.95a2.25 2.25 0 0 1 1.932-2.226l4.424-.632A.75.75 0 0 0 16 6.449z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='format-painter' href='{@link features/format-painter}' toc>Format painter</ck:card-title>
		<ck:card-description>
			Copy formatting from one fragment to others.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M11.5 5.75a.75.75 0 0 1 0-1.5H15a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V6.81l-2.72 2.72a.75.75 0 0 1-1.06-1.06l2.72-2.72zm-1.97 4.72a.75.75 0 0 1 0 1.06l-2.72 2.72H8.5a.75.75 0 0 1 0 1.5H5a.75.75 0 0 1-.75-.75v-3.5a.75.75 0 0 1 1.5 0v1.69l2.72-2.72a.75.75 0 0 1 1.06 0"/><path d="M2 0h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2m16 1.5H2a.5.5 0 0 0-.5.5v16a.5.5 0 0 0 .5.5h16a.5.5 0 0 0 .5-.5V2a.5.5 0 0 0-.5-.5"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='fullscreen-mode' href='{@link features/fullscreen}' toc>Fullscreen mode</ck:card-title>
		<ck:card-description>
			Expand the editor to the whole browser viewport.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h18v10H3z"/><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01"/><path d="M8 14h8"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='keyboard-shortcuts' href='{@link features/accessibility#keyboard-shortcuts}' toc>Keyboard shortcuts</ck:card-title>
		<ck:card-description>
			Work without a mouse, with shortcuts listed in a built-in help dialog.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M19.006 2.998c.406 0 .742.282.795.648l.008.102v.861c0 .414-.36.75-.803.75-.407 0-.743-.282-.796-.648l-.008-.102v-.112H9.967l-4.07 11.486c-.22.622-1.108.687-1.448.156l-.057-.107-2.066-4.498H.803c-.407 0-.742-.282-.796-.648L0 10.784c0-.38.302-.693.694-.743l.11-.007h2.061c.286 0 .546.14.69.365l.053.1 1.445 3.09L8.625 3.512a.791.791 0 0 1 .649-.507l.113-.007h9.619zm-2.382 5.2a.75.75 0 0 1 1.05 1.048l-.073.084-2.444 2.444 2.444 2.443a.75.75 0 0 1-.977 1.133l-.084-.072-2.443-2.443-2.444 2.443-.084.072a.75.75 0 0 1-1.05-1.049l.073-.084 2.444-2.443-2.444-2.444a.75.75 0 0 1 .977-1.133l.084.073 2.444 2.443L16.54 8.27l.084-.073z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='math-and-chemical-equations' href='{@link features/math-and-chemical-equations}' toc>Math and chemical equations</ck:card-title>
		<ck:card-description>
			Build equations from a palette, or paste LaTeX, MathML, or Word equations.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6H6l6 6-6 6h12"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='math-type' href='{@link features/math-equations}' toc>MathType</ck:card-title>
		<ck:card-description>
			Add formatted math equations and chemical formulas.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="10" cy="9.8" r="1.5"/><path d="M13.25 2.75V2h.035a6 6 0 0 1 .363.014c.21.013.517.041.785.109.397.1.738.281 1.007.55s.429.587.524.907c.182.608.15 1.314.108 1.913l-.03.408c-.038.487-.073.93-.053 1.353.026.527.136.879.333 1.112.223.263.494.428.72.528a2 2 0 0 0 .335.117l.01.002.613.109v.628h-2.402a3.3 3.3 0 0 1-.42-.415c-.509-.601-.655-1.345-.687-2.009-.025-.527.02-1.094.059-1.592l.026-.347c.044-.621.044-1.067-.049-1.377a.63.63 0 0 0-.148-.276.64.64 0 0 0-.313-.157 3 3 0 0 0-.512-.066 6 6 0 0 0-.286-.01h-.016L13.25 3.5h-.75V2h.75z"/><path d="M13.25 16.75v.75h.035a7 7 0 0 0 .363-.014 4.6 4.6 0 0 0 .785-.109c.397-.1.738-.28 1.007-.55.268-.269.429-.587.524-.907.182-.608.15-1.314.108-1.912l-.03-.41c-.038-.486-.073-.93-.053-1.352.026-.527.136-.879.333-1.112.223-.263.494-.428.72-.528a2 2 0 0 1 .335-.117l.01-.002.613-.109V9.75h-2.402a3.3 3.3 0 0 0-.42.416c-.509.6-.655 1.344-.687 2.008-.025.527.02 1.095.059 1.592l.026.347c.044.621.044 1.067-.049 1.378a.63.63 0 0 1-.148.275.64.64 0 0 1-.313.157 3 3 0 0 1-.512.066 6 6 0 0 1-.286.01l-.016.001H12.5v1.5h.75zm-6.5-14V2h-.035a6 6 0 0 0-.363.014 4.6 4.6 0 0 0-.785.109 2.13 2.13 0 0 0-1.008.55 2.1 2.1 0 0 0-.524.907c-.181.608-.15 1.314-.108 1.913l.031.408c.038.487.073.93.052 1.353-.025.527-.136.879-.333 1.112a2 2 0 0 1-.718.528 2 2 0 0 1-.337.117l-.01.002L2 9.122v.628h2.402a3.3 3.3 0 0 0 .42-.415c.509-.601.654-1.345.686-2.009.026-.527-.019-1.094-.058-1.592q-.015-.18-.026-.347c-.044-.621-.044-1.067.048-1.377a.63.63 0 0 1 .149-.276.64.64 0 0 1 .312-.157c.13-.032.323-.054.513-.066a6 6 0 0 1 .286-.01h.015L6.75 3.5h.75V2h-.75zm0 14v.75h-.035a7 7 0 0 1-.363-.014 4.6 4.6 0 0 1-.785-.109 2.13 2.13 0 0 1-1.008-.55 2.1 2.1 0 0 1-.524-.907c-.181-.608-.15-1.314-.108-1.912l.031-.41c.038-.486.073-.93.052-1.352-.025-.527-.136-.879-.333-1.112a2 2 0 0 0-.718-.528 2 2 0 0 0-.337-.117l-.01-.002L2 10.378V9.75h2.402q.218.178.42.416c.509.6.654 1.344.686 2.008.026.527-.019 1.095-.058 1.592q-.015.18-.026.347c-.044.621-.044 1.067.048 1.378a.63.63 0 0 0 .149.275.64.64 0 0 0 .312.157c.13.032.323.054.513.066a6 6 0 0 0 .286.01l.015.001H7.5v1.5h-.75z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='merge-fields' href='{@link features/merge-fields}' toc>Merge fields</ck:card-title>
		<ck:card-description>
			Add placeholders to document and email templates, filled with dynamic values for personalized documents or mass emails.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4z"/><path d="M14 8l-4 8"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='slash-commands' href='{@link features/slash-commands}' toc>Slash commands</ck:card-title>
		<ck:card-description>
			Insert blocks and apply styles from the keyboard with /.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 2.5a7.47 7.47 0 0 1 4.231 1.31 7.27 7.27 0 0 1 2.703 3.454 7.13 7.13 0 0 1 .199 4.353c-.39 1.436-1.475 2.72-2.633 3.677h2.013c0-.226.092-.443.254-.603a.876.876 0 0 1 1.229 0c.163.16.254.377.254.603v.853c0 .209-.078.41-.22.567a.87.87 0 0 1-.547.28l-.101.006h-4.695a.517.517 0 0 1-.516-.518v-1.265c0-.21.128-.398.317-.489a5.6 5.6 0 0 0 2.492-2.371 5.46 5.46 0 0 0 .552-3.693 5.53 5.53 0 0 0-1.955-3.2A5.7 5.7 0 0 0 10 4.206 5.7 5.7 0 0 0 6.419 5.46 5.53 5.53 0 0 0 4.46 8.663a5.46 5.46 0 0 0 .554 3.695 5.6 5.6 0 0 0 2.497 2.37.55.55 0 0 1 .317.49v1.264c0 .286-.23.518-.516.518H2.618a.88.88 0 0 1-.614-.25.85.85 0 0 1-.254-.603v-.853c0-.226.091-.443.254-.603a.876.876 0 0 1 1.228 0c.163.16.255.377.255.603h1.925c-1.158-.958-2.155-2.241-2.545-3.678a7.13 7.13 0 0 1 .199-4.352 7.27 7.27 0 0 1 2.703-3.455A7.5 7.5 0 0 1 10 2.5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='special-characters' href='{@link features/special-characters}' toc>Special characters</ck:card-title>
		<ck:card-description>
			Insert symbols, diacritics, and characters missing from keyboards.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M8 0H3a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2M2.5 2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v15a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5zM13 0h5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2m0 1.5a.5.5 0 0 0-.5.5v5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 .5-.5V2a.5.5 0 0 0-.5-.5zm0 8.5h5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2m0 1.5a.5.5 0 0 0-.5.5v5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 .5-.5v-5a.5.5 0 0 0-.5-.5z" clip-rule="evenodd"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='templates' href='{@link features/template}' toc>Templates</ck:card-title>
		<ck:card-description>
			Insert predefined content structures into documents.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Automation

Speed up writing with Markdown-style autoformatting, automatic links, typographic text transformations, and autosave of the content.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h10M4 12h7M4 17h5"/><path d="M17 11l.9 2.2 2.2.9-2.2.9L17 17.2l-.9-2.2-2.2-.9 2.2-.9z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='autoformatting' href='{@link features/autoformat}' toc>Autoformatting</ck:card-title>
		<ck:card-description>
			Format text as you type with Markdown-like shortcuts, such as `**` for bold.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="m11.077 15 .991-1.416a.75.75 0 1 1 1.229.86l-1.148 1.64a.8.8 0 0 1-.217.206 5.251 5.251 0 0 1-8.503-5.955.7.7 0 0 1 .12-.274l1.147-1.639a.75.75 0 1 1 1.228.86L4.933 10.7l.006.003a3.75 3.75 0 0 0 6.132 4.294zm5.494-5.335a.8.8 0 0 1-.12.274l-1.147 1.639a.75.75 0 1 1-1.228-.86l.86-1.23a3.75 3.75 0 0 0-6.144-4.301l-.86 1.229a.75.75 0 0 1-1.229-.86l1.148-1.64a.8.8 0 0 1 .217-.206 5.251 5.251 0 0 1 8.503 5.955m-4.563-2.532a.75.75 0 0 1 .184 1.045l-3.155 4.505a.75.75 0 1 1-1.229-.86l3.155-4.506a.75.75 0 0 1 1.045-.184"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='autolink' href='{@link features/link#autolink-feature}' toc>Autolink</ck:card-title>
		<ck:card-description>
			Turn typed or pasted URLs and email addresses into links automatically.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h13"/><path d="M14 4l3 3-3 3"/><path d="M20 17H7"/><path d="M10 14l-3 3 3 3"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='automatic-text-transformations' href='{@link features/text-transformation}' toc>Automatic text transformations</ck:card-title>
		<ck:card-description>
			Replace typed fragments automatically, for example (c) with © or 1/2 with ½, and capitalize the first letter of new list items and blocks.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 00.6-7.95A6 6 0 006.3 10 4 4 0 007 18z"/><path d="M9.5 13.5l2 2 3.5-3.5"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='autosave' href='{@link features/autosave}' toc>Autosave</ck:card-title>
		<ck:card-description>
			Save changes automatically as content is modified.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Paste

Paste content from Microsoft Word, Microsoft Excel, and Google Docs with its formatting, paste Markdown as rich text, or paste plain text.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6v3H9z"/><path d="M7 6H5v15h14V6h-2"/><path d="M8 17v-6l2 2 2-2v6"/><path d="M16 11v6"/></svg></ck:card-icon>
			<ck:badge variant='experiment' label='Experimental' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='paste-markdown' href='{@link features/paste-markdown}' toc>Paste Markdown</ck:card-title>
		<ck:card-description>
			Paste Markdown and convert it to rich text on the fly.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6v3H9z"/><path d="M7 6H5v15h14V6h-2"/><path d="M8 11h8M8 14h8M8 17h5"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='paste-from-google-docs' href='{@link features/paste-from-google-docs}' toc>Paste from Google Docs</ck:card-title>
		<ck:card-description>
			Paste from Google Docs with formatting preserved.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6v3H9z"/><path d="M7 6H5v15h14V6h-2"/><path d="M8 11l1.5 6 1.5-4 1.5 4 1.5-6"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='paste-from-office' href='{@link features/paste-from-office}' toc>Paste from Office</ck:card-title>
		<ck:card-description>
			Paste content from Word and Excel with its basic structure and formatting preserved. Also available under GPL.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6v3H9z"/><path d="M7 6H5v15h14V6h-2"/><path d="M8 11l1.5 6 1.5-4 1.5 4 1.5-6"/><path d="M19 1l.5 1.2 1.2.5-1.2.5L19 4.4l-.5-1.2-1.2-.5 1.2-.5z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='enhanced-paste-from-office' href='{@link features/paste-from-office-enhanced}' toc>Enhanced paste from Office</ck:card-title>
		<ck:card-description>
			Keep Word styles, lists, tables, and layouts more faithfully than the basic Paste from Office feature.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6v3H9z"/><path d="M7 6H5v15h14V6h-2"/><path d="M8 11h8M12 11v7"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='paste-plain-text' href='{@link features/paste-plain-text}' toc>Paste plain text</ck:card-title>
		<ck:card-description>
			Strip formatting from pasted text.
		</ck:card-description>
	</ck:card>
</ck:columns>

## Configurations

Adapt the editor to your app: choose an editor type and toolbar, localize the UI, add a placeholder, handle errors, and meet strict security policies.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4z"/><path d="M7 9v6"/><path d="M10 12h7"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='editor-placeholder' href='{@link features/editor-placeholder}' toc>Editor placeholder</ck:card-title>
		<ck:card-description>
			Show placeholder text when the editor is empty.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.5 3 14.5 0 18"/><path d="M12 3c-3 3.5-3 14.5 0 18"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='professionally-translated-language-packs' href='{@link getting-started/setup/ui-language}' toc>Professionally translated language packs</ck:card-title>
		<ck:card-description>
			Localize the editor UI into 38 languages, with built-in right-to-left support.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.9 4.385a1.2 1.2 0 0 0-.44.44h.002l-5.284 9.15a1.2 1.2 0 0 0 1.04 1.8h10.564a1.2 1.2 0 0 0 1.04-1.8l-5.282-9.15a1.2 1.2 0 0 0-1.64-.44m.05 8.363a.3.3 0 0 1 .115-.023h.9a.3.3 0 0 1 .3.3v.9a.3.3 0 0 1-.3.3h-.9a.3.3 0 0 1-.3-.3v-.9a.3.3 0 0 1 .185-.277m-.185-4.723a.3.3 0 0 1 .3-.3h.9a.3.3 0 0 1 .3.3v3.4a.3.3 0 0 1-.3.3h-.9a.3.3 0 0 1-.3-.3z" clip-rule="evenodd"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='error-handling' href='{@link getting-started/setup/error-handling}' toc>Error handling</ck:card-title>
		<ck:card-description>
			Decide what happens when an error escapes the editor.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 1c3.314 0 5.8 2.686 5.8 6v1.9l.303.005c.504.052.897.478.897.995v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8c0-.517.393-.943.897-.995L4.2 8.9V7c0-3.314 2.486-6 5.8-6m0 1.5C7.515 2.5 5.7 4.515 5.7 7v1.9h8.6V7c0-2.485-1.815-4.5-4.3-4.5"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='trusted-types-support' href='{@link getting-started/setup/csp#trusted-types}' toc>Trusted Types support</ck:card-title>
		<ck:card-description>
			Run in applications that enforce Trusted Types.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Editor UI types

Pick the editor type that fits your interface: classic, inline, balloon, balloon block, decoupled (document), or multi-root. Read about {@link getting-started/setup/editor-types editor types}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.999 2H15a1 1 0 0 1 0 2h-1.004v13a1 1 0 1 1-2 0V4H8.999v13a1 1 0 1 1-2 0v-7A4 4 0 0 1 3 6a4 4 0 0 1 3.999-4"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='balloon-block-editor' href='{@link getting-started/setup/editor-types#balloon-editor-and-balloon-block-editor}' toc>Balloon block editor</ck:card-title>
		<ck:card-description>
			Combine the balloon toolbar with a block toolbar that follows the selection.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14v9H10l-4 3v-3H5z"/><path d="M8 8.5h.01M11 8.5h.01M14 8.5h.01"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='balloon-editor' href='{@link getting-started/setup/editor-types#balloon-editor-and-balloon-block-editor}' toc>Balloon editor</ck:card-title>
		<ck:card-description>
			Edit with a toolbar that appears in a balloon next to the selection.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v16H4z"/><path d="M4 9h16"/><path d="M7 6.5h2M11 6.5h2"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='classic-editor' href='{@link getting-started/setup/editor-types#classic-editor}' toc>Classic editor</ck:card-title>
		<ck:card-description>
			Edit content in a box with a fixed toolbar on top, typically inside a form.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M2.75 1.701a.95.95 0 0 1 .95-.95h7.61l5.94 5.94V18.3a.95.95 0 0 1-.95.95H3.7a.95.95 0 0 1-.95-.95zm1.5.55v15.5h11.5v-10H11.2a.95.95 0 0 1-.95-.95v-4.55zm7.5 1.06 2.94 2.94h-2.94z" clip-rule="evenodd"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='decoupled-editor' href='{@link getting-started/setup/editor-types#decoupled-editor-document}' toc>Decoupled editor</ck:card-title>
		<ck:card-description>
			Build document-style editing like Google Docs or Word, with the toolbar placed anywhere.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h16v3H4z"/><path d="M6 15h12M6 19h8"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='inline-editor' href='{@link getting-started/setup/editor-types#inline-editor}' toc>Inline editor</ck:card-title>
		<ck:card-description>
			Edit content in its real place on the page, with a floating toolbar.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='multi-root-editor' href='{@link getting-started/setup/editor-types#multi-root-editor}' toc>Multi-root editor</ck:card-title>
		<ck:card-description>
			Edit several areas, such as a title and a body, with one configuration, toolbar, and undo stack.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Email editing

Create email content that displays correctly in email clients, with a configuration helper and an export with inline styles.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18v12H3z"/><path d="M3 6l9 7 9-7"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='4' heading-id='email-configuration-helper' href='{@link features/email-configuration-helper}' toc>Email configuration helper</ck:card-title>
		<ck:card-description>
			Check your editor setup and log the features or settings that may break in email clients.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Toolbar and menus

Choose how users reach editor features: the classic toolbar, a balloon or block toolbar, contextual toolbars for images and tables, or a menu bar. Read about {@link getting-started/setup/toolbar toolbar configuration}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14v7H10l-4 3v-3H5z"/><path d="M8 8.5h.01M11 8.5h.01M14 8.5h.01"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='balloon-toolbar' href='{@link getting-started/setup/toolbar#balloon-toolbar}' toc>Balloon toolbar</ck:card-title>
		<ck:card-description>
			Show formatting buttons in a balloon over the selected text.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.999 2H15a1 1 0 0 1 0 2h-1.004v13a1 1 0 1 1-2 0V4H8.999v13a1 1 0 1 1-2 0v-7A4 4 0 0 1 3 6a4 4 0 0 1 3.999-4"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='block-toolbar' href='{@link getting-started/setup/toolbar#block-toolbar}' toc>Block toolbar</ck:card-title>
		<ck:card-description>
			Insert and format blocks from a button next to the current block.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18v4H3z"/><path d="M6 8h.01M9 8h.01M12 8h.01"/><path d="M5 14h14M5 18h10"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='classic-toolbar' href='{@link getting-started/setup/toolbar#main-editor-toolbar}' toc>Classic toolbar</ck:card-title>
		<ck:card-description>
			Format, insert, and change content with buttons and dropdowns in a fixed toolbar.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M14.5 10.001a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0m-6 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0m-6 0a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='collapsible-toolbar' href='{@link getting-started/setup/toolbar#extended-toolbar-configuration-format}' toc>Collapsible toolbar</ck:card-title>
		<ck:card-description>
			Group the toolbar items that do not fit under a "Show more items" button.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.66 9.118a.693.693 0 0 1 .956.032l3.65 3.411 2.422-2.238a.695.695 0 0 1 .945 0L17.5 13.6V2.5h-15v11.1zM17.8 1c.652 0 1.2.47 1.2 1.1v14.362c0 .64-.532 1.038-1.184 1.038H2.184C1.532 17.5 1 17.103 1 16.462V2.1C1 1.47 1.537 1 2.2 1zm-5.655 6a2.13 2.13 0 0 1 .157-2.364A2.133 2.133 0 1 1 12.145 7"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='image-contextual-toolbar' href='{@link features/images-overview#image-contextual-toolbar}' toc>Image contextual toolbar</ck:card-title>
		<ck:card-description>
			Edit an image from a configurable toolbar that appears when the image is selected.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v3H3z"/><path d="M5 6.5h3M10 6.5h3M15 6.5h3"/><path d="M5 13h14M5 17h10"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='menu-bar' href='{@link getting-started/setup/menubar}' toc>Menu bar</ck:card-title>
		<ck:card-description>
			Reach every editor feature from menus, so the toolbar can stay simple.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18v4H3z"/><path d="M3 11h18v4H3z"/><path d="M6 7h.01M9 7h.01M6 13h.01M9 13h.01"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='multiline-toolbar' href='{@link getting-started/setup/toolbar#multiline-wrapping-toolbar}' toc>Multiline toolbar</ck:card-title>
		<ck:card-description>
			Spread the toolbar over several lines, so all buttons stay visible.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="9.5" cy="4.5" r="1.5"/><circle cx="9.5" cy="10.5" r="1.5"/><circle cx="9.5" cy="16.5" r="1.5"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='nesting-toolbars-in-dropdowns' href='{@link getting-started/setup/toolbar#grouping-toolbar-items-in-dropdowns-nested-toolbars}' toc>Nesting toolbars in dropdowns</ck:card-title>
		<ck:card-description>
			Group related buttons in dropdowns to save space and organize tools by task.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 5.5v3h4v-3zm0 4v3h4v-3zm0 4v3h4v-3zm5 3h4v-3H8zm5 0h4v-3h-4zm4-4v-3h-4v3zm0-4v-3h-4v3zm1.5 8A1.5 1.5 0 0 1 17 18H3a1.5 1.5 0 0 1-1.5-1.5V3c.222-.863 1.068-1.5 2-1.5h13c.932 0 1.778.637 2 1.5zm-6.5-4v-3H8v3zm0-4v-3H8v3z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='table-contextual-toolbar' href='{@link features/tables#table-contextual-toolbar}' toc>Table contextual toolbar</ck:card-title>
		<ck:card-description>
			Edit columns, rows, cells, and captions from a toolbar that appears when a table is selected.
		</ck:card-description>
	</ck:card>
</ck:columns>

## Compliance

Make content accessible, control who can edit it, mark its language, and check spelling, grammar, and length.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 6.628a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M8.5 9.125a.3.3 0 0 0-.253-.296L5.11 8.327a.75.75 0 1 1 .388-1.449l4.04.716c.267.072.624.08.893.009l4.066-.724a.75.75 0 1 1 .388 1.45l-3.132.5a.3.3 0 0 0-.253.296v1.357a.3.3 0 0 0 .018.102l1.615 4.438a.75.75 0 0 1-1.41.513l-1.35-3.71a.3.3 0 0 0-.281-.197h-.209a.3.3 0 0 0-.282.198l-1.35 3.711a.75.75 0 0 1-1.41-.513l1.64-4.509a.3.3 0 0 0 .019-.103z"/><path d="M10 18.5a8.5 8.5 0 1 1 0-17 8.5 8.5 0 0 1 0 17m0 1.5c5.523 0 10-4.477 10-10S15.523 0 10 0 0 4.477 0 10s4.477 10 10 10" clip-rule="evenodd"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='accessibility-support' href='{@link features/accessibility}' toc>Accessibility support</ck:card-title>
		<ck:card-description>
			Use every feature by keyboard and screen reader (ARIA), with WCAG 2.2 AA and Section 508 conformance in an Accessibility Conformance Report.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M15.5 6.5a3.5 3.5 0 0 1 3.495 3.308L19 10v2a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1v-2l.005-.192A3.5 3.5 0 0 1 15.5 6.5m0 7.5a.5.5 0 0 0-.492.41L15 14.5v2a.5.5 0 0 0 .992.09L16 16.5v-2a.5.5 0 0 0-.5-.5m0-6a2 2 0 0 0-2 2v2h4v-2a2 2 0 0 0-2-2m-9.25 8a.75.75 0 1 1 0 1.5H.75a.75.75 0 1 1 0-1.5zm0-5a.75.75 0 1 1 0 1.5H.75a.75.75 0 1 1 0-1.5zm3-5a.75.75 0 0 1 0 1.5H.75a.75.75 0 0 1 0-1.5zm6-5a.75.75 0 1 1 0 1.5H.75a.75.75 0 0 1 0-1.5z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='read-only-support' href='{@link features/read-only}' toc>Read-only support</ck:card-title>
		<ck:card-description>
			Lock content from editing while keeping it viewable.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.25 16a.75.75 0 1 1 0 1.5H.75a.75.75 0 1 1 0-1.5zm0-5a.75.75 0 1 1 0 1.5H.75a.75.75 0 1 1 0-1.5zm3-5a.75.75 0 0 1 0 1.5H.75a.75.75 0 0 1 0-1.5zm6-5a.75.75 0 1 1 0 1.5H.75a.75.75 0 0 1 0-1.5zm.25 5.5a3.5 3.5 0 0 1 3.143 1.959.75.75 0 0 1-1.36.636A2 2 0 0 0 13.5 10v2H19a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1v-2l.005-.192A3.5 3.5 0 0 1 15.5 6.5m0 7.5a.5.5 0 0 0-.492.41L15 14.5v2a.5.5 0 0 0 .992.09L16 16.5v-2a.5.5 0 0 0-.5-.5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='restricted-editing' href='{@link features/restricted-editing}' toc>Restricted editing</ck:card-title>
		<ck:card-description>
			Mark editable parts while the rest stays protected.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 3 2.5 15 0 18"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='text-part-language' href='{@link features/language}' toc>Text Part Language</ck:card-title>
		<ck:card-description>
			Set the language of individual text fragments.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h8M4 18h5"/><path d="M15 12h5M15 18h5"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='word-and-character-counter' href='{@link features/word-count}' toc>Word and character counter</ck:card-title>
		<ck:card-description>
			Track words and characters in real time.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16l3-10 3 10"/><path d="M5 13h4"/><path d="M12 15l2 2 6-6"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='wproofreader' href='{@link features/spelling-and-grammar-checking}' toc>WProofreader</ck:card-title>
		<ck:card-description>
			Check spelling and grammar as you type in over 80 languages.
		</ck:card-description>
	</ck:card>
</ck:columns>

## Customization

Change the look of the editor with themes, and build your own interface with the UI library and its components.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10.209 18.717A8.5 8.5 0 1 1 18.686 9.6h-.008l.002.12a3 3 0 0 1-2.866 2.997h-.268l-.046-.002v.002h-4.791a2 2 0 1 0 0 4 1 1 0 1 1-.128 1.992 9 9 0 0 1-.372.008m-3.918-7.01a1.25 1.25 0 1 0-2.415-.648 1.25 1.25 0 0 0 2.415.647ZM5.723 8.18a1.25 1.25 0 1 0 .647-2.414 1.25 1.25 0 0 0-.647 2.414M9.76 6.155a1.25 1.25 0 1 0 .647-2.415 1.25 1.25 0 0 0-.647 2.415m4.028 1.759a1.25 1.25 0 1 0 .647-2.415 1.25 1.25 0 0 0-.647 2.415"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='themes' href='{@link framework/theme-customization}' toc>Themes</ck:card-title>
		<ck:card-description>
			Change the editor colors, fonts, and spacing with CSS variables to match your design.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h8v7H3z"/><path d="M13 4h8v4h-8z"/><path d="M13 11h8v9h-8z"/><path d="M3 14h8v6H3z"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='ui-library' href='{@link framework/architecture/ui-library}' toc>UI Library</ck:card-title>
		<ck:card-description>
			Build a custom editor UI from base classes and helpers for buttons, dropdowns, and other components.
		</ck:card-description>
	</ck:card>
</ck:columns>

### Editor SDK

Build and debug custom plugins with the CKEditor&nbsp;5 framework and inspector, and use Cloud Services from your backend through REST APIs. Read the {@link framework/index framework documentation}.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><g fill-rule="evenodd" clip-rule="evenodd"><path d="M1 .95A.95.95 0 0 1 1.95 0h7.61l5.94 5.94v3.249A6 6 0 0 0 14 9V7H9.45a.95.95 0 0 1-.95-.95V1.5h-6V17h5.841c.191.54.457 1.044.785 1.5H1.95a.95.95 0 0 1-.95-.95zm9 1.61 2.94 2.94H10z"/><path d="M12.895 17.79c.805 0 1.553-.243 2.173-.661l2.653 2.653a.75.75 0 0 0 1.06-1.061l-2.652-2.653a3.895 3.895 0 1 0-3.233 1.722m0-1.6a2.295 2.295 0 1 1 0-4.59 2.295 2.295 0 0 1 0 4.59"/></g></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='ckeditor-5-inspector' href='{@link framework/development-tools/inspector}' toc>CKEditor 5 inspector</ck:card-title>
		<ck:card-description>
			Debug the editor model, view, and commands in a browser panel.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M20 10.001c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10 10 4.477 10 10m-9.662 8.493a9 9 0 0 1-.676 0c-.838-1.316-1.492-2.931-1.877-4.743h4.43c-.385 1.812-1.039 3.427-1.877 4.743m1.815-.268c.671-1.327 1.184-2.84 1.497-4.475h3.98a8.52 8.52 0 0 1-5.477 4.475m6.046-5.975a8.5 8.5 0 0 0 .301-2.25 8.5 8.5 0 0 0-.301-2.25h-4.323a20.3 20.3 0 0 1 0 4.5zm-.569-6a8.52 8.52 0 0 0-5.477-4.475c.671 1.327 1.184 2.84 1.497 4.475zm-7.292-4.743c.838 1.316 1.492 2.93 1.877 4.743h-4.43c.385-1.812 1.039-3.427 1.877-4.743a9 9 0 0 1 .676 0m-2.49.268c-.672 1.327-1.185 2.84-1.498 4.475H2.37a8.52 8.52 0 0 1 5.477-4.475M1.8 7.751a8.5 8.5 0 0 0-.301 2.25c0 .779.105 1.533.301 2.25h4.323a20.3 20.3 0 0 1 0-4.5zm.569 6a8.52 8.52 0 0 0 5.477 4.475c-.671-1.327-1.184-2.84-1.497-4.475zm10.095-1.5h-4.93a18.5 18.5 0 0 1 0-4.5h4.93a18.5 18.5 0 0 1 0 4.5" clip-rule="evenodd"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='4' heading-id='cloud-services-rest-api' href='https://ckeditor.com/docs/cs/latest/developer-resources/apis/overview.html' toc>Cloud Services REST API</ck:card-title>
		<ck:card-description>
			Access documents, comments, and other collaboration data from your backend through REST APIs.
		</ck:card-description>
	</ck:card>
</ck:columns>

## File management

Upload images and files to your server or a cloud service, and manage them in a file manager.

<ck:columns number='3' tablet-number='2' gap='var(--spacing-3)'>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16v12H4z"/><path d="M8 10l-2 2 2 2M16 10l2 2-2 2"/><path d="M13 9l-2 6"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='base64-upload-adapter' href='{@link features/base64-upload-adapter}' toc>Base64 Upload Adapter</ck:card-title>
		<ck:card-description>
			Store images as Base64 strings in the output.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M1.201 1c-.662 0-1.2.47-1.2 1.1v14.248c0 .64.533 1.152 1.185 1.152h6.623v-7.236L6.617 9.15a.694.694 0 0 0-.957-.033L1.602 13.55V2.553l14.798.003V9.7H18V2.1c0-.63-.547-1.1-1.2-1.1zm11.723 2.805a2.1 2.1 0 0 0-1.621.832 2.127 2.127 0 0 0 1.136 3.357 2.13 2.13 0 0 0 2.611-1.506 2.13 2.13 0 0 0-.76-2.244 2.13 2.13 0 0 0-1.366-.44Z"/><path d="M19.898 12.369v6.187a.844.844 0 0 1-.844.844h-8.719a.844.844 0 0 1-.843-.844v-7.312a.844.844 0 0 1 .843-.844h2.531a.84.84 0 0 1 .597.248l.838.852h4.75c.223 0 .441.114.6.272a.84.84 0 0 1 .247.597m-1.52.654-4.377.02-1.1-1.143H11v6h7.4l-.023-4.877Z" clip-rule="evenodd"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='ckbox' href='{@link features/ckbox}' toc>CKBox</ck:card-title>
		<ck:card-description>
			Upload, store, edit, and organize images and files, with permissions, workspaces, and CDN delivery. Runs as SaaS or on-premises.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M17.5 9.303V8h-13v8.5h4.341c.191.54.457 1.044.785 1.5H2a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 2 2h4.5a1.5 1.5 0 0 1 1.06.44L9.122 4H16a1.5 1.5 0 0 1 1.5 1.5v1A1.5 1.5 0 0 1 19 8v2.531a6 6 0 0 0-1.5-1.228M16 6.5v-1H8.5l-2-2H2v13h1V8a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M14.5 19.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10M15 14v-2h-1v2h-2v1h2v2h1v-2h2v-1z"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='ckfinder' href='{@link features/ckfinder}' toc>CKFinder</ck:card-title>
		<ck:card-description>
			Insert images and file links from a file manager.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.146 11.22a.75.75 0 0 1 1.061 0l3.677 3.678a.75.75 0 0 1-1.06 1.06l-2.397-2.396v5.689a.75.75 0 0 1-1.5 0v-5.69L3.53 15.959a.75.75 0 0 1-1.06-1.06z"/><path fill-rule="evenodd" d="M17.75 5.94v11.61a.95.95 0 0 1-.95.951h-6.3a.75.75 0 0 1 0-1.5h5.75v-10H11.7a.95.95 0 0 1-.95-.95V1.5h-6v8.66l-1.5 1.5V.95A.95.95 0 0 1 4.2 0h7.61zm-5.5-.439h2.94l-2.94-2.94z" clip-rule="evenodd"/></svg></ck:card-icon>
		</ck:card-header>
		<ck:card-title level='3' heading-id='custom-upload-adapter' href='{@link features/custom-upload-adapter}' toc>Custom Upload Adapter</ck:card-title>
		<ck:card-description>
			Integrate your own file management solution.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.146 11.22a.75.75 0 0 1 1.061 0l3.677 3.678a.75.75 0 0 1-1.06 1.06l-2.397-2.396v5.689a.75.75 0 0 1-1.5 0v-5.69L3.53 15.959a.75.75 0 0 1-1.06-1.06z"/><path fill-rule="evenodd" d="M17.75 5.94v11.61a.95.95 0 0 1-.95.951h-6.3a.75.75 0 0 1 0-1.5h5.75v-10H11.7a.95.95 0 0 1-.95-.95V1.5h-6v8.66l-1.5 1.5V.95A.95.95 0 0 1 4.2 0h7.61zm-5.5-.439h2.94l-2.94-2.94z" clip-rule="evenodd"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='simple-upload-adapter' href='{@link features/simple-upload-adapter}' toc>Simple Upload Adapter</ck:card-title>
		<ck:card-description>
			Upload images to your server with minimal configuration.
		</ck:card-description>
	</ck:card>
	<ck:card variant='feature'>
		<ck:card-header>
			<ck:card-icon><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" fill="currentColor" aria-hidden="true"><path d="M1.801 1.4C1.138 1.4.6 1.87.6 2.5v14.363c0 .64.534 1.037 1.186 1.037h9.494a3 3 0 0 1-.414-.287A3 3 0 0 1 9.81 15.59v-.007a3 3 0 0 1 .693-2.186l.383-.455-.02.018-3.65-3.41a.695.695 0 0 0-.957-.034L2.1 14V2.9h15v5.535a2.97 2.97 0 0 1 1.412.932l.088.105V2.5c0-.63-.547-1.1-1.2-1.1zm11.713 2.803a2.146 2.146 0 0 0-2.049 1.992 2.14 2.14 0 0 0 1.28 2.096 2.13 2.13 0 0 0 2.644-3.11 2.13 2.13 0 0 0-1.875-.978"/><path d="M16.122 19.5a.79.79 0 0 0 .79-.79v-5.373l2.059 2.455a.79.79 0 0 0 1.211-1.015l-3.351-3.995a.79.79 0 0 0-.996-.179.8.8 0 0 0-.299.221l-3.35 3.99a.79.79 0 1 0 1.21 1.017l1.936-2.306v5.185c0 .436.353.79.79.79"/><path d="M16.122 19.5a.79.79 0 0 0 .79-.79v-5.373l2.059 2.455a.79.79 0 0 0 1.211-1.015l-3.351-3.995a.79.79 0 0 0-.996-.179.8.8 0 0 0-.299.221l-3.35 3.99a.79.79 0 1 0 1.21 1.017l1.936-2.306v5.185c0 .436.353.79.79.79"/></svg></ck:card-icon>
			<ck:badge variant='premium' label='Premium' />
		</ck:card-header>
		<ck:card-title level='3' heading-id='uploadcare' href='{@link features/uploadcare}' toc>Uploadcare</ck:card-title>
		<ck:card-description>
			Upload, transform, and deliver files through the Uploadcare cloud and CDN.
		</ck:card-description>
	</ck:card>
</ck:columns>
