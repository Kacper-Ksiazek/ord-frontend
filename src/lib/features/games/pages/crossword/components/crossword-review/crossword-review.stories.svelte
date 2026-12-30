<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import {
		SMALL_CROSSWORD,
		SMALL_CROSSWORD_REVIEW
	} from '$games/testing/storybook/crossword.fixtures';
	import { CrosswordReview } from './index';

	const { Story } = defineMeta({
		title: 'Features/Games/Crossword review',
		component: CrosswordReview,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { instruction: SMALL_CROSSWORD, answers: SMALL_CROSSWORD_REVIEW }
	});
</script>

<Story name="Every outcome" />
