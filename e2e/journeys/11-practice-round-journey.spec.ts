import { test, expect } from '@e2e/shared/fixtures/pages.fixture';
import {
	createConversationSessionPage,
	createPracticeRoundComponent,
	mockPracticeApi,
	PRACTICE_CONVERSATION_ID
} from '@e2e/conversations/session';

/** The API is mocked: AI answers differ each time, and errors are part of the flow. */
test.describe('Practice round journey', () => {
	test('practice a round with an API error, a reload and an expired game', async ({ page }) => {
		const sessionPage = createConversationSessionPage(page);
		const practice = createPracticeRoundComponent(page);
		const api = await mockPracticeApi(page);

		await test.step('01. Open the conversation and see the ready cards', async () => {
			await sessionPage.goto(PRACTICE_CONVERSATION_ID);
			await sessionPage.expectLoaded();
			await sessionPage.openSummary();
			await expect(practice.start).toContainText('5 short exercises ready');
			await expect(practice.wordsToInclude.first()).toContainText('right up my street');
		});

		await test.step('02. Miss a card, then lose the game', async () => {
			await practice.startButton.click();
			await practice.showAnswerButton.click();
			await practice.nextButton.click();

			api.failNext('/games/conversation-round/check-answer', 404);
			await practice.answer.fill('right up my street');
			await practice.checkButton.click();
			await expect(practice.start).toContainText('That round is no longer available.');
		});

		await test.step('03. Start a new round with the missed card first', async () => {
			await practice.startButton.click();
			await practice.expectPosition(1, 5);
			expect(api.startRequests.at(-1)).toEqual({
				conversationId: PRACTICE_CONVERSATION_ID,
				completedCardKeys: [],
				missedCardKeys: ['key-fix']
			});
		});

		await test.step('04. Fix a mistake after an API error, without losing the text', async () => {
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

		await test.step('05. Show the answer with the keyboard only', async () => {
			await expect(practice.nextButton).toBeFocused();
			await page.keyboard.press('Enter');
			await practice.expectPosition(2, 5);
			await expect(practice.wordsToInclude.first()).toBeHidden();
			await expect(practice.answer).toBeFocused();
			await expect(practice.answer).toHaveAccessibleDescription(/Fill the gap.*Jazz is/s);

			api.failNext('/games/conversation-round/check-answer', 503);
			await page.keyboard.press('Tab');
			await page.keyboard.press('Enter');
			await expect(practice.card.getByRole('alert')).toContainText('Press “Show answer” again');
			await expect(practice.checkButton).toHaveText('Check');
			await expect(practice.showAnswerButton).toBeFocused();
			await page.keyboard.press('Enter');
			await expect(practice.result).toContainText('right up my street');
			await expect(practice.wordsToInclude.first()).toBeVisible();
			expect(api.checkRequests.at(-1)?.answer).toBe('');

			await expect(practice.nextButton).toBeFocused();
			await page.keyboard.press('Enter');
			await practice.expectPosition(3, 5);
		});

		await test.step('06. Hide the words to include only while the gap is on screen', async () => {
			await expect(practice.wordsToInclude.first()).toBeHidden();
			const { y } = (await sessionPage.messageComposer.boundingBox()) ?? {};

			await page.getByRole('tab', { name: 'Tips' }).click();
			await expect(practice.wordsToInclude.first()).toBeVisible();
			expect((await sessionPage.messageComposer.boundingBox())?.y).toBe(y);

			await page.getByRole('tab', { name: 'Practice' }).click();
			await expect(practice.wordsToInclude.first()).toBeHidden();
			await sessionPage.closeSummary();
			await expect(practice.wordsToInclude.first()).toBeVisible();
			await sessionPage.openSummary();
			await practice.expectPosition(3, 5);
			await expect(practice.wordsToInclude.first()).toBeHidden();
		});

		await test.step('07. Reload in the middle and continue with the typed text', async () => {
			await practice.answer.fill('off the beaten');
			await expect(practice.answer).toHaveValue('off the beaten');
			await page.reload();
			await sessionPage.expectLoaded();
			await expect.poll(() => sessionPage.isSummaryOpen()).toBe(true);
			await practice.expectPosition(3, 5);
			await expect(practice.answer).toHaveValue('off the beaten');

			await practice.answerWith('off the beaten track');
			await expect(practice.wordsToInclude.first()).toContainText('off the beaten track');
			await practice.nextButton.click();
		});

		await test.step('08. Write two sentences and reach the end', async () => {
			await practice.answerWith('The mountains are my happy place.');
			await expect(practice.result).toContainText('Clear and natural.');
			await practice.nextButton.click();
			await practice.answerWith('The hotel was lovely.');
			await practice.nextButton.click();

			await expect(practice.end).toContainText('4 of 5');
			await expect(practice.end.getByRole('heading', { name: '4 of 5' })).toBeFocused();
			await expect(practice.end).toContainText('right up my street');
			await expect.poll(() => api.finishRequests.length).toBe(1);
			expect(api.finishRequests[0].duration).toMatch(/^\d{2}:\d{2}:\d{2}$/);
		});

		await test.step('09. Save the missed phrase to the vocabulary with one tap', async () => {
			expect(api.createdWords).toHaveLength(0);
			await practice.savePhraseButton.click();
			await expect(practice.end).toContainText('In your vocabulary');
			expect(api.createdWords.map(({ sourceWord }) => sourceWord)).toEqual(['right up my street']);
		});

		await test.step('10. Correct cards are left out of the next round', async () => {
			await practice.doneButton.click();
			await expect(practice.start).toContainText('3 short exercises ready');
			await practice.startButton.click();
			expect(api.startRequests.at(-1)).toMatchObject({
				completedCardKeys: ['key-fix', 'key-gap', 'key-better', 'key-rule'],
				missedCardKeys: ['key-gap-missed']
			});
		});

		await test.step('11. Too little material hides Start until the chat brings more', async () => {
			await practice.showAnswerButton.click();
			await practice.nextButton.click();
			await practice.doneButton.click();
			api.failNext('/games/conversation-round/start', 400);
			await practice.startButton.click();

			await expect(
				practice.start.getByRole('heading', { name: 'Not enough to practice yet' })
			).toBeFocused();
			await expect(practice.startButton).toBeHidden();

			await sessionPage.sendMessage('We loved the lakes.');
			await expect(practice.startButton).toBeEnabled();
		});
	});
});
