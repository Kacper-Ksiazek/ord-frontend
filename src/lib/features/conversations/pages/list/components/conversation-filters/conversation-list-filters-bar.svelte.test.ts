import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import ConversationListFiltersBarHarness from './conversation-list-filters-bar.harness.svelte';
import { ConversationListFiltersState } from '../../state/conversation-list-state.svelte';
import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

describe('ConversationListFiltersBar', () => {
	it('hides the icon-only clear control when the empty state owns clearing', async () => {
		const filtersState = new ConversationListFiltersState(new URLSearchParams('search=zzz'));

		render(ConversationListFiltersBarHarness, { filtersState, hideClearButton: true });

		await expect
			.element(page.getByTestId(E2E_TEST_IDS.conversations.filterSearch))
			.toBeInTheDocument();
		await expect
			.element(page.getByTestId(E2E_TEST_IDS.conversations.filterClear))
			.not.toBeInTheDocument();
	});

	it('renders the icon-only clear control when not suppressed', async () => {
		const filtersState = new ConversationListFiltersState(new URLSearchParams('search=zzz'));

		render(ConversationListFiltersBarHarness, { filtersState, hideClearButton: false });

		await expect
			.element(page.getByTestId(E2E_TEST_IDS.conversations.filterClear))
			.toBeInTheDocument();
	});
});
