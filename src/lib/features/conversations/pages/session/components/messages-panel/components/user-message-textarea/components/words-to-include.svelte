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
	let scrollEl = $state<HTMLElement | null>(null);
	let showEndFade = $state(false);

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

	const title = $derived(m['features.conversation.session.composer.words.title']());

	function updateScrollFade() {
		const el = scrollEl;
		if (!el || isCollapsed) {
			showEndFade = false;

			return;
		}

		const hasOverflow = el.scrollWidth > el.clientWidth + 1;
		const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1;
		showEndFade = hasOverflow && !atEnd;
	}

	$effect(() => {
		const el = scrollEl;
		const collapsed = isCollapsed;

		if (!el || collapsed) {
			showEndFade = false;

			return;
		}

		updateScrollFade();

		const onScroll = () => updateScrollFade();
		el.addEventListener('scroll', onScroll, { passive: true });
		if (typeof window.ResizeObserver === 'undefined') {
			return () => {
				el.removeEventListener('scroll', onScroll);
			};
		}

		const resizeObserver = new window.ResizeObserver(() => updateScrollFade());
		resizeObserver.observe(el);

		return () => {
			el.removeEventListener('scroll', onScroll);
			resizeObserver.disconnect();
		};
	});

	/** Hovering a chip while writing must not take the cursor out of the message field. */
	function keepFocusInMessage(event: Event) {
		if (document.activeElement instanceof HTMLTextAreaElement) event.preventDefault();
	}
</script>

{#if suggested.length > 0}
	<!-- `invisible` keeps the row's height, so the chat does not move, and takes it out of the tab order. -->
	<div
		class={cn(
			'flex w-full min-w-0 shrink-0 items-center gap-1.5 px-1 py-0.5',
			isCollapsed ? 'h-8' : 'min-h-8',
			isHidden && 'invisible',
			className
		)}
		role="group"
		aria-label={title}
		data-testid={E2E_TEST_IDS.session.wordsToInclude}
		data-collapsed={isCollapsed ? 'true' : 'false'}
	>
		<span
			class="shrink-0 text-xs font-medium text-ink-muted max-sm:max-w-[5.75rem] max-sm:truncate"
			aria-hidden="true"
			title={title}
		>
			{title}
		</span>

		{#if isCollapsed}
			<span class="shrink-0 text-xs tabular-nums text-ink-muted" aria-hidden="true">
				· {suggested.length}
			</span>
			<span class="min-w-0 flex-1" aria-hidden="true"></span>
		{:else}
			<div class="relative min-h-8 min-w-0 flex-1 overflow-hidden">
				<div
					bind:this={scrollEl}
					data-testid={E2E_TEST_IDS.session.wordsToIncludeScroll}
					class={cn(
						'flex h-8 min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain',
						'[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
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

				{#if showEndFade}
					<div
						class="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-canvas from-30% to-transparent"
						aria-hidden="true"
						data-testid={E2E_TEST_IDS.session.wordsToIncludeScrollFade}
					></div>
				{/if}
			</div>
		{/if}

		<IconButton
			icon={isCollapsed ? ChevronDown : ChevronUp}
			type="OUTLINED"
			variant="TEXT"
			class="size-7 shrink-0 border-transparent bg-transparent"
			ariaLabel={toggleLabel}
			ariaExpanded={!isCollapsed}
			tooltip={toggleLabel}
			dataTestId={E2E_TEST_IDS.session.wordsToIncludeToggle}
			onClick={() => {
				isCollapsed = !isCollapsed;
			}}
		/>
	</div>
{/if}