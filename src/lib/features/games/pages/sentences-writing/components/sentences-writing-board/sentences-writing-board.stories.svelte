<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn, screen } from 'storybook/test';
	import { TOPICS } from '$games/testing/storybook/sentences-writing.fixtures';
	import { SentencesWritingBoard } from './index';

	const { Story } = defineMeta({
		title: 'Features/Games/Sentences writing board',
		component: SentencesWritingBoard,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { topics: TOPICS, onFinish: fn() }
	});
</script>

<Story name="First topic" />

<Story
	name="Word used"
	play={async ({ canvas, userEvent }) => {
		await userEvent.type(canvas.getByRole('textbox'), 'My neighbour is nice.');
		await expect(canvas.getByText('“neighbour” is in your text.')).toBeVisible();
	}}
/>

<Story
	name="Finishing with empty topics"
	play={async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
		await expect(canvas.getByRole('textbox')).toHaveFocus();
		await userEvent.type(canvas.getByRole('textbox'), ' A small souvenir. ');
		await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
		await expect(canvas.getByText('Topics without text: 2')).toBeVisible();

		await userEvent.click(canvas.getByRole('button', { name: 'Finish' }));
		await expect(args.onFinish).not.toHaveBeenCalled();
		await userEvent.click(await screen.findByRole('button', { name: 'Finish anyway' }));
		await expect(args.onFinish).toHaveBeenCalledWith({ t2: 'A small souvenir.' });
	}}
/>
