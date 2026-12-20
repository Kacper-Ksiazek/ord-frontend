<script lang="ts">
	import { browser } from '$app/env';
	import type { ConversationType } from '$conversations/types';
	import { ConversationTypeCard } from './components';
	import {
		CONVERSATION_TYPES,
		DISABLED_CONVERSATION_TYPES
	} from '$conversations/shared/constants/enum-values';
	import {
		getCreateConversationPayload,
		setCreateConversationPayload,
		topicPickerStore
	} from '$conversations/pages/create/stores';
	import {
		clearDefaultConversationTypeFromStorage,
		readDefaultConversationTypeFromStorage,
		writeDefaultConversationTypeToStorage
	} from '$conversations/pages/create/utils/default-conversation-type-storage';
	import CompactViewToggle from '$conversations/pages/create/components/compact-view-toggle.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { getConversationTypeMessages } from '$conversations/shared/utils';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

	const selectedType = $derived(getCreateConversationPayload());
	let compactView = $state(true);

	let preferredType = $state<ConversationType | null>(
		browser ? readDefaultConversationTypeFromStorage() : null
	);

	function handleToggleDefault(type: ConversationType) {
		if (preferredType === type) {
			clearDefaultConversationTypeFromStorage();
			preferredType = null;

			const currentPayload = getCreateConversationPayload();

			if (currentPayload.type === type) {
				setCreateConversationPayload({ type: undefined });
				topicPickerStore.resetCustomState();
			}
		} else {
			writeDefaultConversationTypeToStorage(type);
			preferredType = type;

			const currentPayload = getCreateConversationPayload();

			if (currentPayload.type !== type) {
				setCreateConversationPayload({ type, topic: undefined });
				topicPickerStore.resetCustomState();
			} else {
				setCreateConversationPayload({ type });
			}
		}
	}
</script>

<div class="-m-2 flex h-full min-h-0 flex-col gap-4 overflow-y-auto p-2">
	<div class="flex shrink-0 flex-wrap items-center justify-between gap-3">
		<p class="min-w-0 text-sm text-ink-muted">
			{m['features.conversation.create.step-1.description']()}
		</p>

		<CompactViewToggle
			bind:checked={compactView}
			label={m['features.conversation.create.step-1.compact_view_label']()}
			ariaLabel={m['features.conversation.create.step-1.compact_view_aria_label']()}
		/>
	</div>

	<section
		role="group"
		aria-label={m['features.conversation.create.step-1.header']()}
		class="grid w-full grid-cols-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-3"
		data-testid={E2E_TEST_IDS.createConversation.stepType}
	>
		{#each CONVERSATION_TYPES as type (type)}
			{@const isSelected = selectedType.type === type}
			{@const disabled = DISABLED_CONVERSATION_TYPES.has(type)}
			{@const { label, description } = getConversationTypeMessages(type)}

			<ConversationTypeCard
				{type}
				{label}
				{description}
				{disabled}
				compact={compactView}
				{isSelected}
				isPreferredDefault={preferredType === type}
				onToggleDefault={disabled ? undefined : () => handleToggleDefault(type)}
				onclick={() => {
					const currentPayload = getCreateConversationPayload();
					// Reset topic only if the type is actually changing
					if (currentPayload.type !== type) {
						setCreateConversationPayload({ type, topic: undefined });
						topicPickerStore.resetCustomState();
					} else {
						setCreateConversationPayload({ type });
					}
				}}
			/>
		{/each}
	</section>
</div>
