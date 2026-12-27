import type { Page } from '@playwright/test';

export interface MockGame {
	type: 'WORDS_TYPING' | 'SENTENCES_WRITING' | 'CROSSWORD';
	slug: string;
	instruction: unknown;
}

const GAME_ID = '650e8400-e29b-41d4-a716-446655440000';
const QUESTION_ID = '750e8400-e29b-41d4-a716-446655440001';

/** Start responses in the shape the API sends them. */
export const MOCK_GAMES: MockGame[] = [
	{
		type: 'WORDS_TYPING',
		slug: 'words-typing',
		instruction: [{ id: QUESTION_ID, word: '***', clue: 'A small animal that purrs' }]
	},
	{
		type: 'SENTENCES_WRITING',
		slug: 'sentences-writing',
		instruction: [{ id: QUESTION_ID, word: 'cat', topic: 'Pets' }]
	},
	{
		type: 'CROSSWORD',
		slug: 'crossword',
		instruction: {
			answer: '*',
			answerExplanation: 'The first letter of the alphabet',
			board: [['*', '*', '*']],
			questions: [
				{
					id: QUESTION_ID,
					word: '***',
					clue: 'A small animal that purrs',
					lettersInAnswer: [{ indexInWord: 1, indexInPassword: 0 }],
					position: {
						coordinates: { start: { x: 0, y: 0 }, end: { x: 2, y: 0 } },
						direction: 'HORIZONTAL'
					}
				}
			]
		}
	}
];

/** Mocks start (AI generation is slow and random) and cancel; the first start of each game fails. */
export async function mockGamesApi(
	page: Page,
	firstStart: { status: number; message: string }
): Promise<void> {
	const startedBefore = new Set<string>();

	await page.route(/\/api\/v1\/games\/[a-z-]+\/start$/, async (route) => {
		const slug = new URL(route.request().url()).pathname.split('/').at(-2) ?? '';

		if (!startedBefore.has(slug)) {
			startedBefore.add(slug);
			await route.fulfill({
				status: firstStart.status,
				contentType: 'application/json',
				body: JSON.stringify(firstStart)
			});

			return;
		}

		await route.fulfill({
			contentType: 'application/json',
			body: JSON.stringify({
				gameId: GAME_ID,
				instruction: MOCK_GAMES.find((game) => game.slug === slug)?.instruction
			})
		});
	});

	await page.route(/\/api\/v1\/games\/cancel\//, (route) => route.fulfill({ status: 204 }));
}
