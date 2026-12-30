<script lang="ts">
	import { getMessagesContext } from '$conversations/pages/session/contexts/messages-context.svelte';
	import { getPracticeContext } from '$conversations/pages/session/contexts/practice-context.svelte';
	import { getSidepanelContext } from '$conversations/pages/session/contexts/sidepanel-context.svelte';
	import {
		includesPhrase,
		suggestPhrases
	} from '$conversations/pages/session/utils/collect-phrases-to-use';
	import { isWaitingForGap } from '$conversations/pages/session/utils/practice-round';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import WordToIncludeChip from './word-to-include-chip.svelte';

	interface Props {
		/** Message being written: a chip is ticked as soon as the phrase appears in it. */
		draft: string;
		class?: string;
	}

	const { draft, class: className = '' }: Props = $props();

	const messagesContext = getMessagesContext();
	const practice = getPracticeContext();
	const sidepanel = getSidepanelContext();

	const suggested = $derived(suggestPhrases(messagesContext.messages, practice));

	/**
	 * The chips would show the answer beside the gap. All of them go, because a single missing one is
	 * also a clue; a round left behind a closed panel or another tab does not hide them.
	 */
	const isHidden = $derived(
		sidepanel.isOpened &&
			sidepanel.summaryTab === 'practice' &&
			practice.round !== null &&
			isWaitingForGap(practice.round)
	);

	/** Hovering a chip while writing must not take the cursor out of the message field. */
	function keepFocusInMessage(event: Event) {
		if (document.activeElement instanceof HTMLTextAreaElement) event.preventDefault();
	}
</script>

{#if suggested.length > 0}
	<!-- `invisible` keeps the row's height, so the chat does not move, and takes it out of the tab order. -->
	<div
		class={cn(
			'flex w-full min-w-0 shrink-0 items-center gap-2 overflow-x-auto p-1 md:flex-wrap md:overflow-visible',
			isHidden && 'invisible',
			className
		)}
		role="group"
		aria-label={m['features.conversation.session.composer.words.title']()}
		data-testid={E2E_TEST_IDS.session.wordsToInclude}
	>
		<span class="shrink-0 text-xs font-medium text-ink-muted" aria-hidden="true">
			{m['features.conversation.session.composer.words.title']()}
		</span>

		{#each suggested as item (item.phrase)}
			<WordToIncludeChip {item} isIncluded={includesPhrase(draft, item.phrase)} {keepFocusInMessage} />
		{/each}
	</div>
{/if}
