import type { Page } from '@playwright/test';
import type { CrosswordInstruction, FinishCrosswordGameRequest } from '$games/types';
import {
	SMALL_CROSSWORD,
	SMALL_CROSSWORD_ANSWERS
} from '$games/testing/storybook/crossword.fixtures';

const FINAL_WORD = 'echo';

/** Mocks start (AI generation is slow and random) and a finish that scores only exact answers. */
export async function mockCrosswordApi(
	page: Page,
	instruction: CrosswordInstruction = SMALL_CROSSWORD
): Promise<void> {
	await page.route('**/api/v1/games/crossword/start', (route) =>
		route.fulfill({ json: { gameId: '650e8400-e29b-41d4-a716-446655440000', instruction } })
	);

	await page.route('**/api/v1/games/crossword/finish', async (route) => {
		const { answers } = route.request().postDataJSON() as FinishCrosswordGameRequest;
		const score = (userAnswer: string | null, expectedAnswer: string) => ({
			userAnswer,
			expectedAnswer,
			score: userAnswer === expectedAnswer ? 'CORRECT' : 'INCORRECT'
		});

		await route.fulfill({
			json: {
				score: 800,
				maxScore: 1000,
				accuracy: '80.00%',
				grade: 'B',
				reviewedAnswers: {
					finalWord: score(answers.finalWord, FINAL_WORD),
					questions: Object.entries(SMALL_CROSSWORD_ANSWERS).map(([id, expectedAnswer]) => ({
						id,
						...score(
							answers.questions.find((question) => question.id === id)?.answer ?? null,
							expectedAnswer
						)
					}))
				}
			}
		});
	});
}
