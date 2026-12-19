<script lang="ts">
	import { Clock, Play } from 'lucide-svelte';
	import { Button } from '$lib/components/buttons/button';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { getLocale } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages.js';
	import MasteryPips from './mastery-pips.svelte';
	import { masteryLevelLabel } from './mastery-labels';
	import { MASTERY_INTERVAL_DAYS, type DemoDueWord, type MasteryLevel } from './progress-demo-data';

	interface Props {
		words: DemoDueWord[];
		/** Total words due today; the list only shows the first few. */
		dueToday: number;
	}

	let { words, dueToday }: Props = $props();

	const accuracy = (word: DemoDueWord) => {
		const reviews = word.correctCount + word.incorrectCount;

		return reviews === 0 ? null : Math.round((word.correctCount / reviews) * 100);
	};

	const relativeFormat = $derived(new Intl.RelativeTimeFormat(getLocale(), { numeric: 'auto' }));
	// DEMO ONLY: the static data is pinned to this "now".
	const NOW = Date.parse('2026-11-28T10:00:00Z');
	const lastReviewed = (iso: string) =>
		relativeFormat.format(Math.round((Date.parse(iso) - NOW) / 86_400_000), 'day');
</script>

<Panel gap="sm">
	<SectionHeader
		icon={Clock}
		level="h3"
		title={m['features.home.landing-v2.progress.review_title']()}
		subtitle={m['features.home.landing-v2.progress.review_due']({ count: dueToday })}
	>
		{#snippet action()}
			<Button>
				<Play class="size-4" aria-hidden="true" />
				{m['features.home.landing-v2.progress.review_start']()}
			</Button>
		{/snippet}
	</SectionHeader>

	<ul class="flex flex-col divide-y divide-line-subtle">
		{#each words as word (word.id)}
			{@const wordAccuracy = accuracy(word)}
			{@const nextLevel = Math.min(word.masteryLevel + 1, 5) as MasteryLevel}
			<li class="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-3">
				<div class="min-w-0 flex-1">
					<p class="truncate font-semibold text-ink">{word.sourceWord}</p>
					<p class="truncate text-sm text-ink-muted">{word.translation}</p>
				</div>
				<div class="flex flex-col items-end gap-1">
					<MasteryPips level={word.masteryLevel} />
					<span class="text-xs text-ink-muted">{masteryLevelLabel(word.masteryLevel)}</span>
				</div>
				<div
					class="flex w-full justify-between gap-3 text-xs text-ink-muted tabular-nums sm:w-48 sm:flex-col sm:items-end sm:gap-0"
				>
					<span>
						{#if wordAccuracy === null}
							{m['features.home.landing-v2.progress.review_not_reviewed']()}
						{:else}
							{m['features.home.landing-v2.progress.review_accuracy']({ percent: wordAccuracy })}
							· {lastReviewed(word.lastReviewedAt)}
						{/if}
					</span>
					<span class="text-ink-subtle">
						{m['features.home.landing-v2.progress.review_next_in']({
							days: MASTERY_INTERVAL_DAYS[nextLevel]
						})}
					</span>
				</div>
			</li>
		{/each}
	</ul>
</Panel>
