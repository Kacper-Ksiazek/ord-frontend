import { describe, expect, it } from 'vitest';
import type { CompactConversationMessage } from '$conversations/types';
import { collectPhrasesToUse, includesPhrase } from './collect-phrases-to-use';

function aiMessage(...phrases: string[]): CompactConversationMessage {
	return {
		sender: 'AI',
		content: '',
		learningTips: {
			grammarTips: [],
			vocabularyTips: [],
			phraseTips: phrases.map((phrase) => ({ phrase, meaning: '' }))
		},
		createdAt: ''
	};
}

function userMessage(content: string): CompactConversationMessage {
	return { sender: 'USER', content, analysis: null, createdAt: '' };
}

const summarize = (messages: CompactConversationMessage[]) =>
	collectPhrasesToUse(messages).map(({ phrase, isUsed }) => [phrase, isUsed]);

describe('collectPhrasesToUse', () => {
	it('lists phrases from the latest AI message first, without duplicates', () => {
		expect(summarize([aiMessage('old', 'Vivid'), aiMessage('vivid', 'new')])).toEqual([
			['vivid', false],
			['new', false],
			['old', false]
		]);
	});

	it('marks a phrase used in a later message', () => {
		expect(summarize([aiMessage('birds of prey'), userMessage('I love Birds of prey!')])).toEqual([
			['birds of prey', true]
		]);
	});

	it('does not count earlier messages or parts of words', () => {
		expect(
			summarize([userMessage('What a vivid day'), aiMessage('vivid', 'art'), userMessage('I start')])
		).toEqual([
			['vivid', false],
			['art', false]
		]);
	});

	it('does not match a phrase across two messages', () => {
		expect(
			summarize([aiMessage('birds of prey'), userMessage('birds of'), userMessage('prey')])
		).toEqual([['birds of prey', false]]);
	});

	it('marks a phrase recognised by the AI in another form', () => {
		const messages = [aiMessage('gravitate towards'), userMessage('I gravitated towards it')];

		expect(collectPhrasesToUse(messages)[0].isUsed).toBe(false);
		expect(collectPhrasesToUse(messages, ['gravitate towards'])[0].isUsed).toBe(true);
	});
});

describe('includesPhrase', () => {
	it('ignores case and punctuation but not parts of words', () => {
		expect(includesPhrase('It was, frankly, RIGHT up my street!', 'right up my street')).toBe(true);
		expect(includesPhrase('I start now', 'art')).toBe(false);
		expect(includesPhrase('anything', '')).toBe(false);
	});
});
