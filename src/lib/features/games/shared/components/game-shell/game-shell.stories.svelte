<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, waitFor } from 'storybook/test';
	import GameShellStory from '$games/testing/storybook/game-shell-story.svelte';
	import {
		createApiError,
		FINISHED_GAME,
		STARTED_GAME
	} from '$games/testing/storybook/game-shell.fixtures';

	let finishCalls = 0;

	/** Fails first, then succeeds, also when the story is replayed. */
	async function failEveryOtherTime() {
		finishCalls += 1;

		if (finishCalls % 2 === 1) throw createApiError(500, 'Server error');

		return FINISHED_GAME;
	}

	const { Story } = defineMeta({
		title: 'Features/Games/Game shell',
		component: GameShellStory,
		tags: ['autodocs'],
		parameters: {
			layout: 'fullscreen',
			docs: {
				description: {
					component:
						'Everything around a game: header, timer, AI loading, errors, leaving and result. A game passes its two mutations and two snippets, `play` and `review`; see `testing/storybook/game-shell-story.svelte` for a complete minimal game.'
				}
			}
		},
		args: { startGame: async () => STARTED_GAME, finishGame: async () => FINISHED_GAME }
	});
</script>

<!-- Not a screenshot: the timer is running. -->
<Story
	name="Playing, a failed finish keeps the game"
	tags={['!visual']}
	args={{
		finishGame: failEveryOtherTime
	}}
	play={async ({ canvas, userEvent }) => {
		const finishButton = await canvas.findByRole('button', { name: 'Finish' });

		await waitFor(() => expect(canvas.getByRole('group', { name: 'Words typing' })).toHaveFocus());
		await userEvent.click(finishButton);
		await expect(await canvas.findByRole('alert')).toBeVisible();
		await expect(canvas.getByRole('alert').parentElement).toHaveFocus();

		await userEvent.click(canvas.getByRole('button', { name: 'Finish' }));
		await expect(await canvas.findByText('450 of 600 points')).toBeVisible();
		await expect(canvas.getByRole('heading', { name: 'Your result' })).toHaveFocus();
	}}
/>

<Story name="Preparing" args={{ startGame: () => new Promise(() => {}) }} />

<Story
	name="Not enough words"
	args={{
		startGame: () => Promise.reject(createApiError(400, 'Not enough words to generate a game'))
	}}
	play={async ({ canvas }) => {
		await expect(await canvas.findByRole('button', { name: 'Add words' })).toBeVisible();
	}}
/>

<Story
	name="Language not set up"
	tags={['!visual']}
	args={{
		startGame: () =>
			Promise.reject(
				createApiError(400, 'User does not have any proficiency in the requested language.')
			)
	}}
	play={async ({ canvas }) => {
		await expect(await canvas.findByText('This language is not set up yet')).toBeVisible();
	}}
/>

<Story
	name="Start failed"
	args={{ startGame: () => Promise.reject(createApiError(502, 'Bad gateway')) }}
	play={async ({ canvas }) => {
		await expect(await canvas.findByRole('button', { name: 'Try again' })).toBeVisible();
	}}
/>

<Story
	name="Finished"
	play={async ({ canvas, userEvent }) => {
		await userEvent.click(await canvas.findByRole('button', { name: 'Finish' }));
		await expect(await canvas.findByText('450 of 600 points')).toBeVisible();
	}}
/>
