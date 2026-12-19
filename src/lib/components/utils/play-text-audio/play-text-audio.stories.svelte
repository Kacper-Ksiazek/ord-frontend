<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { speakTextPlayback } from '$lib/utils/speak-text.svelte';
	import { PlayTextAudio } from './index';

	// The real component talks to the TTS API on click. Stories never click "Play"; they put the
	// shared playback state in the shape the request would produce, so no network is involved.
	function resetPlayback() {
		speakTextPlayback.id = null;
		speakTextPlayback.status = 'idle';
		speakTextPlayback.progress = { currentTime: 0, duration: 0 };
	}

	const { Story } = defineMeta({
		title: 'Components/Media/Play text audio',
		component: PlayTextAudio,
		tags: ['autodocs'],
		args: { text: 'Could you repeat that, please?', id: 'story-audio', disabled: false },
		argTypes: {
			text: { control: 'text' },
			disabled: { control: 'boolean' }
		},
		beforeEach: () => {
			resetPlayback();

			return resetPlayback;
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('button', { name: 'Play audio' })).toBeEnabled();
	}}
/>

<Story
	name="Loading"
	beforeEach={() => {
		speakTextPlayback.id = 'story-audio';
		speakTextPlayback.status = 'loading';
	}}
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('button', { name: 'Loading audio' })).toBeInTheDocument();
	}}
/>

<Story
	name="Playing, stop on click"
	beforeEach={() => {
		speakTextPlayback.id = 'story-audio';
		speakTextPlayback.status = 'playing';
	}}
	play={async ({ canvas, userEvent }) => {
		const stop = canvas.getByRole('button', { name: 'Stop playback' });

		await userEvent.click(stop);
		await expect(canvas.getByRole('button', { name: 'Play audio' })).toBeInTheDocument();
	}}
/>

<Story name="Disabled">
	{#snippet template()}
		<div class="flex items-center gap-3">
			<PlayTextAudio text="" id="empty" />
			<PlayTextAudio text="Not available right now" id="disabled" disabled />
		</div>
	{/snippet}
</Story>
