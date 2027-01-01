<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import WordsToIncludeStoryHost from './words-to-include-story-host.svelte';

	const { Story } = defineMeta({
		title: 'Features/Conversations/Words to include',
		tags: ['autodocs', '!visual'],
		parameters: { layout: 'padded' }
	});

	function assertChipLabelsNotTruncated(container: HTMLElement) {
		const chips = container.querySelectorAll<HTMLElement>('[data-testid="word-to-include"]');
		expect(chips.length).toBeGreaterThanOrEqual(2);

		for (const chip of chips) {
			const label = chip.querySelector('span.whitespace-nowrap');
			expect(label).toBeTruthy();
			const el = label as HTMLElement;
			expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth + 1);
		}
	}

	function assertChipsFullyVisible(container: HTMLElement) {
		assertChipLabelsNotTruncated(container);

		const row = container.querySelector<HTMLElement>('[data-testid="words-to-include"]');
		expect(row).not.toBeNull();
		if (!row) return;

		const containerRect = container.getBoundingClientRect();

		for (const chip of container.querySelectorAll<HTMLElement>('[data-testid="word-to-include"]')) {
			const rect = chip.getBoundingClientRect();
			expect(rect.left).toBeGreaterThanOrEqual(containerRect.left - 0.5);
			expect(rect.right).toBeLessThanOrEqual(containerRect.right + 0.5);
			expect(rect.top).toBeGreaterThanOrEqual(containerRect.top - 0.5);
			expect(rect.bottom).toBeLessThanOrEqual(containerRect.bottom + 0.5);
		}

		expect(row.getBoundingClientRect().height).toBeLessThanOrEqual(44);
	}

	function assertCompactHorizontalRow(container: HTMLElement) {
		assertChipLabelsNotTruncated(container);

		const row = container.querySelector<HTMLElement>('[data-testid="words-to-include"]');
		expect(row).not.toBeNull();
		if (!row) return;

		expect(row.getAttribute('data-collapsed')).toBe('false');
		expect(row.getBoundingClientRect().height).toBeLessThanOrEqual(44);

		const chips = [...container.querySelectorAll<HTMLElement>('[data-testid="word-to-include"]')];
		const tops = chips.map((chip) => chip.getBoundingClientRect().top);
		expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(2);

		const containerRect = container.getBoundingClientRect();
		const first = chips[0].getBoundingClientRect();
		expect(first.left).toBeGreaterThanOrEqual(containerRect.left - 0.5);
		expect(first.right).toBeLessThanOrEqual(containerRect.right + 0.5);

		const scrollStrip = container.querySelector<HTMLElement>(
			'[data-testid="words-to-include-scroll"]'
		);
		expect(scrollStrip).not.toBeNull();
		if (!scrollStrip) return;
		expect(scrollStrip.scrollWidth).toBeGreaterThan(scrollStrip.clientWidth);

		const fade = container.querySelector<HTMLElement>('[data-testid="words-to-include-scroll-fade"]');
		expect(fade).toBeTruthy();
	}
</script>

<Story
	name="Chips fully visible at 390"
	play={async ({ canvas }) => {
		const container = canvas.getByTestId('words-chips-story-container');
		assertCompactHorizontalRow(container);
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