<script lang="ts">
	import type { CrosswordState } from '../../../state/crossword-state.svelte';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import { getCrosswordWordLabel } from '../../../utils/get-crossword-word-label';
	import CrosswordCell from './crossword-cell.svelte';

	interface Props {
		crossword: CrosswordState;
	}

	let { crossword }: Props = $props();

	const word = $derived(crossword.layout.finalWord);

	function describeCell(index: number): string {
		return [
			m['features.games.crossword.cell.position']({
				word: getCrosswordWordLabel(word),
				position: index + 1,
				length: word.cells.length
			}),
			word.cells[index].given && m['features.games.crossword.cell.given']()
		]
			.filter(Boolean)
			.join('. ');
	}
</script>

<section class="flex flex-col gap-3" aria-labelledby="crossword-final-word-title">
	<div>
		<h2 id="crossword-final-word-title" class="heading-6">
			{m['features.games.crossword.final_word']()}
		</h2>
		{#if crossword.hasHiddenFinalLetters}
			<p class="text-sm text-ink-muted">{m['features.games.crossword.final_word_hint']()}</p>
		{/if}
	</div>

	<p class="body-small">
		{word.clue}
		<span class="text-ink-muted tabular-nums">({word.lengths})</span>
	</p>

	<div class="flex flex-wrap gap-1">
		{#each word.cells as cell, index (index)}
			<CrosswordCell
				{crossword}
				{cell}
				label={describeCell(index)}
				isActive={crossword.activeWord === word && crossword.activeIndex === index}
				isCircled={cell.given === null}
				onSelect={() => crossword.selectFinalWordLetter(index)}
				dataTestId={CROSSWORD_TEST_IDS.finalWordCell(index)}
			/>
		{/each}
	</div>
</section>
