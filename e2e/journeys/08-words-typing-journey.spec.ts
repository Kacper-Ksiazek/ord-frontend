import type { Page } from '@playwright/test';
import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { isE2eAuthConfigured } from '@e2e/shared/fixtures/test-env';
import { createChallengesPage, createGameShellComponent } from '@e2e/games';
import { E2E_TEST_IDS } from '@e2e/games/test-ids';
import { WORDS_TYPING_TEST_IDS } from '$games/testing/words-typing.test-ids';

const GAME_ID = '650e8400-e29b-41d4-a716-446655440000';
const CAT_ID = '750e8400-e29b-41d4-a716-446655440001';
const MOTHER_IN_LAW_ID = '750e8400-e29b-41d4-a716-446655440002';
const CAFE_ID = '750e8400-e29b-41d4-a716-446655440003';

const QUESTIONS = [
	{ id: CAT_ID, word: '***', clue: 'A small animal that purrs' },
	{ id: MOTHER_IN_LAW_ID, word: '******-**-***', clue: 'The mother of your husband or wife' },
	{ id: CAFE_ID, word: '****', clue: 'A place where you drink coffee' }
];

/** AI generation is slow and random. The first finish fails, to check that the answers survive. */
async function mockWordsTypingApi(page: Page): Promise<void> {
	let finishCalls = 0;

	await page.route('**/api/v1/games/words-typing/start', (route) =>
		route.fulfill({ json: { gameId: GAME_ID, instruction: QUESTIONS } })
	);

	await page.route('**/api/v1/games/words-typing/finish', (route) => {
		finishCalls += 1;

		if (finishCalls === 1) {
			return route.fulfill({ status: 500, json: { status: 500, message: 'Server error' } });
		}

		return route.fulfill({
			json: {
				score: 300,
				maxScore: 600,
				accuracy: '50.00%',
				grade: 'C',
				reviewedAnswers: [
					{
						id: CAFE_ID,
						expectedAnswer: 'café',
						userAnswer: 'cafe',
						score: 'HALF_CORRECT',
						pointsEarned: 100,
						maxPoints: 200
					},
					{
						id: CAT_ID,
						expectedAnswer: 'cat',
						userAnswer: 'cat',
						score: 'CORRECT',
						pointsEarned: 200,
						maxPoints: 200
					},
					{
						id: MOTHER_IN_LAW_ID,
						expectedAnswer: 'mother-in-law',
						userAnswer: null,
						score: 'INCORRECT',
						pointsEarned: 0,
						maxPoints: 200
					}
				]
			}
		});
	});
}

test.describe('Words typing journey', () => {
	test.beforeEach(() => {
		test.skip(!isE2eAuthConfigured(), 'E2E_OTP_CODE or E2E_OTP_FETCH_URL required');
	});

	test('type answers, skip and change some, finish and read the review', async ({
		authenticatedPage: page
	}) => {
		const challengesPage = createChallengesPage(page);
		const gameShell = createGameShellComponent(page);
		const progress = page.getByTestId(WORDS_TYPING_TEST_IDS.progress);
		const clue = page.getByTestId(WORDS_TYPING_TEST_IDS.clue);
		const input = page.getByTestId(WORDS_TYPING_TEST_IDS.input);
		const back = page.getByTestId(WORDS_TYPING_TEST_IDS.back);
		const next = page.getByTestId(WORDS_TYPING_TEST_IDS.next);
		const unanswered = page.getByTestId(WORDS_TYPING_TEST_IDS.unanswered);
		const finishAnyway = page.getByTestId(WORDS_TYPING_TEST_IDS.finishAnyway);
		const reviewedAnswers = page.getByTestId(WORDS_TYPING_TEST_IDS.reviewedAnswer);

		await mockWordsTypingApi(page);

		await test.step('01. Start the game and see the first clue', async () => {
			await page.goto(challengesPage.path);
			await challengesPage.expectLoaded();
			await challengesPage.startGame('WORDS_TYPING', 'EASY');

			await expect(clue).toHaveText(QUESTIONS[0].clue);
			await expect(progress).toContainText('1');
			await expect(back).toBeDisabled();
			await expect(input).toBeFocused();
		});

		await test.step('02. Answer with Enter and skip the next clue', async () => {
			await page.keyboard.type('cta');
			await page.keyboard.press('Enter');
			await expect(clue).toHaveText(QUESTIONS[1].clue);
			await expect(input).toHaveValue('');

			await next.click();
			await expect(clue).toHaveText(QUESTIONS[2].clue);
			await expect(input).toBeFocused();
			await page.keyboard.type('cafe');
		});

		await test.step('03. Go back and change the first answer', async () => {
			await back.click();
			await back.click();
			await expect(input).toHaveValue('cta');
			await input.fill('cat');
			await next.click();
			await next.click();
			await expect(input).toHaveValue('cafe');
		});

		await test.step('04. Finish with a clue left out and return to it', async () => {
			await next.click();
			await expect(unanswered).toContainText('1');

			await page.getByTestId(WORDS_TYPING_TEST_IDS.answerMissing).click();
			await expect(clue).toHaveText(QUESTIONS[1].clue);
		});

		await test.step('05. Finish anyway and keep the answers when it fails', async () => {
			await next.click();
			await next.click();
			await finishAnyway.click();

			await expect(page.getByTestId(E2E_TEST_IDS.shell.finishError)).toBeVisible();
			await expect(unanswered).toBeVisible();
		});

		await test.step('06. Finish again without sending the unanswered clue', async () => {
			const finishRequest = page.waitForRequest('**/games/words-typing/finish');
			await finishAnyway.click();

			expect((await finishRequest).postDataJSON()).toEqual({
				gameId: GAME_ID,
				duration: expect.stringMatching(/^\d{2}:\d{2}:\d{2}$/),
				answers: [
					{ id: CAT_ID, answer: 'cat' },
					{ id: CAFE_ID, answer: 'cafe' }
				]
			});
			await expect(gameShell.result).toBeVisible();
		});

		await test.step('07. Read the review in the order of the clues', async () => {
			await expect(reviewedAnswers).toHaveCount(QUESTIONS.length);

			for (const [index, question] of QUESTIONS.entries()) {
				await expect(reviewedAnswers.nth(index)).toContainText(question.clue);
			}

			await expect(reviewedAnswers.nth(1)).toContainText('mother-in-law');
			await expect(reviewedAnswers.nth(2)).toContainText('cafe');
			await expect(reviewedAnswers.nth(2)).toContainText('café');
			await expect(page.getByTestId(WORDS_TYPING_TEST_IDS.reviewedAnswerPoints)).toHaveCount(
				QUESTIONS.length
			);
			await expect(reviewedAnswers.nth(0)).toContainText('200 of 200 points');
			await expect(reviewedAnswers.nth(2)).toContainText('100 of 200 points');
		});

		await test.step('08. Play again from an empty first clue', async () => {
			await page.getByTestId(E2E_TEST_IDS.shell.playAgain).click();
			await expect(clue).toHaveText(QUESTIONS[0].clue);
			await expect(input).toHaveValue('');
		});
	});
});
