<script lang="ts">
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { createConversationQuery } from '$conversations/api-client/queries';
	import ConversationSessionLayoutSkeleton from './conversation-session-layout-skeleton.svelte';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import * as m from '$lib/paraglide/messages.js';
	import { createConversationContext } from './contexts/conversation-context.svelte';
	import { createMessagesContext } from './contexts/messages-context.svelte';
	import { createPracticeContext } from './contexts/practice-context.svelte';
	import { createSidepanelContext } from './contexts/sidepanel-context.svelte';

	type Props = {
		children: Snippet;
	};

	const { children }: Props = $props();

	let isLoaded = $state(false);
	const conversationId = $derived(page.params.id);
	const conversationQuery = $derived(createConversationQuery(conversationId));

	$effect(() => {
		const id = conversationId;
		isLoaded = false;

		if (!id || conversationQuery.isPending || conversationQuery.isFetching) {
			return;
		}

		const data = conversationQuery.data;

		if (data && data.id === id) {
			createMessagesContext(data);
			createConversationContext(data);
			createSidepanelContext();
			createPracticeContext();

			isLoaded = true;
		}
	});

	const pageTitle = $derived(
		conversationQuery.data
			? conversationQuery.data.topic
			: m['features.conversation.session.loading_title']()
	);
</script>

<svelte:head>
	<title>{pageTitle}</title>
</svelte:head>

{#if conversationQuery.isError}
	<StatusPanel
		variant="error"
		header={m['features.conversation.session.load_error.header']()}
		description={getApiErrorMessage(
			conversationQuery.error,
			m['features.conversation.session.load_error.description_fallback']()
		)}
		primaryButton={{
			label: m['features.conversation.session.load_error.try_again'](),
			onClick: () => conversationQuery.refetch()
		}}
	/>
{:else if !isLoaded}
	<ConversationSessionLayoutSkeleton />
{:else}
	{@render children()}
{/if}
