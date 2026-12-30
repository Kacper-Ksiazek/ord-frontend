import { describe, expect, it } from 'vitest';
import type { ConversationRoundCard } from '$conversations/types';
import { splitSentence } from './split-sentence';

const card = (partial: Partial<ConversationRoundCard>): ConversationRoundCard => ({
	id: '1',
	key: '1',
	type: 'FILL_GAP',
	sentence: '',
	phrase: null,
	hint: null,
	...partial
});

describe('splitSentence', () => {
	it('splits around the gap and around the mistake', () => {
		expect(splitSentence(card({ sentence: 'We took a ___ route.' }))).toEqual({
			before: 'We took a ',
			after: ' route.'
		});
		expect(
			splitSentence(card({ type: 'FIX_MISTAKE', sentence: 'I have went home.', phrase: 'have went' }))
		).toEqual({ before: 'I ', after: ' home.' });
	});

	it('returns null when there is no place for the answer in the sentence', () => {
		expect(splitSentence(card({ type: 'SAY_IT_BETTER', sentence: 'I like it.' }))).toBeNull();
		expect(
			splitSentence(card({ type: 'FIX_MISTAKE', sentence: 'I went.', phrase: 'have went' }))
		).toBeNull();
	});
});
