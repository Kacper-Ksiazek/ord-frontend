<script lang="ts">
	import ConversationTypeIcon from '$conversations/shared/components/conversation-type-icon.svelte';
	import ConversationToneIcon from '$conversations/shared/components/conversation-tone-icon.svelte';
	import { DropdownSelect } from '$lib/components/forms/dropdown-select';
	import type { DropdownSelectOption } from '$lib/components/forms/dropdown-select';
	import type { ConversationAITone, ConversationType } from '$conversations/types';
	import {
		CONVERSATION_TONES,
		CONVERSATION_TYPES,
		DISABLED_CONVERSATION_TYPES
	} from '$conversations/shared/constants/enum-values';
	import {
		getCreateConversationPayload,
		setCreateConversationPayload,
		topicPickerStore
	} from '$conversations/pages/create/stores';
	import { getConversationTypeLabel, getConversationToneLabel } from '$conversations/shared/utils';
	import * as m from '$lib/paraglide/messages.js';
	import { EditableSelectionSummaryCard } from './components';

	const payload = getCreateConversationPayload();
	const selectedConversationType = $derived(payload.type);
	const selectedConversationTone = $derived(payload.tone);

	// "Coming soon" types are not selectable, so they are not offered here (see the type step).
	const typeOptions = $derived<DropdownSelectOption<ConversationType>[]>(
		CONVERSATION_TYPES.filter((type) => !DISABLED_CONVERSATION_TYPES.has(type)).map((type) => ({
			label: getConversationTypeLabel(type),
			value: type
		}))
	);

	const toneOptions = $derived<DropdownSelectOption<ConversationAITone>[]>(
		CONVERSATION_TONES.map((tone) => ({ label: getConversationToneLabel(tone), value: tone }))
	);

	function selectConversationType(type: ConversationType) {
		// Reset the topic only when the type actually changes.
		if (payload.type !== type) {
			setCreateConversationPayload({ type, topic: undefined });
			topicPickerStore.resetCustomState();
		}
	}

	function selectConversationTone(tone: ConversationAITone) {
		setCreateConversationPayload({ tone });
	}
</script>

{#if selectedConversationType || selectedConversationTone}
	<div class="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
		{#if selectedConversationType}
			<EditableSelectionSummaryCard
				label={m['features.conversation.create.step-3.selected_type.label']()}
			>
				<DropdownSelect
					value={selectedConversationType}
					options={typeOptions}
					ariaLabel={m['features.conversation.create.step-3.summary_cards.edit_type.aria_label']()}
					onValueChange={selectConversationType}
				>
					{#snippet optionLeading(option)}
						<ConversationTypeIcon conversationType={option.value} class="size-5 shrink-0" />
					{/snippet}
				</DropdownSelect>
			</EditableSelectionSummaryCard>
		{/if}

		{#if selectedConversationTone}
			<EditableSelectionSummaryCard
				label={m['features.conversation.create.step-3.selected_tone.label']()}
			>
				<DropdownSelect
					value={selectedConversationTone}
					options={toneOptions}
					ariaLabel={m['features.conversation.create.step-3.summary_cards.edit_tone.aria_label']()}
					onValueChange={selectConversationTone}
				>
					{#snippet optionLeading(option)}
						<ConversationToneIcon tone={option.value} class="size-5 shrink-0" />
					{/snippet}
				</DropdownSelect>
			</EditableSelectionSummaryCard>
		{/if}
	</div>
{/if}
