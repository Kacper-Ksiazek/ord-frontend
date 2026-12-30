<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import WordsTypingReview from './words-typing-review.svelte';

	const { Story } = defineMeta({
		title: 'Features/Games/Words typing review',
		component: WordsTypingReview,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			questions: [
				{ id: 'q1', word: '*********', clue: 'A person who lives next door' },
				{ id: 'q2', word: '********', clue: 'Something you keep to remember a trip' },
				{ id: 'q3', word: '******-**-***', clue: 'The mother of your husband or wife' },
				{ id: 'q4', word: '****', clue: 'A place where you drink coffee' }
			],
			answers: [
				{
					id: 'q1',
					expectedAnswer: 'neighbour',
					userAnswer: 'neighbour',
					score: 'CORRECT',
					pointsEarned: 150,
					maxPoints: 150
				},
				{
					id: 'q2',
					expectedAnswer: 'souvenir',
					userAnswer: 'suvenir',
					score: 'HALF_CORRECT',
					pointsEarned: 75,
					maxPoints: 150
				},
				{
					id: 'q3',
					expectedAnswer: 'mother-in-law',
					userAnswer: 'aunt',
					score: 'INCORRECT',
					pointsEarned: 0,
					maxPoints: 150
				},
				{
					id: 'q4',
					expectedAnswer: 'café',
					userAnswer: null,
					score: 'INCORRECT',
					pointsEarned: 0,
					maxPoints: 150
				}
			]
		}
	});
</script>

<Story name="All outcomes" />
