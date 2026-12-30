/** Mock conversation payload for local highlight evidence (not production data). */

export const AUDIT_CONVERSATION_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

export const MOCK_EVIDENCE_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'evidence-mock@ord.test',
	name: 'Evidence Mock',
	selectedLearningLanguage: 'ENGLISH'
} as const;

export const MOCK_AUDIT_CONVERSATION = {
	id: AUDIT_CONVERSATION_ID,
	topic: 'Test UX 30.12: What did you do last weekend?',
	language: 'ENGLISH',
	proficiencyLevel: 'C1',
	type: 'SMALL_TALK',
	aiTone: 'FRIENDLY',
	aiInterlocutorName: 'Emma',
	aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
	createdAt: '2026-12-30T10:00:00Z',
	updatedAt: '2026-12-30T10:05:00Z',
	messages: [
		{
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
					},
					{
						phrase: 'a lovely way to',
						phraseType: 'LITERAL',
						meaning: 'a pleasant method to do something',
						exampleSentences: ['**A lovely way to** spend an evening.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'miły sposób na'
					}
				]
			}
		},
		{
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
		}
	]
} as const;
