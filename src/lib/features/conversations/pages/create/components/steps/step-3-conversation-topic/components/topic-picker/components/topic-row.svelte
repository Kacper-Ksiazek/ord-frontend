<script lang="ts">
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { cn } from '$lib/utils/cn';
	import { Bookmark, Minus } from 'lucide-svelte';
	import {
		getCreateConversationPayload,
		setCreateConversationPayload,
		topicPickerStore
	} from '$conversations/pages/create/stores';
	import * as m from '$lib/paraglide/messages.js';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import TopicCheckIndicator from './topic-check-indicator.svelte';

	interface TopicRowProps {
		index: number;
		topic: string;
		isPinned: boolean;
		isSelected: boolean;
		onclick: () => void;
	}

	const { index, topic, isPinned, isSelected, onclick }: TopicRowProps = $props();

	function removeTopic() {
		const payload = getCreateConversationPayload();

		if (!payload.type) {
			return;
		}

		topicPickerStore.removeTopicFromList(payload.type, topic);

		if (payload.topic === topic) {
			setCreateConversationPayload({ topic: undefined });
		}
	}

	function handlePinToggle() {
		const payload = getCreateConversationPayload();

		if (!payload.type) {
			return;
		}

		if (isPinned) {
			topicPickerStore.unpinTopic(payload.type, topic);
		} else {
			topicPickerStore.pinTopic(payload.type, topic);
		}
	}

	const saveForLaterLabel = $derived(
		isPinned
			? m['features.conversation.create.step-3.topic_picker.topic_row.unpin_tooltip']()
			: m['features.conversation.create.step-3.topic_picker.topic_row.pin_tooltip']()
	);
</script>

<!--
	Dense row ported from #75. The row is a plain container; the select target (check box + topic)
	and the bookmark / remove buttons are siblings, so there is no interactive control nested in
	another one. The check box is decorative: the select button carries `aria-pressed`.
	Pinning never reorders the list.
-->
<div
	class={cn(
		'flex items-center gap-1 rounded-control border border-line bg-surface p-2 pl-3 transition-colors',
		isSelected ? 'border-ink' : 'hover:bg-accent-soft'
	)}
>
	<button
		type="button"
		aria-pressed={isSelected}
		data-testid={E2E_TEST_IDS.createConversation.topicRow(index)}
		class={cn(
			'flex min-w-0 flex-1 items-center gap-3 rounded-chip py-1 text-left',
			isSelected ? 'cursor-default text-ink' : 'cursor-pointer text-ink-muted'
		)}
		{onclick}
	>
		<TopicCheckIndicator checked={isSelected} />
		<span class="min-w-0 flex-1 text-sm leading-snug font-medium text-ink">{topic}</span>
	</button>

	<IconButton
		icon={Bookmark}
		ariaLabel={saveForLaterLabel}
		tooltip={saveForLaterLabel}
		type="OUTLINED"
		variant="TEXT"
		class="size-8 shrink-0 border-none"
		iconClass={cn('size-4', isPinned && 'fill-current text-ink')}
		onClick={handlePinToggle}
	/>

	<IconButton
		icon={Minus}
		ariaLabel={m['features.conversation.create.step-3.topic_picker.topic_row.remove_tooltip']()}
		tooltip={m['features.conversation.create.step-3.topic_picker.topic_row.remove_tooltip']()}
		type="OUTLINED"
		variant="TEXT"
		class="size-8 shrink-0 border-none"
		iconClass="size-4"
		onClick={removeTopic}
	/>
</div>
