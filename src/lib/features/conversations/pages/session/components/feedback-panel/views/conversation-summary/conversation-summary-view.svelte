<script lang="ts">
	import { size } from 'es-toolkit/compat';
	import { getMessagesContext } from '../../../../contexts/messages-context.svelte';
	import { getSidepanelContext } from '../../../../contexts/sidepanel-context.svelte';
	import { usePracticeRound } from '../../../../services/use-practice-round.svelte';
	import { Button } from '$lib/components/buttons/button';
	import { SectionHeader } from '$lib/components/layout';
	import { Tabs, getTabId, getTabPanelId } from '$lib/components/navigation/tabs';
	import type { Tab } from '$lib/components/navigation/tabs';
	import type { SummaryTab } from '../../../../contexts/sidepanel-context.svelte';
	import { LearningTipsTab, PracticeTab, UserMessageReviewsTab } from './tabs';
	import MessageFilterBanner from '../../components/message-filter-banner/message-filter-banner.svelte';
	import { ChevronLeft, ClipboardCheck, Lightbulb, MessageSquare, PencilLine } from 'lucide-svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import * as m from '$lib/paraglide/messages.js';

	const SUMMARY_TABS_ID_PREFIX = 'session-summary';

	const messagesContext = getMessagesContext();
	const sidepanelContext = getSidepanelContext();
	/** Created here, not in the tab, so a check in progress survives a look at Review or Tips. */
	const practiceRound = usePracticeRound();
	const messages = $derived(messagesContext.messages);

	const userMessages = $derived(messages.filter((msg) => msg.sender === 'USER'));
	const aiMessages = $derived(messages.filter((msg) => msg.sender === 'AI'));

	const analysisCount = $derived(
		userMessages
			.map((msg) => msg.analysis)
			.filter((analysis) => analysis != null)
			.reduce(
				(acc, analysis) =>
					acc + size(analysis.mistakes) + size(analysis.strengths) + size(analysis.suggestions),
				0
			)
	);

	const learningTipsCount = $derived(
		aiMessages.reduce(
			(acc, msg) =>
				acc +
				size(msg.learningTips?.grammarTips) +
				size(msg.learningTips?.vocabularyTips) +
				size(msg.learningTips?.phraseTips),
			0
		)
	);

	const mainTabs = $derived<Tab<SummaryTab>[]>([
		{
			id: 'practice',
			label: m['features.conversation.session.summary.tabs.practice'](),
			icon: PencilLine
		},
		{
			id: 'analysis',
			label: m['features.conversation.session.summary.tabs.analysis'](),
			count: analysisCount,
			icon: MessageSquare,
			disabled: analysisCount === 0
		},
		{
			id: 'learning-tips',
			label: m['features.conversation.session.summary.tabs.learning_tips'](),
			count: learningTipsCount,
			icon: Lightbulb,
			disabled: learningTipsCount === 0
		}
	]);
</script>

<div class="flex flex-col h-full min-h-0" data-testid={E2E_TEST_IDS.session.feedbackSummary}>
	<div class="flex shrink-0 flex-col gap-4 pb-4">
		<SectionHeader icon={ClipboardCheck} title={m['features.conversation.session.summary.title']()}>
			{#snippet action()}
				<Button
					type="OUTLINED"
					variant="TEXT"
					onClick={() => {
						sidepanelContext.isOpened = false;
						sidepanelContext.filterMessageOrder = null;
					}}
				>
					<ChevronLeft class="size-4 shrink-0" aria-hidden="true" />
					<span>{m['features.conversation.session.summary.close']()}</span>
				</Button>
			{/snippet}
		</SectionHeader>

		<Tabs
			dataTestId={E2E_TEST_IDS.session.feedbackSummaryTabs}
			tabs={mainTabs}
			bind:activeTab={sidepanelContext.summaryTab}
			idPrefix={SUMMARY_TABS_ID_PREFIX}
		/>
	</div>

	<div class="flex-1 min-h-0 flex flex-col overflow-hidden">
		{#if sidepanelContext.summaryTab !== 'practice'}
			<MessageFilterBanner />
		{/if}

		{#if sidepanelContext.summaryTab === 'practice'}
			<div
				role="tabpanel"
				id={getTabPanelId(SUMMARY_TABS_ID_PREFIX, 'practice')}
				aria-labelledby={getTabId(SUMMARY_TABS_ID_PREFIX, 'practice')}
				class="flex h-full min-h-0 flex-col overflow-hidden"
			>
				<PracticeTab flow={practiceRound} />
			</div>
		{/if}

		{#if sidepanelContext.summaryTab === 'learning-tips'}
			<div
				role="tabpanel"
				id={getTabPanelId(SUMMARY_TABS_ID_PREFIX, 'learning-tips')}
				aria-labelledby={getTabId(SUMMARY_TABS_ID_PREFIX, 'learning-tips')}
				class="flex h-full min-h-0 flex-col overflow-hidden"
			>
				<LearningTipsTab />
			</div>
		{/if}

		{#if sidepanelContext.summaryTab === 'analysis'}
			<div
				role="tabpanel"
				id={getTabPanelId(SUMMARY_TABS_ID_PREFIX, 'analysis')}
				aria-labelledby={getTabId(SUMMARY_TABS_ID_PREFIX, 'analysis')}
				class="flex h-full min-h-0 flex-col overflow-hidden"
			>
				<UserMessageReviewsTab />
			</div>
		{/if}
	</div>
</div>
