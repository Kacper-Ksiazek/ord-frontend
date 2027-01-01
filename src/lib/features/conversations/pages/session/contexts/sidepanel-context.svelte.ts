import { createContext } from 'svelte';

export type SummaryTab = 'practice' | 'analysis' | 'learning-tips';

export type SidepanelContext = {
	isOpened: boolean;
	summaryTab: SummaryTab;
	/** Global message index in `messagesContext.messages` for browse-tab filtering. */
	filterMessageOrder: number | null;
	/** Browse tab that owns `filterMessageOrder`; other tabs ignore it. */
	filterMessageOrderForTab: SummaryTab | null;
	/** One-shot scroll target for the messages panel. */
	scrollToMessageIndex: number | null;
	/** Stored UI state has been read, so a closed panel does not overwrite a saved open one. */
	isRestored: boolean;
};

export const [getSidepanelContext, setSidepanelContext] = createContext<SidepanelContext>();

export function createSidepanelContext() {
	const context: SidepanelContext = $state({
		isOpened: false,
		summaryTab: 'practice',
		filterMessageOrder: null,
		filterMessageOrderForTab: null,
		scrollToMessageIndex: null,
		isRestored: false
	});

	setSidepanelContext(context);
}

export function openSummary(
	context: SidepanelContext,
	tab: SummaryTab = 'practice',
	filterMessageOrder: number | null = null
) {
	context.isOpened = true;
	context.summaryTab = tab;
	context.filterMessageOrder = filterMessageOrder;
	context.filterMessageOrderForTab =
		filterMessageOrder != null && (tab === 'analysis' || tab === 'learning-tips') ? tab : null;
}

/** Message filter from the thread applies only on the browse tab that set it. */
export function getActiveSummaryMessageFilter(context: SidepanelContext): number | null {
	if (context.filterMessageOrder == null) {
		return null;
	}

	return context.filterMessageOrderForTab === context.summaryTab ? context.filterMessageOrder : null;
}

export function openSummaryForMessage(
	context: SidepanelContext,
	tab: 'analysis' | 'learning-tips',
	messageOrder: number
) {
	openSummary(context, tab, messageOrder);
}

export function requestScrollToMessage(context: SidepanelContext, messageIndex: number) {
	context.scrollToMessageIndex = messageIndex;
}

export function clearSummaryMessageFilter(context: SidepanelContext) {
	context.filterMessageOrder = null;
	context.filterMessageOrderForTab = null;
}
