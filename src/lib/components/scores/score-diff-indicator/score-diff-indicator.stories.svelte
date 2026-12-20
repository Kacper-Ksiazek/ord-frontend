<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { ScoreDiffIndicator } from './index';

	const { Story } = defineMeta({
		title: 'Components/Data Display/Score diff indicator',
		component: ScoreDiffIndicator,
		tags: ['autodocs'],
		args: { currentScore: 8.5, averageScore: 7 },
		argTypes: {
			currentScore: { control: { type: 'range', min: 0, max: 10, step: 0.5 } },
			averageScore: { control: { type: 'range', min: 0, max: 10, step: 0.5 } }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByText('1.5')).toBeVisible();
	}}
/>

<Story name="States">
	{#snippet template()}
		<div class="flex flex-col gap-2">
			<div class="flex items-center gap-2">
				<span class="caption w-24">Above average</span>
				<ScoreDiffIndicator currentScore={8.5} averageScore={7} />
			</div>
			<div class="flex items-center gap-2">
				<span class="caption w-24">Below average</span>
				<ScoreDiffIndicator currentScore={5} averageScore={7.5} />
			</div>
			<div class="flex items-center gap-2">
				<span class="caption w-24">Equal (hidden)</span>
				<ScoreDiffIndicator currentScore={7} averageScore={7} />
			</div>
			<div class="flex items-center gap-2">
				<span class="caption w-24">No score (hidden)</span>
				<ScoreDiffIndicator currentScore={null} averageScore={7} />
			</div>
		</div>
	{/snippet}
</Story>
