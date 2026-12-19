<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { ScoreBox } from './index';

	const { Story } = defineMeta({
		title: 'Components/Data Display/Score box',
		component: ScoreBox,
		tags: ['autodocs'],
		args: { score: 8 },
		argTypes: {
			score: { control: { type: 'range', min: 0, max: 10, step: 1 } }
		}
	});

	const bands = [2, 4, 6, 8, 10];
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByText('8')).toBeVisible();
	}}
/>

<Story
	name="One decimal"
	play={async ({ canvas }) => {
		await expect(canvas.getByText('8.0')).toBeVisible();
	}}
>
	{#snippet template()}
		<div class="flex items-center gap-3">
			<ScoreBox score={8} fractionDigits={1} />
			<ScoreBox score={7.46} fractionDigits={1} />
		</div>
	{/snippet}
</Story>

<Story name="Bands">
	{#snippet template()}
		<div class="flex items-center gap-3">
			{#each bands as score (score)}
				<ScoreBox {score} />
			{/each}
			<ScoreBox score={null} />
		</div>
	{/snippet}
</Story>
