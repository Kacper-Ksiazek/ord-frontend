<script lang="ts">
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { authStore } from '$auth/stores';
	import { History } from 'lucide-svelte';
	import { PageHeader, Panel } from '$lib/components/layout';
	import { Breadcrumb } from '$lib/components/navigation/breadcrumb';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import Skeleton from '$lib/components/utils/skeleton.svelte';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import * as m from '$lib/paraglide/messages.js';
	import { createDeleteExplanationsMutation } from '$aiExplainer/api-client/mutations/use-delete-explanations-mutation';
	import { createExplanationsQuery } from '$aiExplainer/api-client/queries/use-explanations-query';
	import { explainRoute } from '$aiExplainer/shared/utils/explain-route';
	import { E2E_TEST_IDS } from '$aiExplainer/testing/test-ids';
	import { ExplainHistoryList } from '$aiExplainer/shared/components/explain-history-list';

	let emptyStateEl = $state<HTMLElement | null>(null);
	let focusEmptyStatePending = $state(false);

	/** Removing the last row unmounts the focused menu; once the list is empty, focus lands on the empty state heading. */
	$effect(() => {
		if (!focusEmptyStatePending || items.length > 0 || explanationsQuery.isPending) {
			return;
		}

		focusEmptyStatePending = false;
		void tick().then(() => {
			const heading = emptyStateEl?.querySelector<HTMLElement>('h2');

			heading?.setAttribute('tabindex', '-1');
			heading?.focus();
		});
	});

	const SKELETON_ROWS = [0, 1, 2, 3];

	const explanationsQuery = createExplanationsQuery();
	const deleteExplanations = createDeleteExplanationsMutation();

	/** Saved explanations are shown for the learning language that is currently selected. */
	const language = $derived(authStore.user?.selectedLearningLanguage ?? 'ENGLISH');
	const items = $derived(
		(explanationsQuery.data ?? []).filter((item) => item.language === language)
	);
</script>

<svelte:head>
	<title>{m['features.ai-explainer.explain-popover.history_title']()}</title>
</svelte:head>

<PageContentContainer>
	<ContentCard data-testid={E2E_TEST_IDS.explainHistoryPage.root}>
		<div class="flex flex-col gap-6 pb-6">
			<Breadcrumb
				crumbs={[
					{ label: m['features.conversation.create.form.breadcrumb.home'](), href: '/' },
					{ label: m['features.ai-explainer.explain-popover.title'](), href: '/explain' },
					{ label: m['features.ai-explainer.explain-popover.history_title']() }
				]}
			/>

			<PageHeader
				icon={History}
				title={m['features.ai-explainer.explain-popover.history_title']()}
				subtitle={m['features.ai-explainer.explain-popover.history_description']()}
			/>
		</div>

		{#if explanationsQuery.isError}
			<Panel padding="none" gap="sm" as="div">
				<StatusPanel
					variant="error"
					header={m['features.ai-explainer.explain-popover.history_load_error']()}
					description={getApiErrorMessage(
						explanationsQuery.error,
						m['components.utils.errors.try_again_later']()
					)}
					primaryButton={{
						label: m['features.ai-explainer.explain-popover.history_try_again'](),
						onClick: () => explanationsQuery.refetch()
					}}
				/>
			</Panel>
		{:else if explanationsQuery.isPending}
			<Panel padding="none" gap="sm" as="div" class="overflow-hidden" aria-busy="true">
				<ul class="flex flex-col divide-y divide-line-subtle p-0" aria-hidden="true">
					{#each SKELETON_ROWS as row (row)}
						<li class="flex items-center gap-3 px-3 py-3">
							<Skeleton class="size-10 shrink-0 rounded-full bg-accent-soft" />
							<div class="min-w-0 flex-1 space-y-2">
								<Skeleton class="h-4 w-1/2 rounded-chip bg-accent-soft" />
								<Skeleton class="h-3 w-20 rounded-chip bg-accent-soft" />
							</div>
						</li>
					{/each}
				</ul>
			</Panel>
		{:else if items.length === 0}
			<div bind:this={emptyStateEl}>
				<Panel padding="none" gap="sm" as="div">
					<StatusPanel
						variant="information"
						header={m['features.ai-explainer.explain-popover.history_empty_header']()}
						description={m['features.ai-explainer.explain-popover.history_empty_description']()}
						primaryButton={{
							label: m['features.ai-explainer.explain-popover.history_empty_action'](),
							onClick: () => goto('/explain')
						}}
					/>
				</Panel>
			</div>
		{:else}
			<ExplainHistoryList
				{items}
				onSelect={(item) => goto(explainRoute(item.id))}
				onRemove={(ids) => deleteExplanations.mutate(ids)}
				onEmptied={() => (focusEmptyStatePending = true)}
			/>
		{/if}
	</ContentCard>
</PageContentContainer>
