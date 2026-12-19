<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { ProgressBar } from './index';
	import type { ProgressBarTone } from './index';

	const { Story } = defineMeta({
		title: 'Components/Data Display/Progress Bar',
		component: ProgressBar,
		tags: ['autodocs'],
		args: { value: 60, max: 100, label: 'Level progress', tone: 'ink', size: 'md' },
		argTypes: {
			value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
			tone: {
				control: 'select',
				options: ['ink', 'score-low', 'score-low-medium', 'score-medium', 'score-high', 'score-perfect']
			},
			size: { control: 'inline-radio', options: ['sm', 'md'] }
		}
	});

	const tones: ProgressBarTone[] = [
		'ink',
		'score-low',
		'score-low-medium',
		'score-medium',
		'score-high',
		'score-perfect'
	];
</script>

<Story
	name="Playground"
	parameters={{ layout: 'padded' }}
	play={async ({ canvas }) => {
		const bar = canvas.getByRole('progressbar', { name: 'Level progress' });

		await expect(bar).toHaveAttribute('aria-valuenow', '60');
		await expect(bar).toHaveAttribute('aria-valuemax', '100');
	}}
/>
<Story name="Tones and sizes" parameters={{ layout: 'padded' }}>
	{#snippet template()}
		<div class="flex max-w-md flex-col gap-3">
			{#each tones as tone, index (tone)}
				<ProgressBar {tone} value={30 + index * 14} label={tone} size={index % 2 ? 'sm' : 'md'} />
			{/each}
		</div>
	{/snippet}
</Story>
