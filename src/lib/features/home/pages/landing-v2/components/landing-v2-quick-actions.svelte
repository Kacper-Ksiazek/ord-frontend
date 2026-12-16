<script lang="ts">
	import { BookOpen, CirclePlus, Gamepad2, MessageSquarePlus, Sparkles } from 'lucide-svelte';
	import { CaptureWordsPopover } from '$words';
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		wordsTotal: number | null;
	}

	let { wordsTotal }: Props = $props();

	/** Route of the AI explainer page (ships with feat/explain-page). */
	const EXPLAIN_HREF = '/explain';

	const baseClass =
		'inline-flex h-10 min-w-0 items-center justify-center gap-2 rounded-full border px-3 text-sm font-medium whitespace-nowrap transition-colors sm:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:ring-offset-2 focus-visible:ring-offset-surface';
	const primaryClass = 'border-ink bg-ink text-canvas hover:bg-ink/90';
	const secondaryClass = 'border-line bg-surface text-ink hover:border-ink/25 hover:bg-accent-soft';
	const iconClass = 'size-4 shrink-0';
</script>

<!-- Phones: a 2-column grid with the primary action on its own row; wider screens: one wrapping row. -->
<nav
	class="mx-auto grid w-full max-w-sm grid-cols-2 gap-2 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center"
	aria-label={m['features.home.landing-v2.quick_actions_label']()}
	data-testid={E2E_TEST_IDS.landingV2.quickActions}
>
	<a
		href="/conversations/create"
		class={cn(baseClass, primaryClass, 'col-span-2')}
		data-testid={E2E_TEST_IDS.landingV2.actionNewConversation}
	>
		<MessageSquarePlus class={iconClass} aria-hidden="true" />
		{m['features.home.landing-v2.actions.new_conversation_title']()}
	</a>

	<a href={EXPLAIN_HREF} class={cn(baseClass, secondaryClass)}>
		<Sparkles class={cn(iconClass, 'text-accent')} aria-hidden="true" />
		<span class="sm:hidden">{m['features.home.landing-v2.actions_extra.explain_title_short']()}</span>
		<span class="hidden sm:inline">{m['features.home.landing-v2.actions_extra.explain_title']()}</span
		>
	</a>

	<CaptureWordsPopover isSidebarExpanded={false}>
		{#snippet trigger({ open })}
			<button
				type="button"
				class={cn(baseClass, secondaryClass)}
				data-testid={E2E_TEST_IDS.landingV2.actionAddWords}
				onclick={open}
			>
				<CirclePlus class={cn(iconClass, 'text-ink-muted')} aria-hidden="true" />
				{m['features.home.landing-v2.actions.add_words_title']()}
			</button>
		{/snippet}
	</CaptureWordsPopover>

	<a
		href="/words"
		class={cn(baseClass, secondaryClass)}
		data-testid={E2E_TEST_IDS.landingV2.actionWordsList}
	>
		<BookOpen class={cn(iconClass, 'text-ink-muted')} aria-hidden="true" />
		{m['features.home.landing-v2.actions.words_list_title']()}
		{#if wordsTotal !== null}
			<span class="text-ink-muted tabular-nums">{wordsTotal}</span>
		{/if}
	</a>

	<span
		class={cn(baseClass, 'cursor-not-allowed border-dashed border-line text-ink-muted')}
		aria-disabled="true"
		title={m['features.home.landing-v2.actions_extra.games_soon_hint']()}
	>
		<Gamepad2 class={iconClass} aria-hidden="true" />
		{m['features.home.landing-v2.actions_extra.games_title']()}
		<span
			class="rounded-full bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-ink-body uppercase"
		>
			{m['features.home.landing-v2.actions_extra.soon']()}
		</span>
	</span>
</nav>
