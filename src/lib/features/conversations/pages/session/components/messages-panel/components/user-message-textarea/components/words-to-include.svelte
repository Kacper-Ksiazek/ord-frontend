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
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import { ChevronDown, ChevronUp } from 'lucide-svelte';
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

	let isCollapsed = $state(false);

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

	const toggleLabel = $derived(
		isCollapsed
			? m['features.conversation.session.composer.words.expand']()
			: m['features.conversation.session.composer.words.collapse']()
	);

	/** Hovering a chip while writing must not take the cursor out of the message field. */
	function keepFocusInMessage(event: Event) {
		if (document.activeElement instanceof HTMLTextAreaElement) event.preventDefault();
	}
</script>

{#if suggested.length > 0}
	<!-- `invisible` keeps the row's height, so the chat does not move, and takes it out of the tab order. -->
	<div
		class={cn('flex w-full min-w-0 shrink-0 flex-col gap-1 p-1', isHidden && 'invisible', className)}
		role="group"
		aria-label={m['features.conversation.session.composer.words.title']()}
		data-testid={E2E_TEST_IDS.session.wordsToInclude}
	>
		<div class="flex min-w-0 items-center justify-between gap-2">
			<span class="shrink-0 text-xs font-medium text-ink-muted">
				{m['features.conversation.session.composer.words.title']()}
			</span>

			<IconButton
				icon={isCollapsed ? ChevronDown : ChevronUp}
				type="OUTLINED"
				variant="TEXT"
				class="size-7 shrink-0 border-transparent bg-transparent"
				ariaLabel={toggleLabel}
				ariaExpanded={!isCollapsed}
				tooltip={toggleLabel}
				dataTestId={E2E_TEST_IDS.session.wordsToIncludeToggle}
				onClick={() => (isCollapsed = !isCollapsed)}
			/>
		</div>

		{#if !isCollapsed}
			<div
				data-testid={E2E_TEST_IDS.session.wordsToIncludeScroll}
				class={cn(
					'flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto pb-0.5',
					'[scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5'
				)}
			>
				{#each suggested as item (item.phrase)}
					<WordToIncludeChip
						{item}
						isIncluded={includesPhrase(draft, item.phrase)}
						{keepFocusInMessage}
					/>
				{/each}
			</div>
		{/if}
	</div>
{/if}
