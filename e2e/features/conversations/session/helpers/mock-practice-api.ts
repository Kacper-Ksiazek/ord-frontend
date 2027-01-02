import type { Page } from '@playwright/test';
import type {
	CheckConversationRoundAnswerRequest,
	CheckedConversationRoundAnswer,
	ConversationRoundCard,
	StartConversationRoundRequest
} from '$conversations/types';
import { testEnv } from '@e2e/shared/fixtures/test-env';

export const PRACTICE_CONVERSATION_ID = '11111111-1111-4111-8111-111111111111';

const CONVERSATION = {
	id: PRACTICE_CONVERSATION_ID,
	topic: 'A weekend in the mountains',
	language: 'ENGLISH',
	proficiencyLevel: 'B2',
	type: 'SMALL_TALK',
	aiTone: 'FRIENDLY',
	aiInterlocutorName: 'Emma',
	aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
	createdAt: '2026-01-10T10:00:00Z',
	updatedAt: '2026-01-10T10:05:00Z',
	messages: [
		{
			sender: 'AI',
			content: 'Hiking is right up my street! Do you gravitate towards mountains or the sea?',
			createdAt: '2026-01-10T10:00:00Z',
			learningTips: {
				grammarTips: [],
				vocabularyTips: [
					{
						word: 'breathtaking',
						definition: 'extremely beautiful',
						wordType: 'ADJECTIVE',
						exampleSentences: ['The view was **breathtaking**.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'zapierający dech'
					}
				],
				phraseTips: [
					{
						phrase: 'right up my street',
						phraseType: 'IDIOMATIC',
						meaning: 'exactly the kind of thing I like',
						exampleSentences: ['Jazz is **right up my street**.'],
						register: 'COLLOQUIAL',
						nativeLanguageEquivalent: 'w sam raz dla mnie'
					},
					{
						phrase: 'gravitate towards',
						phraseType: 'LITERAL',
						meaning: 'to be naturally attracted to something',
						exampleSentences: ['I **gravitate towards** quiet places.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'skłaniać się ku'
					},
					{
						phrase: 'off the beaten track',
						phraseType: 'IDIOMATIC',
						meaning: 'far from the places people usually visit',
						exampleSentences: ['We stayed **off the beaten track**.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'z dala od utartych szlaków'
					}
				]
			}
		},
		{
			sender: 'USER',
			content: 'I like mountains very much. The weather were perfect all day.',
			createdAt: '2026-01-10T10:01:00Z',
			analysis: {
				grammarScore: 70,
				vocabularyScore: 75,
				naturalnessScore: 72,
				mistakes: [
					{
						phrase: 'The weather were',
						correctForm: 'The weather was',
						explanation: 'One thing takes "was".',
						severity: 'MODERATE'
					}
				],
				strengths: [],
				suggestions: []
			}
		}
	]
};

const CARDS: (ConversationRoundCard & { correctAnswer: string })[] = [
	{
		id: 'card-fix',
		key: 'key-fix',
		type: 'FIX_MISTAKE',
		sentence: 'The weather were perfect all day.',
		phrase: 'The weather were',
		hint: null,
		correctAnswer: 'The weather was'
	},
	{
		id: 'card-gap-missed',
		key: 'key-gap-missed',
		type: 'FILL_GAP',
		sentence: 'Jazz is ___.',
		phrase: null,
		hint: 'exactly the kind of thing I like',
		correctAnswer: 'right up my street'
	},
	{
		id: 'card-gap',
		key: 'key-gap',
		type: 'FILL_GAP',
		sentence: 'We stayed ___.',
		phrase: null,
		hint: 'far from the places people usually visit',
		correctAnswer: 'off the beaten track'
	},
	{
		id: 'card-better',
		key: 'key-better',
		type: 'SAY_IT_BETTER',
		sentence: 'I like mountains very much.',
		phrase: null,
		hint: null,
		correctAnswer: 'I’m really drawn to the mountains.'
	},
	{
		id: 'card-rule',
		key: 'key-rule',
		type: 'SAME_RULE',
		sentence: 'Tell a friend what your hotel was like.',
		phrase: null,
		hint: 'Use “was” with one thing and “were” with many.',
		correctAnswer: 'The hotel was tiny, but the rooms were spotless.'
	}
];

const AI_MESSAGE_PATH = '/conversations/ongoing/ai/request-message';
const AI_REPLY = 'That sounds like a great trip!';

export type MockPracticeApi = Awaited<ReturnType<typeof mockPracticeApi>>;

/**
 * Serves one conversation, its chat and the practice round, so a journey does not depend on AI
 * answers. `failNext` makes the next call to an endpoint fail with the given status; `holdNext` keeps
 * it waiting until the returned function is called.
 */
export async function mockPracticeApi(page: Page) {
	const conversation: { messages: unknown[] } = structuredClone(CONVERSATION);
	const failures = new Map<string, number>();
	const holds = new Map<string, Promise<null>>();
	let conversationRequestsCount = 0;
	const startRequests: StartConversationRoundRequest[] = [];
	const checkRequests: CheckConversationRoundAnswerRequest[] = [];
	const finishRequests: { gameId: string; duration: string }[] = [];
	const createdWords: { sourceWord: string }[] = [];

	function check({ cardId, answer }: CheckConversationRoundAnswerRequest) {
		const card = CARDS.find(({ id }) => id === cardId);
		if (!card) throw new Error(`Unknown card ${cardId}`);

		const isOpen = card.type === 'SAY_IT_BETTER' || card.type === 'SAME_RULE';
		const isCorrect = isOpen ? answer !== '' : answer === card.correctAnswer;

		return {
			cardId,
			score: isCorrect ? 'CORRECT' : 'INCORRECT',
			correctAnswer: card.correctAnswer,
			feedback: isOpen && isCorrect ? 'Clear and natural.' : null
		} satisfies CheckedConversationRoundAnswer;
	}

	function respond(path: string, body: unknown): unknown {
		switch (path) {
			case '/users/me':
				return {
					id: '22222222-2222-4222-8222-222222222222',
					email: 'learner@example.com',
					name: 'Learner',
					selectedLearningLanguage: 'ENGLISH'
				};
			case `/conversations/${PRACTICE_CONVERSATION_ID}`:
				conversationRequestsCount++;

				return conversation;
			case '/conversations/ongoing/user/save-message': {
				const { content } = body as { content: string };
				conversation.messages.push({
					sender: 'USER',
					content,
					analysis: null,
					createdAt: '2026-01-10T10:06:00Z'
				});

				return {};
			}
			case '/conversations/ongoing/user/generate-analysis':
				return CONVERSATION.messages[1].analysis;
			case '/conversations/ongoing/user/find-used-phrases': {
				const { message, phrases } = body as { message: string; phrases: string[] };
				const hasInflectedForm = message.includes('gravitated towards');

				return {
					usedPhrases: phrases.filter((phrase) => hasInflectedForm && phrase === 'gravitate towards')
				};
			}
			case '/conversations/ongoing/user/suggest-replies': {
				const count = conversation.messages.length;

				return {
					replies: [
						{ idea: 'Say more', message: `First idea after ${count} messages.` },
						{ idea: 'Ask back', message: `Second idea after ${count} messages.` }
					]
				};
			}
			case '/conversations/ongoing/ai/generate-learning-tips':
				return { grammarTips: [], vocabularyTips: [], phraseTips: [] };
			case '/games/conversation-round/start': {
				const request = body as StartConversationRoundRequest;
				startRequests.push(request);

				return {
					gameId: `game-${startRequests.length}`,
					instruction: CARDS.filter(({ key }) => !request.completedCardKeys.includes(key)).map(
						({ correctAnswer: _, ...card }) => card
					)
				};
			}
			case '/games/conversation-round/check-answer':
				checkRequests.push(body as CheckConversationRoundAnswerRequest);

				return check(body as CheckConversationRoundAnswerRequest);
			case '/games/conversation-round/finish':
				finishRequests.push(body as { gameId: string; duration: string });

				return { score: 400, maxScore: 500, accuracy: '0.8', grade: 'B', reviewedAnswers: [] };
			case '/words/defined':
				return { words: [] };
			case '/words/ai/fill-gaps': {
				const { items } = body as { items: { sourceWord: string }[] };

				return { items: items.map((item) => ({ ...item, type: 'IDIOM', extraMark: null })) };
			}
			case '/words/batch': {
				const { words } = body as { words: { sourceWord: string }[] };

				for (const word of words ?? []) {
					createdWords.push(word);
				}

				return (words ?? []).map((word, index) => ({
					id: `mock-word-${createdWords.length - (words?.length ?? 0) + index + 1}`,
					sourceWord: word.sourceWord,
					translation: `translation of ${word.sourceWord}`,
					definition: `Definition for ${word.sourceWord}.`,
					type: 'NOUN',
					language: 'ENGLISH',
					createdAt: '2026-01-10T10:08:00Z'
				}));
			}
			case '/words/':
				createdWords.push(body as { sourceWord: string });

				return body;
			default:
				return undefined;
		}
	}

	await page.route(`${testEnv.apiUrl}/api/v1/**`, async (route) => {
		const request = route.request();
		const path = new URL(request.url()).pathname.replace('/api/v1', '');
		const failure = failures.get(path);
		failures.delete(path);

		const hold = holds.get(path);
		holds.delete(path);

		if (path === AI_MESSAGE_PATH) {
			conversation.messages.push({
				sender: 'AI',
				content: AI_REPLY,
				learningTips: null,
				createdAt: '2026-01-10T10:07:00Z'
			});
		}

		const body = failure ? undefined : respond(path, request.postDataJSON());

		await hold;

		const headers = {
			'access-control-allow-origin': new URL(page.url()).origin,
			'access-control-allow-credentials': 'true'
		};

		if (path === AI_MESSAGE_PATH) {
			await route.fulfill({
				headers,
				contentType: 'text/event-stream',
				body: `data:${AI_REPLY}\n\n`
			});

			return;
		}

		await route.fulfill({
			status: failure ?? (body === undefined ? 404 : 200),
			headers,
			contentType: 'application/json',
			body: JSON.stringify(body ?? { message: 'Mocked error', status: failure ?? 404 })
		});
	});

	return {
		startRequests,
		checkRequests,
		finishRequests,
		createdWords,
		get conversationRequestsCount() {
			return conversationRequestsCount;
		},
		holdNext(path: string) {
			let release = () => {};
			holds.set(
				path,
				new Promise((resolve) => {
					release = () => resolve(null);
				})
			);

			return release;
		},
		failNext(path: string, status: number) {
			failures.set(path, status);
		}
	};
}
