import { describe, expect, it } from 'vitest';
import { buildListPageHistoryUrl } from './list-page-history-url';

describe('buildListPageHistoryUrl', () => {
	it('returns pathname only when search part is empty', () => {
		expect(buildListPageHistoryUrl('/conversations', '')).toBe('/conversations');
		expect(buildListPageHistoryUrl('/words', '')).toBe('/words');
	});

	it('appends query string when filters or view params are active', () => {
		expect(buildListPageHistoryUrl('/conversations', '?search=hello')).toBe(
			'/conversations?search=hello'
		);
		expect(buildListPageHistoryUrl('/words', '?wordId=abc')).toBe('/words?wordId=abc');
	});
});
