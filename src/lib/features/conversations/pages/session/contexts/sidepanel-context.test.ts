import { describe, expect, it } from 'vitest';
import {
	getActiveSummaryMessageFilter,
	openSummaryForMessage,
	type SidepanelContext
} from './sidepanel-context.svelte';

describe('getActiveSummaryMessageFilter', () => {
	function contextWith(tab: SidepanelContext['summaryTab']): SidepanelContext {
		const ctx = {
			isOpened: true,
			summaryTab: tab,
			filterMessageOrder: 0,
			filterMessageOrderForTab: 'learning-tips' as const,
			scrollToMessageIndex: null,
			isRestored: false
		} satisfies SidepanelContext;

		return ctx;
	}

	it('returns the filter only on the tab that set it', () => {
		const ctx = contextWith('analysis');
		expect(getActiveSummaryMessageFilter(ctx)).toBeNull();

		ctx.summaryTab = 'learning-tips';
		expect(getActiveSummaryMessageFilter(ctx)).toBe(0);
	});

	it('openSummaryForMessage binds the filter to that browse tab', () => {
		const ctx = {
			isOpened: false,
			summaryTab: 'practice' as const,
			filterMessageOrder: null,
			filterMessageOrderForTab: null,
			scrollToMessageIndex: null,
			isRestored: false
		} satisfies SidepanelContext;

		openSummaryForMessage(ctx, 'learning-tips', 2);

		expect(ctx.summaryTab).toBe('learning-tips');
		expect(ctx.filterMessageOrder).toBe(2);
		expect(ctx.filterMessageOrderForTab).toBe('learning-tips');
	});
});
