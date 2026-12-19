<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import type { TabsSupportedTailwindColor } from '$lib/components/navigation/tabs/tabs.types';
	import { Badge } from './index';

	const colors: TabsSupportedTailwindColor[] = [
		'gray',
		'primary',
		'red',
		'blue',
		'green',
		'purple',
		'yellow',
		'orange'
	];

	const { Story } = defineMeta({
		title: 'Components/Data Display/Badge',
		component: Badge,
		tags: ['autodocs'],
		args: { color: 'gray' },
		argTypes: {
			color: { control: 'select', options: colors }
		}
	});
</script>

<Story name="Playground">
	{#snippet template(args)}
		<Badge color={args.color}>Phrasal verb</Badge>
	{/snippet}
</Story>

<Story name="Colors">
	{#snippet template()}
		<div class="flex flex-wrap items-center gap-2">
			{#each colors as color (color)}
				<Badge {color}>{color}</Badge>
			{/each}
		</div>
	{/snippet}
</Story>
