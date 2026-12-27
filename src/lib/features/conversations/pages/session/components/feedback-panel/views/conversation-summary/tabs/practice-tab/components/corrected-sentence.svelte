<!--
@component
The sentence of an exercise with the right words already in place, so nothing has to be compared by eye.
-->
<script lang="ts">
	import type { ConversationRoundCard } from '$conversations/types';
	import { cn } from '$lib/utils/cn';
	import { splitSentence } from '../utils/split-sentence';

	interface Props {
		card: ConversationRoundCard;
		correctAnswer: string;
		/** Struck through before the right words. */
		wrongAnswer?: string | null;
		class?: string;
	}

	const { card, correctAnswer, wrongAnswer, class: className = '' }: Props = $props();

	const parts = $derived(splitSentence(card));
</script>

<p class={cn('[overflow-wrap:anywhere]', className)}>
	{#if parts}
		{parts.before}{#if wrongAnswer}<del class="mr-1.5 text-ink-muted decoration-danger"
				>{wrongAnswer}</del
			>{/if}<strong
			class="font-semibold text-ink underline decoration-score-high decoration-2 underline-offset-4"
			>{correctAnswer}</strong
		>{parts.after}
	{:else}
		<strong class="font-medium text-ink">{correctAnswer}</strong>
	{/if}
</p>
