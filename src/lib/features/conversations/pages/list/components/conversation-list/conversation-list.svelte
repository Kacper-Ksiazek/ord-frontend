<script lang="ts">
	import { goto } from '$app/navigation';
	import { createConversationsQuery } from '$conversations/api-client/queries';
	import ConversationListRow from './components/conversation-list-row.svelte';
	import ConversationListSkeleton from './conversation-list-skeleton.svelte';
	import { groupConversationsByRecencyBucket } from './utils/group-conversations-by-recency-bucket';
	import type { ConversationListFiltersState } from '$conversations/pages/list/state/conversation-list-state.svelte';
	import { Panel } from '$lib/components/layout';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import type { RecencyBucket } from '$conversations/types';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		conversationsQuery: ReturnType<typeof createConversationsQuery>;
		filtersState: ConversationListFiltersState;
	}

	let { conversationsQuery, filtersState }: Props = $props();

	const groupedConversations = $derived(
		groupConversationsByRecencyBucket(conversationsQuery.data ?? [])
	);

	function recencyLabel(section: RecencyBucket): string {
		const key = `features.conversation.list.filters.recency.${section}` as keyof typeof m;
		const messageFn = m[key] as (() => string) | undefined;

		return messageFn?.() ?? section;
	}
</script>

{#snippet recencyBucketLabel(section: RecencyBucket)}
	<h2
		id="conversations-section-{section}"
		class="mb-2 text-xs font-medium tracking-wide text-ink-muted uppercase"
	>
		{recencyLabel(section)}
	</h2>
{/snippet}

{#if conversationsQuery.isLoading}
	<ConversationListSkeleton />
{:else if conversationsQuery.data?.length === 0}
	{#if filtersState.hasActiveFilters}
		<Panel padding="none" gap="sm" as="div" dataTestId={E2E_TEST_IDS.conversations.noMatches}>
			<StatusPanel
				variant="information"
				header={m['features.conversation.list.empty.no_matches.header']()}
				description={m['features.conversation.list.empty.no_matches.description']()}
				primaryButton={{
					label: m['features.conversation.list.empty.no_matches.clear_filters'](),
					onClick: () => filtersState.clearFilters()
				}}
			/>
		</Panel>
	{:else}
		<Panel padding="none" gap="sm" as="div">
			<StatusPanel
				variant="information"
				header={m['features.conversation.list.empty.no_conversations.header']()}
				description={m['features.conversation.list.empty.no_conversations.description']()}
			/>
		</Panel>
	{/if}
{:else}
	<div
		class="flex flex-col gap-6"
		role="group"
		aria-label={m['features.conversation.list.empty.list_aria']()}
		data-testid={E2E_TEST_IDS.conversations.list}
	>
		{#each groupedConversations as { section, items } (section)}
			<section class="min-w-0" aria-labelledby="conversations-section-{section}">
				{@render recencyBucketLabel(section)}

				<Panel padding="none" gap="sm" as="div" class="overflow-hidden">
					<ul class="flex flex-col divide-y divide-line-subtle p-0">
						{#each items as conversation (conversation.id)}
							<ConversationListRow
								{conversation}
								onclick={() => goto(`/conversations/${conversation.id}`)}
							/>
						{/each}
					</ul>
				</Panel>
			</section>
		{/each}
	</div>
{/if}
