<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import WordToIncludeChip from './word-to-include-chip.svelte';
	import type { PhraseToUse } from '$conversations/pages/session/utils/collect-phrases-to-use.types';

	const longChips: PhraseToUse[] = [
		{
			phrase: 'disappointing',
			meaning: 'not as good as you hoped',
			isUsed: false,
			type: 'VOCABULARY',
			tip: {
				word: 'disappointing',
				definition: 'not as good as you hoped',
				wordType: 'ADJECTIVE',
				exampleSentences: ['The ending was **disappointing**.'],
				register: 'NEUTRAL',
				nativeLanguageEquivalent: 'rozczarowujący'
			}
		},
		{
			phrase: 'What did you think of the ending',
			meaning: 'ask for an opinion',
			isUsed: false,
			type: 'PHRASES',
			tip: {
				phrase: 'What did you think of the ending',
				phraseType: 'LITERAL',
				meaning: 'ask for an opinion',
				exampleSentences: ['**What did you think of the ending**?'],
				register: 'NEUTRAL',
				nativeLanguageEquivalent: 'Co sądzisz o zakończeniu'
			}
		},
		{
			phrase: 'unwind',
			meaning: 'relax',
			isUsed: false,
			type: 'VOCABULARY',
			tip: {
				word: 'unwind',
				definition: 'relax',
				wordType: 'VERB',
				exampleSentences: ['I like to **unwind**.'],
				register: 'NEUTRAL',
				nativeLanguageEquivalent: 'odprężyć się'
			}
		}
	];

	const { Story } = defineMeta({
		title: 'Features/Conversations/Words to include chips',
		tags: ['autodocs', '!visual'],
		parameters: { layout: 'padded' }
	});

	function keepFocusInMessage(event: Event) {
		event.preventDefault();
	}
</script>

<!-- Mirrors composer chip row layout at narrow width (mocked tips, not production). -->
<Story
	name="No clipped chip text at 390"
	parameters={{ layout: 'padded' }}
	play={async ({ canvas }) => {
		const chips = canvas.getAllByTestId('word-to-include');
		expect(chips.length).toBeGreaterThanOrEqual(3);

		for (const chip of chips) {
			const label = chip.querySelector('span.whitespace-nowrap');
			expect(label).toBeTruthy();
			const el = label as HTMLElement;
			expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth + 1);
		}
	}}
>
	<div
		class="flex w-full min-w-0 flex-wrap items-center gap-2 p-1"
		style="max-width: 390px"
		data-testid="words-to-include-row"
	>
		<span class="shrink-0 text-xs font-medium text-ink-muted">Words to include</span>
		{#each longChips as item (item.phrase)}
			<WordToIncludeChip {item} isIncluded={false} {keepFocusInMessage} />
		{/each}
	</div>
</Story>
