import { describe, expect, it } from 'vitest';
import { shouldInvalidateLanguageScopedQueries } from './should-invalidate-language-scoped-queries';

describe('shouldInvalidateLanguageScopedQueries', () => {
	it('returns true when the server language differs from the pre-mutation language', () => {
		expect(
			shouldInvalidateLanguageScopedQueries({ selectedLearningLanguage: 'GERMAN' }, 'ENGLISH')
		).toBe(true);
	});

	it('returns false when read from optimistic client state (regression: languageChanged always false)', () => {
		const optimisticClientLanguage = 'GERMAN';

		expect(
			shouldInvalidateLanguageScopedQueries(
				{ selectedLearningLanguage: 'GERMAN' },
				optimisticClientLanguage
			)
		).toBe(false);
	});

	it('returns false when the language did not change', () => {
		expect(
			shouldInvalidateLanguageScopedQueries({ selectedLearningLanguage: 'ENGLISH' }, 'ENGLISH')
		).toBe(false);
	});
});
