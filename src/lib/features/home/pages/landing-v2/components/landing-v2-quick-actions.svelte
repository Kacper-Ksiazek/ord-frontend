<script lang="ts">
	import { BookOpen, CirclePlus, Gamepad2, MessageSquarePlus, Sparkles } from 'lucide-svelte';
	import { CaptureWordsPopover } from '$words';
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { Pill } from '$lib/components/data-display';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		wordsTotal: number | null;
	}

	let { wordsTotal }: Props = $props();

	/** Route of the AI explainer page (ships with feat/explain-page). */
	const EXPLAIN_HREF = '/explain';

	const iconClass = 'size-4 shrink-0';
</script>

<!-- Phones: a 2-column grid with the primary action on its own row; wider screens: one wrapping row. -->
<nav
	class="mx-auto grid w-full max-w-sm grid-cols-2 gap-2 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center"
	aria-label={m['features.home.landing-v2.quick_actions_label']()}
	data-testid={E2E_TEST_IDS.landingV2.quickActions}
>
	<Button
		href="/conversations/create"
		class="col-span-2 min-w-0 px-3 sm:px-4"
		dataTestId={E2E_TEST_IDS.landingV2.actionNewConversation}
	>
		<MessageSquarePlus class={iconClass} aria-hidden="true" />
		{m['features.home.landing-v2.actions.new_conversation_title']()}
	</Button>

	<Button href={EXPLAIN_HREF} type="OUTLINED" variant="TEXT" class="min-w-0 px-3 sm:px-4">
		<Sparkles class={cn(iconClass, 'text-accent')} aria-hidden="true" />
		<span class="sm:hidden">{m['features.home.landing-v2.actions_extra.explain_title_short']()}</span>
		<span class="hidden sm:inline">{m['features.home.landing-v2.actions_extra.explain_title']()}</span
		>
	</Button>

	<CaptureWordsPopover isSidebarExpanded={false}>
		{#snippet trigger({ open })}
			<Button
				type="OUTLINED"
				variant="TEXT"
				class="min-w-0 px-3 sm:px-4"
				dataTestId={E2E_TEST_IDS.landingV2.actionAddWords}
				onClick={open}
			>
				<CirclePlus class={cn(iconClass, 'text-ink-muted')} aria-hidden="true" />
				{m['features.home.landing-v2.actions.add_words_title']()}
			</Button>
		{/snippet}
	</CaptureWordsPopover>

	<Button
		href="/words"
		type="OUTLINED"
		variant="TEXT"
		class="min-w-0 px-3 sm:px-4"
		dataTestId={E2E_TEST_IDS.landingV2.actionWordsList}
	>
		<BookOpen class={cn(iconClass, 'text-ink-muted')} aria-hidden="true" />
		{m['features.home.landing-v2.actions.words_list_title']()}
		{#if wordsTotal !== null}
			<span class="text-ink-muted tabular-nums">{wordsTotal}</span>
		{/if}
	</Button>

	<!-- Not-yet feature: a dashed pill plus a SOON chip, never a disabled solid button. -->
	<span
		class="inline-flex h-10 min-w-0 cursor-not-allowed items-center justify-center gap-2 rounded-full border border-dashed border-line px-3 text-sm font-medium whitespace-nowrap text-ink-muted sm:px-4"
		aria-disabled="true"
		title={m['features.home.landing-v2.actions_extra.games_soon_hint']()}
	>
		<Gamepad2 class={iconClass} aria-hidden="true" />
		{m['features.home.landing-v2.actions_extra.games_title']()}
		<Pill class="font-semibold tracking-wide uppercase">
			{m['features.home.landing-v2.actions_extra.soon']()}
		</Pill>
	</span>
</nav>
