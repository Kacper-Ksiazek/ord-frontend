import { describe, expect, it } from 'vitest';
import type { CompactConversationMessage, ConversationRoundCard } from '$conversations/types';
import {
	collectPhrasesToUse,
	findPhraseForCard,
	includesPhrase,
	suggestPhrases
} from './collect-phrases-to-use';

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

describe('suggestPhrases', () => {
	const messages = [aiMessage('one', 'two', 'three', 'four')];
	const suggest = (practicedPhrases: string[], usedPhrases: string[] = [], list = messages) =>
		suggestPhrases(list, { practicedPhrases, usedPhrases }).map(({ phrase }) => phrase);

	it('suggests three phrases, the practiced one first', () => {
		expect(suggest([])).toEqual(['one', 'two', 'three']);
		expect(suggest(['Four'])).toEqual(['four', 'one', 'two']);
	});

	it('stops suggesting a practiced phrase once it has been used', () => {
		expect(suggest(['four'], ['four'])).toEqual(['one', 'two', 'three']);
		expect(suggest(['four'], [], [...messages, userMessage('Four of us')])).not.toContain('four');
	});
});

describe('findPhraseForCard', () => {
	const phrases = collectPhrasesToUse([
		{
			sender: 'AI',
			content: '',
			learningTips: {
				phraseTips: [
					{ phrase: 'gravitate towards', meaning: 'to be attracted to' },
					{ phrase: 'by and large', meaning: 'mostly' }
				]
			},
			createdAt: ''
		}
	]);
	const card: ConversationRoundCard = {
		id: '1',
		key: 'k',
		type: 'FILL_GAP',
		sentence: 'I ___ it.',
		phrase: null,
		hint: 'to be attracted to'
	};

	it('finds the phrase by its text, or by its meaning when the gap holds another form', () => {
		expect(findPhraseForCard(phrases, card, 'By and large')?.phrase).toBe('by and large');
		expect(findPhraseForCard(phrases, card, 'gravitated towards')?.phrase).toBe('gravitate towards');
	});

	it('finds nothing for other cards, or when neither the text nor the meaning is known', () => {
		expect(findPhraseForCard(phrases, { ...card, hint: null }, 'other')).toBeUndefined();
		expect(findPhraseForCard(phrases, { ...card, type: 'SAME_RULE' }, 'by and large')).toBe(
			undefined
		);
	});
});
