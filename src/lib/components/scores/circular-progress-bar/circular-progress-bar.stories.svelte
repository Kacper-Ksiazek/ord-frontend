<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { CircularProgressBar } from './index';

	const { Story } = defineMeta({
		title: 'Components/Data Display/Circular progress bar',
		component: CircularProgressBar,
		// The score ring tweens in with JS, so its frames are not deterministic.
		tags: ['autodocs', '!visual'],
		args: { label: 'Grammar', score: 8.5, maxScore: 10, size: 120, strokeWidth: 6 },
		argTypes: {
			score: { control: { type: 'range', min: 0, max: 10, step: 0.5 } },
			size: { control: { type: 'range', min: 64, max: 200, step: 8 } },
			strokeWidth: { control: { type: 'range', min: 2, max: 16, step: 1 } }
		}
	});

	const scores = [
		{ label: 'Low', score: 2.5 },
		{ label: 'Medium', score: 6 },
		{ label: 'High', score: 8.5 },
		{ label: 'Perfect', score: 10 }
	];
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByText('8.5')).toBeVisible();
		await expect(canvas.getByText('Grammar')).toBeVisible();
	}}
/>

<Story name="Score bands">
	{#snippet template()}
		<div class="flex flex-wrap items-start gap-6">
			{#each scores as item (item.label)}
				<CircularProgressBar {...item} size={96} />
			{/each}
			<CircularProgressBar label="No score" score={null} size={96} />
		</div>
	{/snippet}
</Story>
