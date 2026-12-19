<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, waitFor } from 'storybook/test';
	import { ScrollableWrapper } from './index';

	const rows = Array.from({ length: 24 }, (_, index) => `Row ${index + 1}`);

	const { Story } = defineMeta({
		title: 'Components/Layout/Scrollable wrapper',
		component: ScrollableWrapper,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { wrapperClass: '', contentClass: 'gap-2' }
	});
</script>

<Story
	name="Playground"
	play={async ({ canvasElement }) => {
		const container = canvasElement.querySelector<HTMLElement>('[class*="overflow-y-auto"]');

		await expect(container).not.toBeNull();
		await waitFor(() => expect(container?.style.maskImage).toContain('linear-gradient'));

		container?.scrollTo({ top: container.scrollHeight });
		await waitFor(() => expect(container?.style.maskImage).toContain('transparent 0'));
	}}
>
	{#snippet template(args)}
		<div class="h-64 w-72 rounded-card border border-line bg-surface p-3">
			<ScrollableWrapper wrapperClass={args.wrapperClass} contentClass={args.contentClass}>
				{#each rows as row (row)}
					<!-- Focusable rows keep the scroll region keyboard reachable (axe). -->
					<button
						type="button"
						class="rounded-control border border-line px-3 py-2 text-left text-sm text-ink">{row}</button
					>
				{/each}
			</ScrollableWrapper>
		</div>
	{/snippet}
</Story>

<Story name="Short content (no fade)">
	{#snippet template()}
		<div class="h-64 w-72 rounded-card border border-line bg-surface p-3">
			<ScrollableWrapper contentClass="gap-2">
				{#each rows.slice(0, 3) as row (row)}
					<div class="rounded-control border border-line px-3 py-2 text-sm text-ink">{row}</div>
				{/each}
			</ScrollableWrapper>
		</div>
	{/snippet}
</Story>
