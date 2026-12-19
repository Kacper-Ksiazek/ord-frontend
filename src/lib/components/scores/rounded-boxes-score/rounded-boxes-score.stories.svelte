<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { RoundedBoxesScore } from './index';

	const { Story } = defineMeta({
		title: 'Components/Data Display/Rounded boxes score',
		component: RoundedBoxesScore,
		tags: ['autodocs'],
		args: { field: 'Grammar', score: 8 },
		argTypes: {
			score: { control: { type: 'range', min: 0, max: 10, step: 1 } }
		}
	});

	const fields = [
		{ field: 'Grammar', score: 9 },
		{ field: 'Vocabulary', score: 7 },
		{ field: 'Fluency', score: 5 },
		{ field: 'Pronunciation', score: 3 }
	];
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByText('Grammar')).toBeVisible();
		await expect(canvas.getByText('8')).toBeVisible();
	}}
/>

<Story name="Breakdown list">
	{#snippet template()}
		<div class="flex flex-col gap-1 rounded-card border border-line bg-surface p-5">
			{#each fields as row (row.field)}
				<RoundedBoxesScore {...row} />
			{/each}
		</div>
	{/snippet}
</Story>
