<script lang="ts">
	import type {
		ReviewedSentence,
		SentencesWritingAnswers,
		SentencesWritingTopic
	} from '$games/types';
	import { SENTENCES_WRITING_TEST_IDS } from '$games/testing/sentences-writing.test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import ReviewedTopic from './components/reviewed-topic.svelte';

	interface Props {
		reviewedSentences: ReviewedSentence[];
		/** Topics in the order they were played; the API returns them in any order. */
		topics: SentencesWritingTopic[];
		/** What the learner sent: the API does not return it. */
		answers: SentencesWritingAnswers;
	}

	let { reviewedSentences, topics, answers }: Props = $props();

	const reviewsById = $derived(
		new Map(reviewedSentences.map((reviewed) => [reviewed.id, reviewed]))
	);
</script>

<ol class="flex flex-col divide-y divide-line-subtle">
	{#each topics as topic (topic.id)}
		{@const reviewed = reviewsById.get(topic.id)}
		<li class="py-8 first:pt-0">
			{#if reviewed}
				<ReviewedTopic {reviewed} answer={answers[topic.id]} />
			{:else}
				<!-- The AI may leave a topic out; the learner's text must not disappear with it. -->
				<article class="flex flex-col gap-5" data-testid={SENTENCES_WRITING_TEST_IDS.reviewedTopic}>
					<header class="flex flex-col gap-1">
						<h3 class="heading-5 break-words">{topic.word}</h3>
						<p class="text-sm break-words text-ink-muted">{topic.topic}</p>
					</header>
					{#if answers[topic.id]}
						<p class="body max-w-prose break-words whitespace-pre-line">{answers[topic.id]}</p>
					{/if}
					<p class="body-small text-ink-muted">
						{m['features.games.sentences-writing.review.not_reviewed']()}
					</p>
				</article>
			{/if}
		</li>
	{/each}
</ol>
