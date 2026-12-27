<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		/** Every hidden letter is `*`; revealed letters, spaces, hyphens and apostrophes are visible. */
		word: string;
	}

	let { word }: Props = $props();

	const HIDDEN_LETTER = '*';

	const letterCount = $derived(word.match(/[\p{L}\p{N}*]/gu)?.length ?? 0);
</script>

<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
	<div
		role="img"
		aria-label={m['features.games.words-typing.pattern']({ word })}
		class="flex min-w-0 flex-wrap gap-x-5 gap-y-2"
	>
		{#each word.split(' ') as part, partIndex (partIndex)}
			<span class="flex min-w-0 flex-wrap gap-1">
				{#each part as character, index (index)}
					{#if character === HIDDEN_LETTER}
						<span class="h-6 w-4 border-b-2 border-ink-subtle"></span>
					{:else}
						<span class="h-6 min-w-4 text-center leading-6 font-semibold text-ink">{character}</span>
					{/if}
				{/each}
			</span>
		{/each}
	</div>

	<p class="caption tabular-nums">
		{m['features.games.words-typing.letters']({ count: letterCount })}
	</p>
</div>
