import { describe, expect, it } from 'vitest';
import { getUserLearningLanguages } from './get-user-learning-languages';

describe('getUserLearningLanguages', () => {
	it('returns only languages present in the proficiencies map, in stable order', () => {
		const languages = getUserLearningLanguages({
			GERMAN: 'B2',
			ENGLISH: 'B1',
			SPANISH: 'A2'
		});

		expect(languages).toEqual(['ENGLISH', 'GERMAN', 'SPANISH']);
	});

	it('returns an empty array when proficiencies are undefined', () => {
		expect(getUserLearningLanguages(undefined)).toEqual([]);
	});
});
