<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import WordsTypingBoard from './words-typing-board.svelte';

	const { Story } = defineMeta({
		title: 'Features/Games/Words typing board',
		component: WordsTypingBoard,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			questions: [
				{ id: 'q1', word: '*********', clue: 'A person who lives next door' },
				{ id: 'q2', word: '******-**-***', clue: 'The mother of your husband or wife' },
				{ id: 'q3', word: '****', clue: 'A place where you drink coffee' }
			],
			onFinish: fn()
		}
	});
</script>

<Story
	name="Playing with Enter only"
	tags={['!visual']}
	play={async ({ canvas, userEvent, args }) => {
		await expect(canvas.getByRole('textbox')).toHaveFocus();

		await userEvent.keyboard('neighbour{Enter}');
		await expect(canvas.getByText('2 of 3')).toBeVisible();
		await expect(canvas.getByRole('textbox')).toHaveValue('');

		await userEvent.keyboard('mother-in-law{Enter}café{Enter}');
		await expect(args.onFinish).toHaveBeenCalledWith([
			{ id: 'q1', answer: 'neighbour' },
			{ id: 'q2', answer: 'mother-in-law' },
			{ id: 'q3', answer: 'café' }
		]);
	}}
/>

<Story name="First clue" />

<Story
	name="Phrase with revealed letters"
	args={{
		questions: [
			{
				id: 'q1',
				word: "d**'* t**e it for g******",
				clue:
					'Advice for someone who does not appreciate what they have, as if it would always be there'
			},
			{ id: 'q2', word: '****', clue: 'A place where you drink coffee' }
		]
	}}
	play={async ({ canvas, userEvent }) => {
		await userEvent.type(canvas.getByRole('textbox'), "don't take it for");
		await expect(canvas.getByRole('button', { name: 'Next' })).toBeVisible();
	}}
/>

<Story
	name="Finishing with unanswered clues"
	play={async ({ canvas, userEvent, args }) => {
		await userEvent.type(canvas.getByRole('textbox'), 'neighbour{Enter}{Enter}{Enter}');
		await expect(canvas.getByText('Clues without an answer: 2')).toBeVisible();
		await expect(args.onFinish).not.toHaveBeenCalled();
	}}
/>
