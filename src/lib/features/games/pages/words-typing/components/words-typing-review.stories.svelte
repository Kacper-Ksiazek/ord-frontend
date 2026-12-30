<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import WordsTypingReview from './words-typing-review.svelte';

	const { Story } = defineMeta({
		title: 'Features/Games/Words typing review',
		component: WordsTypingReview,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			gameMaxScore: 600,
			totalScore: 450,
			questions: [
				{ id: 'q1', word: '*********', clue: 'A person who lives next door' },
				{ id: 'q2', word: '********', clue: 'Something you keep to remember a trip' },
				{ id: 'q3', word: '******-**-***', clue: 'The mother of your husband or wife' },
				{ id: 'q4', word: '****', clue: 'A place where you drink coffee' }
			],
			answers: [
				{ id: 'q1', expectedAnswer: 'neighbour', userAnswer: 'neighbour', score: 'CORRECT' },
				{ id: 'q2', expectedAnswer: 'souvenir', userAnswer: 'suvenir', score: 'HALF_CORRECT' },
				{ id: 'q3', expectedAnswer: 'mother-in-law', userAnswer: 'aunt', score: 'INCORRECT' },
				{ id: 'q4', expectedAnswer: 'café', userAnswer: null, score: 'INCORRECT' }
			]
		}
	});
</script>

<Story name="All outcomes" />
