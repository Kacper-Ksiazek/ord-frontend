<script lang="ts">
	import WordsToInclude from './words-to-include.svelte';
	import { createMessagesContext } from '$conversations/pages/session/contexts/messages-context.svelte';
	import { createPracticeContext } from '$conversations/pages/session/contexts/practice-context.svelte';
	import { createSidepanelContext } from '$conversations/pages/session/contexts/sidepanel-context.svelte';
	import {
		createHighlightPopoverCoordinator,
		setHighlightPopoverContext
	} from '$conversations/pages/session/contexts/highlight-popover-context.svelte';
	import { MOCK_INLINE_LAYOUT_CONVERSATION } from '$conversations/testing/mock-inline-layout-conversation';

	interface Props {
		maxWidthPx: number;
	}

	const { maxWidthPx }: Props = $props();

	createMessagesContext(MOCK_INLINE_LAYOUT_CONVERSATION);
	createPracticeContext();
	createSidepanelContext();
	setHighlightPopoverContext(createHighlightPopoverCoordinator());
</script>

<div
	class="border border-line bg-surface p-2"
	style:max-width="{maxWidthPx}px"
	data-testid="words-chips-story-container"
>
	<WordsToInclude draft="" />
</div>
