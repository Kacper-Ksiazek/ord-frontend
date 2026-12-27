import { test, expect } from '@e2e/shared/fixtures/pages.fixture';
import {
	createConversationSessionPage,
	createPracticeRoundComponent,
	mockPracticeApi,
	PRACTICE_CONVERSATION_ID
} from '@e2e/conversations/session';

/** The API is mocked: AI answers differ each time, and errors are part of the flow. */
test.describe('Practice round journey', () => {
	test('practise a round with an API error, a reload and an expired game', async ({ page }) => {
		const sessionPage = createConversationSessionPage(page);
		const practice = createPracticeRoundComponent(page);
		const api = await mockPracticeApi(page);

		await test.step('01. Open the conversation and see the ready cards', async () => {
			await sessionPage.goto(PRACTICE_CONVERSATION_ID);
			await sessionPage.expectLoaded();
			await sessionPage.openSummary();
			await expect(practice.start).toContainText('5 cards ready');
			await expect(practice.wordsToInclude.first()).toContainText('right up my street');
		});

		await test.step('02. Fix a mistake after an API error, without losing the text', async () => {
			await practice.startButton.click();
			await practice.expectPosition(1, 5);
			await expect(practice.answer).toBeFocused();
			await expect(practice.answer).toHaveValue('The weather were');

			api.failNext('/games/conversation-round/check-answer', 503);
			await practice.answer.fill('The weather was');
			await practice.checkButton.click();
			await expect(practice.card.getByRole('alert')).toBeVisible();
			await expect(practice.answer).toHaveValue('The weather was');

			await practice.checkButton.click();
			await expect(practice.result).toContainText("That's right.");
		});

		await test.step('03. Show the answer with the keyboard only', async () => {
			await expect(practice.nextButton).toBeFocused();
			await page.keyboard.press('Enter');
			await practice.expectPosition(2, 5);
			await expect(practice.answer).toBeFocused();

			await page.keyboard.press('Tab');
			await expect(practice.showAnswerButton).toBeFocused();
			await page.keyboard.press('Enter');
			await expect(practice.result).toContainText('right up my street');
			expect(api.checkRequests.at(-1)?.answer).toBe('');

			await expect(practice.nextButton).toBeFocused();
			await page.keyboard.press('Enter');
			await practice.expectPosition(3, 5);
		});

		await test.step('04. Reload in the middle and continue with the typed text', async () => {
			await practice.answer.fill('off the beaten');
			await expect(practice.answer).toHaveValue('off the beaten');
			await page.reload();
			await sessionPage.expectLoaded();
			await sessionPage.openSummary();
			await practice.expectPosition(3, 5);
			await expect(practice.answer).toHaveValue('off the beaten');

			await practice.answerWith('off the beaten track');
			await expect(practice.wordsToInclude.first()).toContainText('off the beaten track');
			await practice.nextButton.click();
		});

		await test.step('05. Write two sentences and reach the end', async () => {
			await practice.answerWith('The mountains are my happy place.');
			await expect(practice.result).toContainText('Clear and natural.');
			await practice.nextButton.click();
			await practice.answerWith('The hotel was lovely.');
			await practice.nextButton.click();

			await expect(practice.end).toContainText('4 of 5');
			await expect(practice.end).toContainText('right up my street');
			await expect.poll(() => api.finishRequests.length).toBe(1);
			expect(api.finishRequests[0].duration).toMatch(/^\d{2}:\d{2}:\d{2}$/);
		});

		await test.step('06. Save the missed phrase to the vocabulary with one tap', async () => {
			expect(api.createdWords).toHaveLength(0);
			await practice.savePhraseButton.click();
			await expect(practice.end).toContainText('In your vocabulary');
			expect(api.createdWords.map(({ sourceWord }) => sourceWord)).toEqual(['right up my street']);
		});

		await test.step('07. Correct cards are left out of the next round', async () => {
			await practice.doneButton.click();
			await expect(practice.start).toContainText('3 cards ready');
			await practice.startButton.click();
			expect(api.startRequests.at(-1)).toMatchObject({
				completedCardKeys: ['key-fix', 'key-gap', 'key-better', 'key-rule'],
				missedCardKeys: ['key-gap-missed']
			});
		});
	});

	test('offer a new round when the game has expired', async ({ page }) => {
		const sessionPage = createConversationSessionPage(page);
		const practice = createPracticeRoundComponent(page);
		const api = await mockPracticeApi(page);

		await test.step('01. Miss a card, then lose the game', async () => {
			await sessionPage.goto(PRACTICE_CONVERSATION_ID);
			await sessionPage.openSummary();
			await practice.startButton.click();
			await practice.showAnswerButton.click();
			await practice.nextButton.click();

			api.failNext('/games/conversation-round/check-answer', 404);
			await practice.answer.fill('right up my street');
			await practice.checkButton.click();
			await expect(practice.start).toContainText('That round is no longer available.');
		});

		await test.step('02. Start a new round with the missed card first', async () => {
			await practice.startButton.click();
			await practice.expectPosition(1, 5);
			expect(api.startRequests.at(-1)).toEqual({
				conversationId: PRACTICE_CONVERSATION_ID,
				completedCardKeys: [],
				missedCardKeys: ['key-fix']
			});
		});
	});
});
