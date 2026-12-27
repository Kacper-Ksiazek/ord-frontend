<script lang="ts">
	import { Popover } from 'bits-ui';
	import { Check } from 'lucide-svelte';
	import {
		PhraseTipCard,
		VocabularyTipCard
	} from '$conversations/pages/session/components/shared/ai-message-learning-tips/cards';
	import { AI_MESSAGE_LEARNING_TIP_ICONS_MAP } from '$conversations/pages/session/constants/ai-message-learning-tips/icons';
	import { getMessagesContext } from '$conversations/pages/session/contexts/messages-context.svelte';
	import { getPracticeContext } from '$conversations/pages/session/contexts/practice-context.svelte';
	import {
		collectPhrasesToUse,
		includesPhrase,
		SUGGESTED_PHRASES_COUNT
	} from '$conversations/pages/session/utils/collect-phrases-to-use';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		/** Message being written: a chip is ticked as soon as the phrase appears in it. */
		draft: string;
		class?: string;
	}

	const { draft, class: className = '' }: Props = $props();

	const messagesContext = getMessagesContext();
	const practice = getPracticeContext();

	const suggested = $derived(
		collectPhrasesToUse(messagesContext.messages, practice.usedPhrases)
			.filter((phrase) => !phrase.isUsed)
			.slice(0, SUGGESTED_PHRASES_COUNT)
	);

	/** Hovering a chip while writing must not take the cursor out of the message field. */
	function keepFocusInMessage(event: Event) {
		if (document.activeElement instanceof HTMLTextAreaElement) event.preventDefault();
	}
</script>

{#if suggested.length > 0}
	<div
		class={cn(
			'flex w-full shrink-0 items-center gap-2 overflow-x-auto p-1 md:flex-wrap md:overflow-visible',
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
			{@const isIncluded = includesPhrase(draft, item.phrase)}
			{@const Icon = isIncluded ? Check : AI_MESSAGE_LEARNING_TIP_ICONS_MAP[item.type]}

			<Popover.Root>
				<Popover.Trigger
					openOnHover
					openDelay={150}
					closeDelay={120}
					class={cn(
						'inline-flex h-8 max-w-64 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-sm font-medium text-ink transition-colors',
						isIncluded
							? 'border-transparent bg-score-perfect-soft'
							: 'border-line bg-surface hover:bg-accent-soft'
					)}
					data-testid={E2E_TEST_IDS.session.wordToInclude}
					onmousedown={(event) => event.preventDefault()}
				>
					<Icon class="size-3.5 shrink-0" aria-hidden="true" />
					<span class="truncate">{item.phrase}</span>
					{#if isIncluded}
						<span class="sr-only">
							{m['features.conversation.session.composer.words.included']()}
						</span>
					{/if}
				</Popover.Trigger>

				<Popover.Portal>
					<Popover.Content
						class="overlay-surface z-50 w-[min(28rem,calc(100vw-2rem))] p-3"
						side="top"
						align="start"
						collisionPadding={12}
						sideOffset={8}
						onOpenAutoFocus={keepFocusInMessage}
						onCloseAutoFocus={keepFocusInMessage}
					>
						{#if item.type === 'PHRASES'}
							<PhraseTipCard tip={item.tip} isExpandable={false} />
						{:else}
							<VocabularyTipCard tip={item.tip} isExpandable={false} />
						{/if}
					</Popover.Content>
				</Popover.Portal>
			</Popover.Root>
		{/each}
	</div>
{/if}
