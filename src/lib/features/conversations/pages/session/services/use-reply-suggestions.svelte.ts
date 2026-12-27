import { createSuggestRepliesMutation } from '$conversations/api-client';
import type { SuggestedConversationReply } from '$conversations/types';
import { getConversationContext } from '../contexts/conversation-context.svelte';
import { getMessagesContext } from '../contexts/messages-context.svelte';

/** Ideas on how to continue. They belong to the latest message, so a new one makes them outdated. */
export function useReplySuggestions() {
	const conversation = getConversationContext();
	const messagesContext = getMessagesContext();
	const { mutateAsync: suggestReplies } = createSuggestRepliesMutation();

	let openedAt = $state<number | null>(null);
	let loadedAt = $state<number | null>(null);
	let replies = $state<SuggestedConversationReply[]>([]);
	let isLoading = $state(false);
	let hasFailed = $state(false);
	let latestRequest = 0;

	const messagesCount = $derived(messagesContext.messages.length);
	const isOpen = $derived(openedAt === messagesCount);

	async function load() {
		const request = ++latestRequest;
		const requestedAt = messagesCount;

		isLoading = true;
		hasFailed = false;

		try {
			const response = await suggestReplies({ conversationId: conversation.id });
			if (request !== latestRequest) return;

			replies = response.replies;
			loadedAt = requestedAt;
		} catch (error) {
			if (request !== latestRequest) return;

			console.error('Failed to suggest replies:', error);
			hasFailed = true;
		} finally {
			if (request === latestRequest) isLoading = false;
		}
	}

	return {
		get isOpen() {
			return isOpen;
		},
		get isLoading() {
			return isLoading;
		},
		get hasFailed() {
			return hasFailed;
		},
		get replies() {
			return replies;
		},
		load,
		close() {
			openedAt = null;
		},
		toggle() {
			if (isOpen) {
				openedAt = null;

				return;
			}

			openedAt = messagesCount;
			if (loadedAt !== messagesCount) void load();
		}
	};
}
