<script lang="ts">
	import { scrollReveal } from '$lib/attachments';
	import { Clock } from 'lucide-svelte';
	import MasteryPips from './mastery-pips.svelte';
	import {
		MASTERY_INTERVAL_DAYS,
		MASTERY_LEVEL_LABELS,
		type DemoDueWord
	} from './progress-demo-data';

	interface Props {
		words: DemoDueWord[];
	}

	let { words }: Props = $props();

	const accuracy = (word: DemoDueWord) => {
		const reviews = word.correctCount + word.incorrectCount;

		return reviews === 0 ? null : Math.round((word.correctCount / reviews) * 100);
	};

	const relativeFormat = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
	const NOW = Date.parse('2026-11-28T10:00:00Z');
	const lastReviewed = (iso: string) => {
		const days = Math.round((Date.parse(iso) - NOW) / 86_400_000);

		return relativeFormat.format(days, 'day');
	};
</script>

<section
	class="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
	{@attach scrollReveal({ interval: 0.06 })}
>
	<header data-reveal class="flex items-start gap-2">
		<Clock class="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<div class="min-w-0">
			<h3 class="text-base font-semibold tracking-tight text-ink">Up next for review</h3>
			<p class="text-sm text-ink-muted">
				A correct answer moves a word one level up and pushes its next review further out.
			</p>
		</div>
	</header>

	<ul class="flex flex-col divide-y divide-line-subtle">
		{#each words as word (word.id)}
			{@const wordAccuracy = accuracy(word)}
			{@const nextLevel = Math.min(word.masteryLevel + 1, 5) as 0 | 1 | 2 | 3 | 4 | 5}
			<li data-reveal class="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-3">
				<div class="min-w-0 flex-1">
					<p class="truncate font-semibold text-ink">{word.sourceWord}</p>
					<p class="truncate text-sm text-ink-muted">{word.translation}</p>
				</div>
				<div class="flex flex-col items-start gap-1 sm:items-end">
					<MasteryPips level={word.masteryLevel} />
					<span class="text-xs text-ink-muted">{MASTERY_LEVEL_LABELS[word.masteryLevel]}</span>
				</div>
				<div class="w-full text-xs text-ink-muted tabular-nums sm:w-44 sm:text-right">
					{#if wordAccuracy === null}
						Not reviewed yet
					{:else}
						{wordAccuracy}% correct · {lastReviewed(word.lastReviewedAt)}
					{/if}
					<br />
					<span class="text-ink-subtle">
						Correct → next in {MASTERY_INTERVAL_DAYS[nextLevel]}d
					</span>
				</div>
			</li>
		{/each}
	</ul>
</section>
