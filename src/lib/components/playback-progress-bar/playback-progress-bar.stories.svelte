<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import PlaybackProgressBar from './playback-progress-bar.svelte';

	const { Story } = defineMeta({
		title: 'Components/Data Display/Playback progress bar',
		component: PlaybackProgressBar,
		tags: ['autodocs'],
		args: { currentTime: 42, duration: 120 },
		argTypes: {
			currentTime: { control: { type: 'range', min: 0, max: 120, step: 1 } },
			duration: { control: { type: 'range', min: 0, max: 300, step: 1 } },
			barClass: { control: 'text' },
			timeClass: { control: 'text' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		const bar = canvas.getByRole('progressbar', { name: 'Playback progress' });

		await expect(bar).toHaveAttribute('aria-valuenow', '42');
		await expect(bar).toHaveAttribute('aria-valuemax', '120');
		await expect(canvas.getByText('0:42 / 2:00')).toBeVisible();
	}}
>
	{#snippet template(args)}
		<div class="w-80">
			<PlaybackProgressBar {...args} />
		</div>
	{/snippet}
</Story>

<Story name="States">
	{#snippet template()}
		<div class="flex w-80 flex-col gap-6">
			<PlaybackProgressBar currentTime={0} duration={120} />
			<PlaybackProgressBar currentTime={75} duration={120} />
			<PlaybackProgressBar currentTime={120} duration={120} barClass="h-1" />
			<PlaybackProgressBar currentTime={0} duration={0} />
		</div>
	{/snippet}
</Story>
