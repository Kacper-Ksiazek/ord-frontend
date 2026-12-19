<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import ContentCard from './content-card.svelte';

	const { Story } = defineMeta({
		title: 'Components/Layout/Content card',
		component: ContentCard,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { class: 'border border-line bg-surface p-5 gap-2' }
	});
</script>

<Story name="Playground">
	{#snippet template(args)}
		<div class="max-w-md">
			<ContentCard class={args.class}>
				<h3 class="heading-6">Content card</h3>
				<p class="text-sm text-ink-body">
					Only provides the card radius, a flex column, and full width. Surface and padding come from the
					caller.
				</p>
			</ContentCard>
		</div>
	{/snippet}
</Story>
