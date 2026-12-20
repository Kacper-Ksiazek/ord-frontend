<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import AiSkeleton from './ai-skeleton.svelte';

	const { Story } = defineMeta({
		title: 'Components/Feedback/AI skeleton',
		component: AiSkeleton,
		tags: ['autodocs'],
		args: { class: 'h-6 w-48' },
		argTypes: { class: { control: 'text' } }
	});
</script>

<Story name="Playground" />

<Story name="Shapes">
	{#snippet template()}
		<div class="flex w-72 flex-col gap-3 rounded-card border border-line bg-surface p-5">
			<AiSkeleton class="h-3 w-1/2" />
			<AiSkeleton class="h-16" />
			<AiSkeleton class="h-3 w-3/4" />
		</div>
	{/snippet}
</Story>
