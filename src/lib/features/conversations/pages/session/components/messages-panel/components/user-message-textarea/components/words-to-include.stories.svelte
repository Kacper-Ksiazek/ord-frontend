<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import WordsToIncludeStoryHost from './words-to-include-story-host.svelte';

	const { Story } = defineMeta({
		title: 'Features/Conversations/Words to include',
		tags: ['autodocs', '!visual'],
		parameters: { layout: 'padded' }
	});

	function assertChipsFullyVisible(container: HTMLElement) {
		const chips = container.querySelectorAll<HTMLElement>('[data-testid="word-to-include"]');
		expect(chips.length).toBeGreaterThanOrEqual(2);

		const containerRect = container.getBoundingClientRect();

		for (const chip of chips) {
			const rect = chip.getBoundingClientRect();
			expect(rect.left).toBeGreaterThanOrEqual(containerRect.left - 0.5);
			expect(rect.right).toBeLessThanOrEqual(containerRect.right + 0.5);
			expect(rect.top).toBeGreaterThanOrEqual(containerRect.top - 0.5);
			expect(rect.bottom).toBeLessThanOrEqual(containerRect.bottom + 0.5);

			const label = chip.querySelector('span.whitespace-nowrap');
			expect(label).toBeTruthy();
			const el = label as HTMLElement;
			expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth + 1);
		}
	}
</script>

<Story
	name="Chips fully visible at 390"
	play={async ({ canvas }) => {
		const container = canvas.getByTestId('words-chips-story-container');
		assertChipsFullyVisible(container);
	}}
>
	<WordsToIncludeStoryHost maxWidthPx={390} />
</Story>

<Story
	name="Chips fully visible at 680"
	play={async ({ canvas }) => {
		const container = canvas.getByTestId('words-chips-story-container');
		assertChipsFullyVisible(container);
	}}
>
	<WordsToIncludeStoryHost maxWidthPx={680} />
</Story>
