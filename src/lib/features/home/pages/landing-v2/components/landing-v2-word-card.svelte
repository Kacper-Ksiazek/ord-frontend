<script lang="ts">
	import { ChevronRight, RefreshCw, Sparkles } from 'lucide-svelte';
	import { PhraseExamplesStream } from '$aiExplainer';
	import { getWordTypeBadgeColor, getWordTypeLabel } from '$words/shared/constants';
	import WordExtraMarkBadge from '$words/shared/components/word-extra-mark-badge.svelte';
	import { Button } from '$lib/components/buttons/button';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { Badge } from '$lib/components/utils/badge';
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { cn } from '$lib/utils/cn';
	import { languageNameToBcp47 } from '$lib/utils/language-name-to-bcp47';
	import ClampedReadableText from '$words/shared/components/clamped-readable-text.svelte';
	import type { WordListItem } from '$words';
	import type { LanguageName } from '$lib/types/core/domain/languages';
	import * as m from '$lib/paraglide/messages.js';
	import MasteryPips from './progress/mastery-pips.svelte';
	import { masteryLevelLabel } from './progress/mastery-labels';
	import { toMasteryLevel } from './progress/mastery';

	interface Props {
		word: WordListItem;
		language: LanguageName;
		/** When omitted, the card hides its Explain action. */
		onExplain?: (phrase: string) => void;
	}

	let { word, language, onExplain }: Props = $props();

	const id = $derived(word.id ?? '');
	const sourceWord = $derived(word.sourceWord ?? '');
	const headwordLang = $derived(languageNameToBcp47(language));
	const definition = $derived(word.definition?.trim() || word.translation?.trim() || sourceWord);

	const MS_PER_DAY = 86_400_000;

	// Words without spaced-repetition progress yet count as new and due. Due-ness is derived from
	// `nextReviewAt`: the API serializes the flag as `isDue`, which the generated types call `due`.
	const masteryLevel = $derived(toMasteryLevel(word.progress?.masteryLevel));
	const msUntilReview = $derived(
		word.progress?.nextReviewAt ? Date.parse(word.progress.nextReviewAt) - Date.now() : 0
	);
	const isDue = $derived(msUntilReview <= 0);
	const dueInDays = $derived(Math.max(1, Math.ceil(msUntilReview / MS_PER_DAY)));

	let examples = $state<ReturnType<typeof PhraseExamplesStream> | null>(null);

	/** Compact pill for the card footer (shared `Button` shape, smaller than the default `h-10`). */
	const actionClass = 'h-8 px-3 text-xs';
</script>

<article
	class="flex w-full min-w-0 flex-col gap-4 rounded-card border border-line bg-surface p-5"
	data-testid={E2E_TEST_IDS.landingV2.recentWordCard(id)}
>
	<header class="flex flex-col gap-2.5">
		<div class="flex min-w-0 flex-col gap-1.5">
			<h3
				lang={headwordLang}
				class="min-w-0 text-lg leading-snug font-semibold tracking-tight text-ink hyphens-auto [overflow-wrap:anywhere]"
			>
				{sourceWord}
			</h3>
			{#if word.type || word.extraMark}
				<div class="flex flex-wrap items-center gap-1.5">
					{#if word.type}
						<Badge color={getWordTypeBadgeColor(word.type)}>{getWordTypeLabel(word.type)}</Badge>
					{/if}
					{#if word.extraMark}
						<WordExtraMarkBadge mark={word.extraMark} />
					{/if}
				</div>
			{/if}
			{#if word.translation}
				<ClampedReadableText text={word.translation} lineClamp={2} />
			{/if}
		</div>

		<div class="flex items-center justify-between gap-3 text-xs">
			<span class="flex min-w-0 items-center gap-2 text-ink-muted">
				<MasteryPips level={masteryLevel} />
				{masteryLevelLabel(masteryLevel)}
			</span>
			<span
				class={cn(
					'shrink-0 rounded-full px-2 py-0.5 font-medium tabular-nums',
					isDue ? 'bg-highlight text-ink' : 'bg-accent-soft text-ink-muted'
				)}
			>
				{isDue
					? m['features.home.landing-v2.progress.due_today']()
					: m['features.home.landing-v2.progress.review_in']({ days: dueInDays })}
			</span>
		</div>
	</header>

	<div class="flex-1">
		<PhraseExamplesStream bind:this={examples} phrase={sourceWord} {language} {definition} compact />
	</div>

	<footer class="flex items-center justify-between gap-2 border-t border-line-subtle pt-3">
		<Button href="/words" type="OUTLINED" variant="TEXT" class={actionClass}>
			{m['features.home.landing-v2.word_open']()}
			<ChevronRight class="size-3.5 shrink-0" aria-hidden="true" />
		</Button>
		<div class="flex items-center gap-1">
			<IconButton
				icon={RefreshCw}
				iconClass="size-3.5"
				type="OUTLINED"
				variant="TEXT"
				class="size-8"
				ariaLabel={m['features.ai-explainer.phrase-examples.regenerate']({ word: sourceWord })}
				tooltip={m['features.ai-explainer.phrase-examples.regenerate']({ word: sourceWord })}
				onClick={() => examples?.regenerate()}
			/>
			{#if onExplain}
				<Button
					type="OUTLINED"
					variant="TEXT"
					class={actionClass}
					dataTestId={E2E_TEST_IDS.landingV2.recentWordExplain(id)}
					onClick={() => onExplain(sourceWord)}
				>
					<Sparkles class="size-3.5 shrink-0" aria-hidden="true" />
					{m['features.home.landing-v2.word_explain']()}
				</Button>
			{/if}
		</div>
	</footer>
</article>
