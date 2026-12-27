<!--
@component
The task of an exercise that is answered below its text, e.g. with a whole new sentence.
-->
<script lang="ts">
	import type { ConversationRoundCard } from '$conversations/types';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		card: ConversationRoundCard;
		id?: string;
	}

	const { card, id }: Props = $props();
</script>

<div {id} class="flex flex-col gap-1">
	{#if card.type === 'SAME_RULE' && card.hint}
		<p class="text-sm text-ink">
			{m['features.conversation.session.summary.practice.card.rule']({ rule: card.hint })}
		</p>
	{/if}

	<p class="leading-relaxed [overflow-wrap:anywhere] text-ink-muted">{card.sentence}</p>
</div>
