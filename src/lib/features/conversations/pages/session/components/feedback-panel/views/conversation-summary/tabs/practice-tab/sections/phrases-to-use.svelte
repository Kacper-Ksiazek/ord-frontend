<script lang="ts">
	import { Check, MessageCircle } from 'lucide-svelte';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { Pill } from '$lib/components/data-display';
	import { getMessagesContext } from '$conversations/pages/session/contexts/messages-context.svelte';
	import { getPracticeContext } from '$conversations/pages/session/contexts/practice-context.svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import {
		collectPhrasesToUse,
		SUGGESTED_PHRASES_COUNT
	} from '$conversations/pages/session/utils/collect-phrases-to-use';

	const messagesContext = getMessagesContext();
	const practice = getPracticeContext();

	const phrases = $derived(collectPhrasesToUse(messagesContext.messages, practice.usedPhrases));
	const suggested = $derived(
		phrases.filter((phrase) => !phrase.isUsed).slice(0, SUGGESTED_PHRASES_COUNT)
	);
	const used = $derived(phrases.filter((phrase) => phrase.isUsed));
</script>

<Panel gap="sm" class="shrink-0" dataTestId={E2E_TEST_IDS.session.practicePhrases}>
	<SectionHeader
		icon={MessageCircle}
		level="h3"
		title={m['features.conversation.session.summary.practice.phrases.title']()}
	/>

	{#if phrases.length === 0}
		<p class="text-sm text-ink-muted">
			{m['features.conversation.session.summary.practice.phrases.empty']()}
		</p>
	{/if}

	{#if suggested.length > 0}
		<ul class="flex flex-col divide-y divide-line-subtle">
			{#each suggested as { phrase, meaning } (phrase)}
				<li class="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
					<span class="font-semibold text-ink">{phrase}</span>
					<span class="text-sm text-ink-muted">{meaning}</span>
				</li>
			{/each}
		</ul>
	{/if}

	{#if used.length > 0}
		<div class="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
			<span>{m['features.conversation.session.summary.practice.phrases.used']()}</span>
			{#each used as { phrase } (phrase)}
				<Pill icon={Check} tone="score-perfect">{phrase}</Pill>
			{/each}
		</div>
	{/if}
</Panel>
