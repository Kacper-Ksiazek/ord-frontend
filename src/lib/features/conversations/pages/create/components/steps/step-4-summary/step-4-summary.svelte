<script lang="ts">
	import { Pencil } from 'lucide-svelte';
	import { Panel } from '$lib/components/layout';
	import { Button } from '$lib/components/buttons/button';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { GenerateAIInterlocutor } from './components';
	import { SelectedConversationTypeCard } from '../step-3-conversation-topic/components';
	import { getCreateConversationPayload } from '$conversations/pages/create/stores';
	import * as m from '$lib/paraglide/messages.js';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

	interface Props {
		onEditTopic: () => void;
		onPrevious: () => void;
		onStartConversation: () => void;
		startPending?: boolean;
		canStartConversation?: boolean;
	}

	let {
		onEditTopic,
		onPrevious,
		onStartConversation,
		startPending = false,
		canStartConversation = false
	}: Props = $props();

	const payload = getCreateConversationPayload();
</script>

<!--
	Final step owns its actions (MultiStepForm `finalStepNavigationInFooter={false}`), same hotkeys
	and layout as the footer. Two columns from md: interlocutor left, selections right (ported from #75).
-->
<div
	class="flex h-full min-h-0 w-full flex-col gap-4"
	data-testid={E2E_TEST_IDS.createConversation.stepSummary}
>
	<div class="-m-2 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-2">
		<p class="shrink-0 text-sm text-ink-muted">
			{m['features.conversation.create.step-4.description']()}
		</p>

		<div class="flex min-h-80 min-w-0 flex-col gap-6 md:flex-row md:items-start md:gap-8">
			<div class="w-full shrink-0 md:w-72">
				<GenerateAIInterlocutor />
			</div>

			<div class="flex min-w-0 flex-1 flex-col gap-4">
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
		</div>
	</div>

	<div
		class="flex shrink-0 flex-col-reverse gap-2 border-t border-line-subtle pt-4 sm:flex-row sm:items-center sm:justify-between"
	>
		<Button
			type="OUTLINED"
			variant="TEXT"
			hotkey="Mod+ArrowLeft"
			onClick={onPrevious}
			disabled={startPending}
			dataTestId={E2E_TEST_IDS.createConversation.previous}
			class="w-full sm:w-auto sm:min-w-40"
		>
			{m['components.utils.multi-step-form.previous']()}
		</Button>

		<Button
			type="FILLED"
			variant="PRIMARY"
			hotkey="Mod+Enter"
			onClick={onStartConversation}
			disabled={!canStartConversation || startPending}
			dataTestId={E2E_TEST_IDS.createConversation.start}
			class="w-full sm:ml-auto sm:w-auto sm:min-w-40"
		>
			{m['features.conversation.create.form.start_conversation_button']()}
		</Button>
	</div>
</div>
