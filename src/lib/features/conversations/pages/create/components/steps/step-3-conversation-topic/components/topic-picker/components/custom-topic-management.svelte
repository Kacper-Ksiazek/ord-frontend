<script lang="ts">
	import { onMount } from 'svelte';
	import { PenLine } from 'lucide-svelte';
	import { Input } from '$lib/components/forms/input';
	import { cn } from '$lib/utils/cn';
	import {
		getCreateConversationPayload,
		setCreateConversationPayload,
		topicPickerStore
	} from '$conversations/pages/create/stores';
	import * as m from '$lib/paraglide/messages.js';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import TopicCheckIndicator from './topic-check-indicator.svelte';

	let userTopicInput = $state('');

	const hasConversationType = $derived(Boolean(getCreateConversationPayload().type));
	const isOwnTopicSelected = $derived(topicPickerStore.useOwnTopic);

	function syncPayloadTopicFromInput() {
		const trimmed = userTopicInput.trim();
		setCreateConversationPayload({ topic: trimmed || undefined });
	}

	function setUseOwnTopic(next: boolean) {
		topicPickerStore.useOwnTopic = next;

		if (next) {
			syncPayloadTopicFromInput();

			return;
		}

		const payload = getCreateConversationPayload();
		const list = payload.type ? topicPickerStore.getAllTopics(payload.type) : [];
		const current = payload.topic;

		if (current && !list.includes(current)) {
			setCreateConversationPayload({ topic: undefined });
		}
	}

	function handleCustomTopicInput() {
		// Typing in the field is an explicit choice of the own topic, so select it.
		if (!topicPickerStore.useOwnTopic && userTopicInput.trim()) {
			topicPickerStore.useOwnTopic = true;
		}

		if (topicPickerStore.useOwnTopic) {
			syncPayloadTopicFromInput();
		}
	}

	onMount(() => {
		const payload = getCreateConversationPayload();
		const list = payload.type ? topicPickerStore.getAllTopics(payload.type) : [];

		if (payload.topic && !list.includes(payload.topic)) {
			topicPickerStore.useOwnTopic = true;
			userTopicInput = payload.topic;
		} else {
			topicPickerStore.useOwnTopic = false;
			userTopicInput = '';
		}
	});
</script>

<div class="flex min-h-0 flex-col gap-2">
	<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">
		{m['features.conversation.create.step-3.topic_picker.custom_topic.section_title']()}
	</p>

	<div
		class={cn(
			'flex items-center gap-2 rounded-control border border-line bg-surface p-2 pl-3 transition-colors',
			isOwnTopicSelected && 'border-ink'
		)}
	>
		<button
			type="button"
			role="checkbox"
			aria-checked={isOwnTopicSelected}
			aria-label={m['features.conversation.create.step-3.topic_picker.custom_topic.use_own_topic']()}
			data-testid={E2E_TEST_IDS.createConversation.topicCustomToggle}
			class={cn(
				'inline-flex shrink-0 items-center justify-center rounded-chip p-0.5',
				hasConversationType ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
			)}
			disabled={!hasConversationType}
			onclick={() => setUseOwnTopic(!isOwnTopicSelected)}
		>
			<TopicCheckIndicator checked={isOwnTopicSelected} />
		</button>

		<PenLine class="size-4 shrink-0 text-ink-muted" aria-hidden="true" />

		<Input
			dataTestId={E2E_TEST_IDS.createConversation.topicCustomInput}
			ariaLabel={m['features.conversation.create.step-3.topic_picker.custom_topic.label']()}
			bind:value={userTopicInput}
			disabled={!hasConversationType}
			placeholder={m[
				'features.conversation.create.step-3.topic_picker.custom_topic.input_placeholder'
			]()}
			onInput={handleCustomTopicInput}
			maxLength={255}
			class="min-w-0 flex-1"
		/>
	</div>
</div>
