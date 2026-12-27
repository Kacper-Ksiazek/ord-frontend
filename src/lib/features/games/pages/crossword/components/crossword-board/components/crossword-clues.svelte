<script lang="ts">
	import type { CrosswordState } from '../../../state/crossword-state.svelte';
	import type { CrosswordWord } from '../../../utils/build-crossword-layout';
	import { Check } from 'lucide-svelte';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import { cn } from '$lib/utils/cn';

	interface Props {
		crossword: CrosswordState;
		class?: string;
	}

	let { crossword, class: className = '' }: Props = $props();

	const { words } = $derived(crossword.layout);
	const across = $derived(words.filter((word) => word.placement?.direction === 'HORIZONTAL'));
	const down = $derived(words.filter((word) => word.placement?.direction === 'VERTICAL'));

	function select(word: CrosswordWord) {
		crossword.selectWord(word);
		crossword.hasFocus = true;
	}
</script>

{#snippet clueList(props: { title: string; words: CrosswordWord[] })}
	<section class="flex flex-col gap-1">
		<h2 class="heading-6">{props.title}</h2>
		<ol class="-mx-2 flex flex-col">
			{#each props.words as word (word.id)}
				{@const isActive = word === crossword.activeWord}
				<li>
					<!-- Not a Tab stop: Tab in the grid already goes from clue to clue. -->
					<button
						type="button"
						tabindex="-1"
						aria-current={isActive ? 'true' : undefined}
						onclick={() => select(word)}
						class={cn(
							'flex w-full items-start gap-2 rounded-control border border-transparent px-2 py-1.5 text-left text-sm leading-snug text-ink-body transition-colors hover:bg-accent-soft',
							isActive && 'border-ink-muted bg-accent-soft text-ink'
						)}
						data-testid={CROSSWORD_TEST_IDS.clue(word.id)}
					>
						<span class="min-w-5 shrink-0 font-semibold text-ink tabular-nums">
							{word.placement?.number}
						</span>
						<span class="min-w-0 flex-1">
							{word.clue}
							<span class="text-ink-muted tabular-nums">({word.lengths})</span>
						</span>
						{#if crossword.isComplete(word)}
							<Check class="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" />
							<span class="sr-only">{m['features.games.crossword.word_complete']()}</span>
						{/if}
					</button>
				</li>
			{/each}
		</ol>
	</section>
{/snippet}

<div class={cn('flex flex-col gap-4', className)}>
	<p class="caption hidden pointer-fine:block">{m['features.games.crossword.keyboard_hint']()}</p>

	<div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-x-8 gap-y-4">
		{#if across.length > 0}
			{@render clueList({ title: m['features.games.crossword.across'](), words: across })}
		{/if}
		{#if down.length > 0}
			{@render clueList({ title: m['features.games.crossword.down'](), words: down })}
		{/if}
	</div>
</div>
