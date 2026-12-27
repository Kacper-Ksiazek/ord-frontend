<script lang="ts">
	import type { CrosswordState } from '../../../state/crossword-state.svelte';
	import type { CrosswordGridCell } from '../../../utils/build-crossword-layout';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import { cn } from '$lib/utils/cn';
	import { getCrosswordWordLabel } from '../../../utils/get-crossword-word-label';
	import CrosswordCell from './crossword-cell.svelte';

	interface Props {
		crossword: CrosswordState;
	}

	let { crossword }: Props = $props();

	/** "3 across, letter 2 of 7. 5 down, letter 1 of 4. part of the final word" */
	function describeCell(cell: CrosswordGridCell): string {
		// The word being solved first, so a screen reader says the direction right away.
		const words = [...cell.words].sort(
			(a, b) => Number(b === crossword.activeWord) - Number(a === crossword.activeWord)
		);

		return [
			...words.map((word) =>
				m['features.games.crossword.cell.position']({
					word: getCrosswordWordLabel(word),
					position: word.cells.indexOf(cell) + 1,
					length: word.cells.length
				})
			),
			cell.isInFinalWord && m['features.games.crossword.cell.in_final_word'](),
			cell.given && m['features.games.crossword.cell.given']()
		]
			.filter(Boolean)
			.join('. ');
	}
</script>

<!-- Large grids scroll here, never the page. The padding keeps the outline of edge cells visible. -->
<div
	role="group"
	aria-label={m['features.games.crossword.grid_label']()}
	class="max-w-full overflow-x-auto overscroll-x-contain p-0.5"
>
	<div class="flex w-max flex-col">
		{#each crossword.layout.rows as row, y (y)}
			<div class="flex not-first:-mt-px">
				{#each row as cell, x (x)}
					{#if cell}
						<CrosswordCell
							{crossword}
							{cell}
							label={describeCell(cell)}
							isActive={crossword.activeWord.placement !== null && crossword.activeCell === cell}
							number={cell.number}
							isCircled={cell.isInFinalWord}
							class={cn(
								x > 0 && '-ml-px',
								cell.hasWallLeft && 'border-l-3 border-l-ink',
								cell.hasWallAbove && 'border-t-3 border-t-ink'
							)}
							onSelect={() => crossword.selectCell(cell)}
							dataTestId={CROSSWORD_TEST_IDS.cell(x, y)}
						/>
					{:else}
						<div class={cn('size-9 shrink-0', x > 0 && '-ml-px')}></div>
					{/if}
				{/each}
			</div>
		{/each}
	</div>
</div>
