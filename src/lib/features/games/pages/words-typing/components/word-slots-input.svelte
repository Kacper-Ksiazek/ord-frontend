<!--
@component
The answer is written straight into the dashes of the word. A real, transparent text field lies over
them, so the keyboard, the phone keyboard, pasting and screen readers work as in any other field.
-->
<script lang="ts">
	import { WORDS_TYPING_TEST_IDS } from '$games/testing/words-typing.test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import { cn } from '$lib/utils/cn';
	import { addSkippedSeparators, fillPattern, type PatternSlot } from '../utils/fill-pattern';

	interface Props {
		/** Every hidden letter is `*`; revealed letters, spaces, hyphens and apostrophes are visible. */
		word: string;
		value: string;
	}

	let { word, value = $bindable() }: Props = $props();

	const id = $props.id();
	const letterCount = $derived(word.match(/[\p{L}\p{N}*]/gu)?.length ?? 0);

	/** Split at spaces, so a phrase wraps between its words. */
	const words = $derived.by(() => {
		const result: { slot: PatternSlot; index: number }[][] = [[]];

		for (const [index, slot] of fillPattern(word, value).entries()) {
			if (slot.character === ' ') result.push([]);
			else result.at(-1)?.push({ slot, index });
		}

		return result;
	});

	function handleInput(event: Event & { currentTarget: HTMLInputElement }) {
		value = addSkippedSeparators(word, value, event.currentTarget.value);
		event.currentTarget.value = value;
	}
</script>

<div class="flex max-w-full flex-col items-center gap-3">
	<div class="group relative flex w-fit max-w-full flex-wrap justify-center gap-x-6 gap-y-3">
		{#each words as slots, wordIndex (wordIndex)}
			<span class="flex flex-wrap justify-center gap-1.5" aria-hidden="true">
				{#each slots as { slot, index } (index)}
					<span
						class={cn(
							'flex h-11 min-w-6 items-center justify-center border-b-2 text-2xl font-semibold transition-colors',
							slot.kind === 'typed' ? 'border-ink text-ink' : 'border-line text-ink-muted',
							slot.kind === 'given' && 'border-transparent',
							index === value.length && 'group-focus-within:border-ink'
						)}>{slot.character}</span
					>
				{/each}
			</span>
		{/each}

		<input
			type="text"
			class="absolute inset-0 size-full cursor-text border-0 bg-transparent text-2xl text-transparent caret-transparent outline-none selection:bg-transparent"
			aria-label={m['features.games.words-typing.answer_label']()}
			aria-describedby={id}
			data-testid={WORDS_TYPING_TEST_IDS.input}
			{value}
			oninput={handleInput}
		/>
	</div>

	<p {id} class="caption tabular-nums">
		<span class="sr-only">{m['features.games.words-typing.pattern']({ word })}</span>
		{m['features.games.words-typing.letters']({ count: letterCount })}
	</p>
</div>
