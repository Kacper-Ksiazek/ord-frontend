<script lang="ts">
	import type { ConversationRoundCard } from '$conversations/types';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		card: ConversationRoundCard;
		id?: string;
	}

	const { card, id }: Props = $props();

	const GAP = '___';

	/** The part to mark: the learner's own mistake or the gap. */
	const marked = $derived(card.type === 'FILL_GAP' ? GAP : card.phrase);
	const markedStart = $derived(marked ? card.sentence.indexOf(marked) : -1);
	const before = $derived(card.sentence.slice(0, markedStart));
	const after = $derived(card.sentence.slice(markedStart + (marked?.length ?? 0)));
</script>

<div {id} class="flex flex-col gap-1">
	{#if card.type === 'SAME_RULE' && card.hint}
		<p class="text-sm text-ink">
			{m['features.conversation.session.summary.practice.card.rule']({ rule: card.hint })}
		</p>
	{/if}

	<p class="leading-relaxed [overflow-wrap:anywhere] text-ink-muted">
		{#if markedStart === -1}
			{card.sentence}
		{:else if card.type === 'FILL_GAP'}
			{before}<span class="inline-block w-16 border-b-2 border-ink-muted"
				><span class="sr-only">{m['features.conversation.session.summary.practice.card.gap']()}</span
				></span
			>{after}
		{:else}
			{before}<mark
				class="bg-transparent font-medium text-ink underline decoration-danger decoration-dotted decoration-2 underline-offset-4"
				>{marked}</mark
			>{after}
		{/if}
	</p>

	{#if card.type === 'FILL_GAP' && card.hint}
		<p class="text-sm text-ink">
			{m['features.conversation.session.summary.practice.card.meaning']({ meaning: card.hint })}
		</p>
	{/if}
</div>
