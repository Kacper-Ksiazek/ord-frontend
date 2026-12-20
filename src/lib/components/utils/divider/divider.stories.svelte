<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Divider } from './index';

	const { Story } = defineMeta({
		title: 'Components/Layout/Divider',
		component: Divider,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { orientation: 'horizontal', color: 'bg-line' },
		argTypes: {
			orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
			color: { control: 'text' }
		}
	});
</script>

<Story name="Playground">
	{#snippet template(args)}
		<div
			class={args.orientation === 'vertical' ? 'flex h-16 items-stretch' : 'flex max-w-sm flex-col'}
		>
			<span class="text-sm text-ink-body">Before</span>
			<Divider {...args} />
			<span class="text-sm text-ink-body">After</span>
		</div>
	{/snippet}
</Story>

<Story name="Orientations">
	{#snippet template()}
		<div class="flex max-w-sm flex-col gap-6">
			<div class="flex flex-col">
				<span class="text-sm text-ink-body">Above</span>
				<Divider />
				<span class="text-sm text-ink-body">Below</span>
			</div>
			<div class="flex h-10 items-stretch">
				<span class="self-center text-sm text-ink-body">Left</span>
				<Divider orientation="vertical" />
				<span class="self-center text-sm text-ink-body">Right</span>
			</div>
		</div>
	{/snippet}
</Story>
