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
				'You might have a chance to relax ? After that, I love to unwind ! What did you think of the entire weekend getaway?',
			createdAt: '2026-12-30T10:00:00Z',
			learningTips: {
				grammarTips: [],
				vocabularyTips: [
					{
						word: 'relax',
						definition: 'to rest and stop worrying',
						wordType: 'VERB',
						exampleSentences: ['I need to **relax** tonight.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'zrelaksować się'
					},
					{
						word: 'have a chance to',
						definition: 'to be able to do something',
						wordType: 'PHRASE',
						exampleSentences: ['We **have a chance to** win.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'mieć okazję'
					}
				],
				phraseTips: [
					{
						phrase: 'have a chance to',
						phraseType: 'LITERAL',
						meaning: 'an opportunity to do something',
						exampleSentences: ['You **have a chance to** unwind.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'mieć okazję'
					},
					{
						phrase: 'unwind',
						phraseType: 'LITERAL',
						meaning: 'to relax after stress',
						exampleSentences: ['It helps me **unwind**.'],
						register: 'COLLOQUIAL',
						nativeLanguageEquivalent: 'odprężyć się'
					},
					{
						phrase: 'What did you think of the entire weekend getaway',
						phraseType: 'LITERAL',
						meaning: 'ask for an opinion about the trip',
						exampleSentences: ['**What did you think of the entire weekend getaway** we planned?'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'Co sądzisz o całym weekendowym wyjeździe'
					}
				]
			}
		},
		{
			sender: 'USER',
			content: 'It was great — I finally had a chance to relax.',
			createdAt: '2026-12-30T10:02:00Z',
			analysis: {
				grammarScore: 80,
				vocabularyScore: 82,
				naturalnessScore: 78,
				mistakes: [],
				strengths: [],
				suggestions: []
			}
		}
	]
} as const;
