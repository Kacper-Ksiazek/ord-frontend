<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import {
		GATED_BUG07_SENTENCE,
		OFF_TOPIC_SENTENCE,
		PERFECT_SENTENCE,
		REVIEWED_SENTENCE
	} from '$games/testing/storybook/sentences-writing.fixtures';
	import ReviewedTopic from './reviewed-topic.svelte';

	const { Story } = defineMeta({
		title: 'Features/Games/Sentences writing reviewed topic',
		component: ReviewedTopic,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { reviewed: REVIEWED_SENTENCE, answer: 'My neighbour is nice.' }
	});
</script>

<Story name="With a better answer" />

<Story name="Nothing to improve" args={{ reviewed: PERFECT_SENTENCE }} />

<Story name="Off topic" args={{ reviewed: OFF_TOPIC_SENTENCE }} />

<Story
	name="Gated zero points (mocked API)"
	args={{
		reviewed: GATED_BUG07_SENTENCE,
		answer: 'The banana paid-for yesterday are flying purple yesterday.'
	}}
/>

<Story name="Left empty" args={{ reviewed: OFF_TOPIC_SENTENCE, answer: undefined }} />
