import type { ConversationDTO, NormalizedConversationMessage } from '$conversations/types';

/** Mock conversation for inline layout / chips evidence and Storybook (not production). */

export const MOCK_INLINE_LAYOUT_CONVERSATION_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

type MockAiMessage = Extract<NormalizedConversationMessage, { sender: 'AI' }>;
type MockUserMessage = Extract<NormalizedConversationMessage, { sender: 'USER' }>;

export const MOCK_INLINE_LAYOUT_AI_MESSAGE = {
	sender: 'AI',
	content:
		'That sounds like a lovely way to unwind! What did you think of the ending — was it disappointing?',
	createdAt: '2026-12-30T10:00:00Z',
	learningTips: {
		grammarTips: [],
		vocabularyTips: [
			{
				word: 'unwind',
				definition: 'to relax after stress',
				wordType: 'VERB',
				exampleSentences: ['It helps me **unwind**.'],
				register: 'COLLOQUIAL',
				nativeLanguageEquivalent: 'odprężyć się'
			},
			{
				word: 'disappointing',
				definition: 'not as good as you hoped',
				wordType: 'ADJECTIVE',
				exampleSentences: ['The ending was **disappointing**.'],
				register: 'NEUTRAL',
				nativeLanguageEquivalent: 'rozczarowujący'
			}
		],
		phraseTips: [
			{
				phrase: 'What did you think of the ending',
				phraseType: 'LITERAL',
				meaning: 'ask for an opinion about the conclusion',
				exampleSentences: ['**What did you think of the ending**?'],
				register: 'NEUTRAL',
				nativeLanguageEquivalent: 'Co sądzisz o zakończeniu'
			}
		]
	}
} satisfies MockAiMessage;

export const MOCK_INLINE_LAYOUT_USER_MESSAGE = {
	sender: 'USER',
	content: 'I have saw a very good movie yesterday.',
	createdAt: '2026-12-30T10:02:00Z',
	analysis: {
		grammarScore: 62,
		vocabularyScore: 70,
		naturalnessScore: 65,
		mistakes: [
			{
				phrase: 'have saw',
				correctForm: 'saw',
				errorType: 'GRAMMAR',
				severity: 'MODERATE',
				explanation: 'Use the simple past “saw”, not “have saw”.'
			}
		],
		strengths: [
			{
				phrase: 'very good movie',
				strengthType: 'VOCABULARY',
				explanation: 'Clear vocabulary for describing the film.'
			}
		],
		suggestions: []
	}
} satisfies MockUserMessage;

export const MOCK_INLINE_LAYOUT_CONVERSATION = {
	id: MOCK_INLINE_LAYOUT_CONVERSATION_ID,
	topic: 'Test UX 30.12: What did you do last weekend?',
	language: 'ENGLISH',
	proficiencyLevel: 'C1',
	type: 'SMALL_TALK',
	aiTone: 'FRIENDLY',
	aiInterlocutorName: 'Emma',
	aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
	createdAt: '2026-12-30T10:00:00Z',
	updatedAt: '2026-12-30T10:05:00Z',
	messages: [MOCK_INLINE_LAYOUT_AI_MESSAGE, MOCK_INLINE_LAYOUT_USER_MESSAGE]
} as unknown as ConversationDTO;
