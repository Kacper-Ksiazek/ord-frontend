import { describe, expect, it } from 'vitest';
import { readSavedSidepanel } from './sidepanel-state';

describe('readSavedSidepanel', () => {
	it('returns the stored open tab and message filter', () => {
		expect(
			readSavedSidepanel({
				isOpened: true,
				summaryTab: 'analysis',
				filterMessageOrder: 2
			})
		).toEqual({
			isOpened: true,
			summaryTab: 'analysis',
			filterMessageOrder: 2,
			filterMessageOrderForTab: 'analysis'
		});
	});

	it('defaults unknown tabs and filters to a closed-friendly practice tab', () => {
		expect(
			readSavedSidepanel({
				isOpened: true,
				summaryTab: 'unknown',
				filterMessageOrder: 'bad'
			})
		).toEqual({
			isOpened: true,
			summaryTab: 'practice',
			filterMessageOrder: null,
			filterMessageOrderForTab: null
		});
	});

	it('treats missing data as a closed panel', () => {
		expect(readSavedSidepanel(null)).toEqual({
			isOpened: false,
			summaryTab: 'practice',
			filterMessageOrder: null,
			filterMessageOrderForTab: null
		});
	});
});
