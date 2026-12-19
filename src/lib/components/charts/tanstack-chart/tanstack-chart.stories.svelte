<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { areaY, defineChart, lineY, ruleY } from '@tanstack/charts';
	import { scaleLinear } from '@tanstack/charts/scales/linear';
	import { scalePoint } from '@tanstack/charts/scales/point';
	import { expect } from 'storybook/test';
	import {
		CHART_MARGINS_AXIS,
		CHART_MARGINS_COMPACT,
		getChartInkMuted,
		getChartPrimaryLine
	} from '../chart-theme';
	import { TanStackChart } from './index';

	const rows = [
		{ id: 'a', label: 'Mon', value: 5.5 },
		{ id: 'b', label: 'Tue', value: 6.5 },
		{ id: 'c', label: 'Wed', value: 6 },
		{ id: 'd', label: 'Thu', value: 7.5 },
		{ id: 'e', label: 'Fri', value: 8 },
		{ id: 'f', label: 'Sat', value: 7 },
		{ id: 'g', label: 'Sun', value: 9 }
	];

	/** Colors are read from the theme tokens when the definition is built, so build it per render. */
	function lineDefinition() {
		return defineChart({
			marks: [
				ruleY([6], { stroke: getChartInkMuted(), strokeDasharray: '4 4' }),
				lineY(rows, { x: 'label', y: 'value', stroke: getChartPrimaryLine(), strokeWidth: 2 })
			],
			x: { scale: () => scalePoint().padding(0.35) },
			y: { scale: () => scaleLinear().domain([0, 10]).nice(), grid: true },
			margin: CHART_MARGINS_AXIS
		});
	}

	function sparklineDefinition() {
		const color = getChartPrimaryLine();

		return defineChart({
			marks: [
				areaY(rows, {
					id: 'spark',
					x: 'label',
					y: 'value',
					fill: color,
					fillOpacity: 0.2,
					stroke: color,
					strokeWidth: 2
				})
			],
			x: { scale: () => scalePoint().padding(0.1), axis: false },
			y: { scale: scaleLinear, nice: true, axis: false, grid: false },
			margin: CHART_MARGINS_COMPACT
		});
	}

	const { Story } = defineMeta({
		title: 'Components/Data Display/Charts',
		component: TanStackChart,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { ariaLabel: 'Daily score, rising through the week', height: 240, initialWidth: 640 },
		argTypes: {
			height: { control: { type: 'range', min: 80, max: 400, step: 10 } }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('img', { name: /Daily score/ })).toBeInTheDocument();
	}}
>
	{#snippet template(args)}
		<div class="max-w-2xl rounded-card border border-line bg-surface p-5">
			<TanStackChart {...args} definition={lineDefinition()} />
		</div>
	{/snippet}
</Story>

<Story name="Compact sparkline">
	{#snippet template()}
		<div class="w-48 rounded-card border border-line bg-surface p-4">
			<TanStackChart
				definition={sparklineDefinition()}
				ariaLabel="Weekly trend sparkline"
				height={64}
				initialWidth={160}
			/>
		</div>
	{/snippet}
</Story>
