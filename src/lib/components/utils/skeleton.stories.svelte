<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Skeleton from './skeleton.svelte';

	const { Story } = defineMeta({
		title: 'Components/Feedback/Skeleton',
		component: Skeleton,
		tags: ['autodocs'],
		args: { class: 'h-6 w-48' },
		argTypes: { class: { control: 'text' } }
	});
</script>

<Story name="Playground" />

<Story name="Shapes">
	{#snippet template()}
		<div class="flex w-72 flex-col gap-4 rounded-card border border-line bg-surface p-5">
			<div class="flex items-center gap-3">
				<Skeleton class="size-10 shrink-0 rounded-full" />
				<div class="flex flex-1 flex-col gap-2">
					<Skeleton class="h-3 w-2/3" />
					<Skeleton class="h-3 w-1/3" />
				</div>
			</div>
			<Skeleton class="h-20" />
		</div>
	{/snippet}
</Story>
