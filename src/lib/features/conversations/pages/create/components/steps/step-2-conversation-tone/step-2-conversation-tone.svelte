<script lang="ts">
	import { browser } from '$app/env';
	import type { ConversationAITone } from '$conversations/types';
	import { ToneCard } from './components';
	import { CONVERSATION_TONES } from '$conversations/shared/constants/enum-values';
	import {
		getCreateConversationPayload,
		setCreateConversationPayload
	} from '$conversations/pages/create/stores';
	import {
		clearDefaultConversationToneFromStorage,
		readDefaultConversationToneFromStorage,
		writeDefaultConversationToneToStorage
	} from '$conversations/pages/create/utils/default-conversation-tone-storage';
	import CompactViewToggle from '$conversations/pages/create/components/compact-view-toggle.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { getConversationToneMessages } from '$conversations/shared/utils';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

	const selectedPayload = $derived(getCreateConversationPayload());
	let compactView = $state(true);

	let preferredTone = $state<ConversationAITone | null>(
		browser ? readDefaultConversationToneFromStorage() : null
	);

	function handleToggleDefault(tone: ConversationAITone) {
		if (preferredTone === tone) {
			clearDefaultConversationToneFromStorage();
			preferredTone = null;

			const currentPayload = getCreateConversationPayload();

			if (currentPayload.tone === tone) {
				setCreateConversationPayload({ tone: undefined });
			}
		} else {
			writeDefaultConversationToneToStorage(tone);
			preferredTone = tone;
			setCreateConversationPayload({ tone });
		}
	}
</script>

<div class="-m-2 flex h-full min-h-0 flex-col gap-4 overflow-y-auto p-2">
	<div class="flex shrink-0 flex-wrap items-center justify-between gap-3">
		<p class="min-w-0 text-sm text-ink-muted">
			{m['features.conversation.create.step-2.description']()}
		</p>

		<CompactViewToggle
			bind:checked={compactView}
			label={m['features.conversation.create.step-2.compact_view_label']()}
			ariaLabel={m['features.conversation.create.step-2.compact_view_aria_label']()}
		/>
	</div>

	<section
		role="group"
		aria-label={m['features.conversation.create.step-2.header']()}
		class="grid w-full grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3"
		data-testid={E2E_TEST_IDS.createConversation.stepTone}
	>
		{#each CONVERSATION_TONES as tone (tone)}
			{@const isSelected = selectedPayload.tone === tone}
			{@const { label, description } = getConversationToneMessages(tone)}

			<ToneCard
				{tone}
				{label}
				{description}
				compact={compactView}
				{isSelected}
				isPreferredDefault={preferredTone === tone}
				onToggleDefault={() => handleToggleDefault(tone)}
				onclick={() => {
					setCreateConversationPayload({ tone });
				}}
			/>
		{/each}
	</section>
</div>
