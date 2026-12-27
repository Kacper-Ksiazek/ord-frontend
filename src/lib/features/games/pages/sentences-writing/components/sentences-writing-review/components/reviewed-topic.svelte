<script lang="ts">
	import type { ReviewedSentence } from '$games/types';
	import { Check, Lightbulb, X } from 'lucide-svelte';
	import { SENTENCES_WRITING_TEST_IDS } from '$games/testing/sentences-writing.test-ids';
	import { Pill } from '$lib/components/data-display';
	import { Panel } from '$lib/components/layout';
	import { getScoreColorClasses } from '$lib/components/scores/constants/score-colors';
	import * as m from '$lib/paraglide/messages.js';
	import { cn } from '$lib/utils/cn';

	interface Props {
		reviewed: ReviewedSentence;
		/** Missing when the learner left the topic empty */
		answer?: string;
	}

	let { reviewed, answer }: Props = $props();

	const fitsTopic = $derived(reviewed.evaluationCriteria.fitsTopic);

	const criteria = $derived([
		{
			label: m['features.games.sentences-writing.review.criteria.correct_word_usage'](),
			...reviewed.evaluationCriteria.correctWordUsage
		},
		{
			label: m['features.games.sentences-writing.review.criteria.vocabulary'](),
			...reviewed.evaluationCriteria.vocabulary
		},
		{
			label: m['features.games.sentences-writing.review.criteria.answer_length'](),
			...reviewed.evaluationCriteria.answerLength
		}
	]);
</script>

<Panel as="article" dataTestId={SENTENCES_WRITING_TEST_IDS.reviewedTopic}>
	<header class="flex flex-col gap-1">
		<div class="flex flex-wrap items-baseline justify-between gap-x-4">
			<h3 class="heading-5 min-w-0 break-words">{reviewed.word}</h3>
			<p class="caption tabular-nums">
				{m['features.games.sentences-writing.review.points']({
					score: reviewed.score,
					maxScore: reviewed.maxScore
				})}
			</p>
		</div>
		<p class="text-sm break-words text-ink-muted">{reviewed.topic}</p>
	</header>

	<div class="flex flex-col items-start gap-2">
		<h4 class="text-sm font-medium text-ink">
			{m['features.games.sentences-writing.text_label']()}
		</h4>

		{#if answer}
			<p
				class="body max-w-prose break-words whitespace-pre-line"
				data-testid={SENTENCES_WRITING_TEST_IDS.reviewedText}
			>
				{answer}
			</p>
			<Pill tone={fitsTopic ? 'score-high' : 'score-low'} icon={fitsTopic ? Check : X}>
				{fitsTopic
					? m['features.games.sentences-writing.review.fits_topic']()
					: m['features.games.sentences-writing.review.off_topic']()}
			</Pill>
		{:else}
			<p class="body-small text-ink-muted" data-testid={SENTENCES_WRITING_TEST_IDS.reviewedText}>
				{m['features.games.sentences-writing.review.no_text']()}
			</p>
		{/if}
	</div>

	{#if reviewed.suggestedCorrectAnswer}
		<div class="flex flex-col gap-1 rounded-control bg-accent-soft p-4">
			<h4 class="flex items-center gap-2 text-sm font-medium text-ink">
				<Lightbulb class="size-4 shrink-0" aria-hidden="true" />
				{m['features.games.sentences-writing.review.better_text']()}
			</h4>
			<p
				class="max-w-prose text-base leading-relaxed font-medium break-words whitespace-pre-line text-ink"
				data-testid={SENTENCES_WRITING_TEST_IDS.betterText}
			>
				{reviewed.suggestedCorrectAnswer}
			</p>
		</div>
	{/if}

	{#if answer}
		<dl class="grid gap-3 border-t border-line-subtle pt-4 sm:grid-cols-3 sm:gap-6">
			{#each criteria as { label, score, comment } (label)}
				<div class="grid grid-cols-[1fr_auto] content-start gap-x-2 text-sm">
					<dt class="font-medium text-ink">{label}</dt>
					<dd class={cn('font-medium tabular-nums', getScoreColorClasses(score).value)}>
						{m['features.games.sentences-writing.review.score']({ score })}
					</dd>
					{#if comment}
						<dd class="body-small col-span-2 min-w-0 break-words">{comment}</dd>
					{/if}
				</div>
			{/each}
		</dl>
	{/if}
</Panel>
