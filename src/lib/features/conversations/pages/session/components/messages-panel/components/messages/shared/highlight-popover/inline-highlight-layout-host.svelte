<script lang="ts">
	import AiMessage from '../../ai-message/ai-message.svelte';
	import UserMessageTextContent from '../../user-message/lib/user-message-text-content.svelte';
	import { createConversationContext } from '$conversations/pages/session/contexts/conversation-context.svelte';
	import { createSidepanelContext } from '$conversations/pages/session/contexts/sidepanel-context.svelte';
	import {
		createHighlightPopoverCoordinator,
		setHighlightPopoverContext
	} from '$conversations/pages/session/contexts/highlight-popover-context.svelte';
	import {
		MOCK_INLINE_LAYOUT_AI_MESSAGE,
		MOCK_INLINE_LAYOUT_CONVERSATION,
		MOCK_INLINE_LAYOUT_USER_MESSAGE
	} from '$conversations/testing/mock-inline-layout-conversation';

	interface Props {
		variant: 'ai' | 'user';
	}

	const { variant }: Props = $props();

	createConversationContext(MOCK_INLINE_LAYOUT_CONVERSATION);
	createSidepanelContext();
	setHighlightPopoverContext(createHighlightPopoverCoordinator());

	const aiMessage = MOCK_INLINE_LAYOUT_AI_MESSAGE;
	const userMessage = MOCK_INLINE_LAYOUT_USER_MESSAGE;
</script>

<div class="max-w-2xl">
	{#if variant === 'ai'}
		<AiMessage
			message={aiMessage.content ?? ''}
			messageIndex={0}
			isStillGenerating={false}
			learningTips={aiMessage.learningTips ?? null}
		/>
	{:else}
		<div
			class="min-w-[68px] overflow-hidden rounded-control border border-line bg-surface px-4 py-2.5"
			data-testid="user-message-1"
		>
			<div class="message-body">
				<UserMessageTextContent
					messageIndex={1}
					messageContent={userMessage.content ?? ''}
					analysis={userMessage.analysis ?? null}
				/>
			</div>
		</div>
	{/if}
</div>
