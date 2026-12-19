<script lang="ts">
	import { Pencil } from 'lucide-svelte';
	import { Panel } from '$lib/components/layout';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { GenerateAIInterlocutor } from './components';
	import { SelectedConversationTypeCard } from '../step-3-conversation-topic/components';
	import { getCreateConversationPayload } from '$conversations/pages/create/stores';
	import * as m from '$lib/paraglide/messages.js';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

	interface Props {
		onEditTopic: () => void;
	}

	let { onEditTopic }: Props = $props();

	const payload = getCreateConversationPayload();
</script>

<div
	class="-m-2 flex h-full min-h-0 w-full flex-col gap-4 overflow-y-auto p-2"
	data-testid={E2E_TEST_IDS.createConversation.stepSummary}
>
	<p class="shrink-0 text-sm text-ink-muted">
		{m['features.conversation.create.step-4.description']()}
	</p>

	<GenerateAIInterlocutor />

	<p class="shrink-0 text-xs font-medium tracking-wide text-ink-muted uppercase">
		{m['features.conversation.create.step-4.details_section.title']()}
	</p>

	<SelectedConversationTypeCard />

	{#if payload.topic}
		<Panel as="div" padding="none" gap="sm" class="flex-row items-start justify-between px-4 py-3">
			<div class="flex min-w-0 flex-1 flex-col gap-0.5">
				<p class="caption">
					{m['features.conversation.create.step-4.selected_topic.label']()}
				</p>
				<p class="font-semibold text-ink [overflow-wrap:anywhere]">{payload.topic}</p>
			</div>
			<IconButton
				icon={Pencil}
				ariaLabel={m['features.conversation.create.step-4.selected_topic.edit.aria_label']()}
				tooltip={m['features.conversation.create.step-4.selected_topic.edit.tooltip']()}
				type="OUTLINED"
				variant="TEXT"
				class="size-8 shrink-0"
				onClick={(e) => {
					e.stopPropagation();
					onEditTopic();
				}}
			/>
		</Panel>
	{/if}
</div>
