<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn, screen } from 'storybook/test';
	import { LARGE_CROSSWORD, SMALL_CROSSWORD } from '$games/testing/storybook/crossword.fixtures';
	import { CrosswordBoard } from './index';
	import CrosswordGrid from './components/crossword-grid.svelte';
	import { CrosswordState } from '../../state/crossword-state.svelte';

	const { Story } = defineMeta({
		title: 'Features/Games/Crossword board',
		component: CrosswordBoard,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { instruction: SMALL_CROSSWORD, onFinish: fn() }
	});
</script>

<Story
	name="Crossing selected"
	play={async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('textbox', { name: /^1 across, letter 1 of 5/ }));
		await userEvent.keyboard('hover');

		// Pressing the crossing again turns to the other word.
		await userEvent.click(canvas.getByRole('textbox', { name: /^1 across, letter 5 of 5/ }));
		const crossing = canvas.getByRole('textbox', { name: /^2 down, letter 1 of 8/ });
		await expect(crossing).toHaveFocus();
		await expect(crossing).toHaveValue('r');
	}}
/>

<Story
	name="Final word"
	play={async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('textbox', { name: /^Final word, letter 1 of 4/ }));
		await userEvent.keyboard('echo');
		await expect(canvas.getByRole('textbox', { name: /^1 across, letter 1 of 5/ })).toHaveValue('h');
	}}
/>

<Story
	name="Finish with incomplete words"
	tags={['!visual']}
	play={async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Finish' }));
		await expect(await screen.findByRole('dialog')).toHaveTextContent('Incomplete words');
		await expect(args.onFinish).not.toHaveBeenCalled();
	}}
/>

<Story name="Large grid">
	{#snippet template()}
		<CrosswordGrid crossword={new CrosswordState(LARGE_CROSSWORD)} />
	{/snippet}
</Story>
