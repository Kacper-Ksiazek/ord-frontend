import type { Page } from '@playwright/test';
import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { isE2eAuthConfigured } from '@e2e/shared/fixtures/test-env';
import { createGameShellComponent } from '@e2e/games';
import { E2E_TEST_IDS } from '@e2e/games/test-ids';
import { SENTENCES_WRITING_TEST_IDS } from '$games/testing/sentences-writing.test-ids';

const GAME_ID = '650e8400-e29b-41d4-a716-446655440000';

const PETS = { id: '750e8400-e29b-41d4-a716-446655440001', word: 'cat', topic: 'Pets' };
const TRIPS = { id: '750e8400-e29b-41d4-a716-446655440002', word: 'souvenir', topic: 'Trips' };
const PLANS = { id: '750e8400-e29b-41d4-a716-446655440003', word: 'postpone', topic: 'Plans' };

const FIRST_TEXT = 'I have two cats.';
const CHANGED_TEXT = 'My cat sleeps all day.';
const PLANS_TEXT = 'We postponed the meeting.';
const BETTER_TEXT = 'We had to postpone the meeting because of the storm.';

function reviewedTopic(topic: typeof PETS, score: number, suggestedCorrectAnswer: string | null) {
	return {
		...topic,
		score,
		maxScore: 433,
		suggestedCorrectAnswer,
		evaluationCriteria: {
			fitsTopic: true,
			vocabulary: { score: 7, comment: 'Simple but correct.' },
			answerLength: { score: 6, comment: null },
			correctWordUsage: { score: 10, comment: null }
		}
	};
}

/** The AI is slow and random. The first check fails; topics come back in another order. */
async function mockSentencesWritingApi(page: Page): Promise<void> {
	let finishCalls = 0;

	await page.route('**/api/v1/games/sentences-writing/start', (route) =>
		route.fulfill({ json: { gameId: GAME_ID, instruction: [PETS, TRIPS, PLANS] } })
	);

	await page.route('**/api/v1/games/sentences-writing/finish', (route) => {
		finishCalls += 1;

		if (finishCalls === 1) {
			return route.fulfill({ status: 502, json: { status: 502, message: 'Bad gateway' } });
		}

		return route.fulfill({
			json: {
				score: 600,
				maxScore: 1300,
				accuracy: '46.15%',
				grade: 'D',
				reviewedAnswers: [
					reviewedTopic(PLANS, 300, BETTER_TEXT),
					reviewedTopic(PETS, 300, null),
					reviewedTopic(TRIPS, 0, 'I bought a small souvenir in Rome.')
				]
			}
		});
	});
}

test.describe('Sentences writing journey', () => {
	test.beforeEach(() => {
		test.skip(!isE2eAuthConfigured(), 'E2E_OTP_CODE or E2E_OTP_FETCH_URL required');
	});

	for (const { device, viewport } of [
		{ device: 'desktop', viewport: { width: 1280, height: 800 } },
		{ device: 'phone', viewport: { width: 390, height: 844 } }
	]) {
		test(`write, change, finish and review sentences on ${device}`, async ({
			authenticatedPage: page
		}) => {
			const gameShell = createGameShellComponent(page);
			const progress = page.getByTestId(SENTENCES_WRITING_TEST_IDS.progress);
			const word = page.getByTestId(SENTENCES_WRITING_TEST_IDS.word);
			const text = page.getByTestId(SENTENCES_WRITING_TEST_IDS.text);
			const wordHint = page.getByTestId(SENTENCES_WRITING_TEST_IDS.wordHint);
			const next = page.getByTestId(SENTENCES_WRITING_TEST_IDS.next);
			const finish = page.getByTestId(SENTENCES_WRITING_TEST_IDS.finish);
			const finishDialog = page.getByTestId(SENTENCES_WRITING_TEST_IDS.finishDialog);
			const finishStay = page.getByTestId(SENTENCES_WRITING_TEST_IDS.finishStay);
			const finishConfirm = page.getByTestId(SENTENCES_WRITING_TEST_IDS.finishConfirm);
			const emptyTopics = page.getByTestId(SENTENCES_WRITING_TEST_IDS.emptyTopics);

			await page.setViewportSize(viewport);
			await mockSentencesWritingApi(page);

			await test.step('01. Start the game and write about the first topic', async () => {
				await page.goto('/challenges/sentences-writing?difficulty=EASY');
				await expect(word).toHaveText(PETS.word);
				await expect(progress).toContainText('1');

				const hintBefore = await wordHint.innerText();
				await text.fill(FIRST_TEXT);
				await expect(wordHint).toHaveText(hintBefore);
				await text.fill(CHANGED_TEXT);
				await expect(wordHint).not.toHaveText(hintBefore);
				await text.fill(FIRST_TEXT);
			});

			await test.step('02. Skip a topic and reach the last one', async () => {
				await next.click();
				await expect(word).toHaveText(TRIPS.word);
				await expect(text).toBeFocused();
				await expect(text).toHaveValue('');
				await next.click();
				await expect(word).toHaveText(PLANS.word);
				await expect(emptyTopics).toContainText('2');
				await text.fill(PLANS_TEXT);
				await expect(emptyTopics).toContainText('1');
			});

			await test.step('03. Go back and change the first answer', async () => {
				await page.getByTestId(SENTENCES_WRITING_TEST_IDS.goToEmptyTopic).click();
				await expect(word).toHaveText(TRIPS.word);
				await page.getByTestId(SENTENCES_WRITING_TEST_IDS.previous).click();
				await expect(text).toHaveValue(FIRST_TEXT);
				await text.fill(CHANGED_TEXT);
				await next.click();
				await next.click();
				await expect(text).toHaveValue(PLANS_TEXT);
			});

			await test.step('04. Hear about the empty topic, and keep the answers when checking fails', async () => {
				await finish.click();
				await expect(finishDialog).toContainText('1');
				await finishStay.click();
				await expect(text).toHaveValue(PLANS_TEXT);
				await finish.click();
				await finishConfirm.click();
				await expect(page.getByTestId(E2E_TEST_IDS.shell.finishError)).toBeVisible();
				await expect(text).toHaveValue(PLANS_TEXT);
			});

			await test.step('05. Finish without the empty topic', async () => {
				const finishRequest = page.waitForRequest('**/games/sentences-writing/finish');
				await finish.click();
				await finishConfirm.click();

				expect((await finishRequest).postDataJSON()).toEqual({
					gameId: GAME_ID,
					duration: expect.stringMatching(/^\d{2}:\d{2}:\d{2}$/),
					answers: { [PETS.id]: CHANGED_TEXT, [PLANS.id]: PLANS_TEXT }
				});
				await expect(gameShell.result).toBeVisible();
			});

			await test.step('06. Read the review in the order of the game', async () => {
				const reviewed = page.getByTestId(SENTENCES_WRITING_TEST_IDS.reviewedTopic);
				const betterText = page.getByTestId(SENTENCES_WRITING_TEST_IDS.betterText);

				await expect(reviewed).toHaveCount(3);
				await expect(reviewed.nth(0)).toContainText(CHANGED_TEXT);
				await expect(reviewed.nth(0).locator(betterText)).toHaveCount(0);
				await expect(reviewed.nth(1)).toContainText(TRIPS.word);
				await expect(reviewed.nth(2)).toContainText(PLANS_TEXT);
				await expect(reviewed.nth(2).locator(betterText)).toHaveText(BETTER_TEXT);

				const overflow = await page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth
				);
				expect(overflow).toBe(0);
			});
		});
	}
});
