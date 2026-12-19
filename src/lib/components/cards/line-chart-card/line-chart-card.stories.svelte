<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { LineChartCard } from './index';

	const weeks = [4, 7, 5, 9, 12, 10, 15].map((value, index) => ({
		label: `Week ${index + 1}`,
		value
	}));

	const { Story } = defineMeta({
		title: 'Components/Data Display/Line chart card',
		component: LineChartCard,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			title: 'Messages',
			value: 62,
			data: weeks,
			variant: 'neutral',
			isActive: true,
			chartAriaLabel: 'Messages per week, trending up'
		},
		argTypes: {
			variant: {
				control: 'select',
				options: ['neutral', 'primary', 'blue', 'green', 'red', 'purple', 'inactive']
			},
			isActive: { control: 'boolean' },
			disabled: { control: 'boolean' },
			onclick: { action: 'clicked' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('img', { name: 'Messages per week, trending up' })).toBeVisible();
		await expect(canvas.getByText('62')).toBeVisible();
	}}
>
	{#snippet template(args)}
		<div class="flex w-64">
			<LineChartCard {...args} class="border-line bg-surface" />
		</div>
	{/snippet}
</Story>

<Story name="States">
	{#snippet template()}
		<div class="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
			<LineChartCard
				title="Neutral"
				value={62}
				data={weeks}
				variant="neutral"
				class="border-line bg-surface"
			/>
			<LineChartCard title="Blue accent" value={62} data={weeks} variant="blue" />
			<LineChartCard title="Inactive" value={62} data={weeks} isActive={false} />
			<LineChartCard
				title="No data yet"
				value={0}
				data={[]}
				variant="neutral"
				class="border-line bg-surface"
			/>
		</div>
	{/snippet}
</Story>
