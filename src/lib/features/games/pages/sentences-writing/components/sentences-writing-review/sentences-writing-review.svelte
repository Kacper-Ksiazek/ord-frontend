<script lang="ts">
	import type {
		ReviewedSentence,
		SentencesWritingAnswers,
		SentencesWritingTopic
	} from '$games/types';
	import ReviewedTopic from './components/reviewed-topic.svelte';

	interface Props {
		reviewedSentences: ReviewedSentence[];
		/** Topics in the order they were played; the API returns them in any order. */
		topics: SentencesWritingTopic[];
		/** What the learner sent: the API does not return it. */
		answers: SentencesWritingAnswers;
	}

	let { reviewedSentences, topics, answers }: Props = $props();

	const sortedSentences = $derived.by(() => {
		const topicIds = topics.map(({ id }) => id);

		return [...reviewedSentences].sort((a, b) => topicIds.indexOf(a.id) - topicIds.indexOf(b.id));
	});
</script>

<ol class="flex flex-col gap-4">
	<!-- By index: the AI decides which topics it returns, so an id may repeat. -->
	{#each sortedSentences as reviewed, index (index)}
		<li>
			<ReviewedTopic {reviewed} answer={answers[reviewed.id]} />
		</li>
	{/each}
</ol>
