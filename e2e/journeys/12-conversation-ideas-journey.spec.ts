import { test, expect } from '@e2e/shared/fixtures/pages.fixture';
import {
	createConversationSessionPage,
	createPracticeRoundComponent,
	mockPracticeApi,
	PRACTICE_CONVERSATION_ID
} from '@e2e/conversations/session';

const SUGGEST_REPLIES = '/conversations/ongoing/user/suggest-replies';

/** The API is mocked: ideas differ each time, and a late answer cannot be timed with the real one. */
test.describe('Conversation ideas journey', () => {
	test('continue a chat with ideas and suggested phrases, without losing the draft', async ({
		page
	}) => {
		const sessionPage = createConversationSessionPage(page);
		const practice = createPracticeRoundComponent(page);
		const api = await mockPracticeApi(page);
		const { messageInput, suggestRepliesButton, replySuggestions, replySuggestion } = sessionPage;

		await test.step('01. Add an idea to the text already written', async () => {
			await sessionPage.goto(PRACTICE_CONVERSATION_ID);
			await sessionPage.expectLoaded();
			await messageInput.fill('Good question!');
			await expect(suggestRepliesButton).toHaveAttribute('aria-expanded', 'false');

			const release = api.holdNext(SUGGEST_REPLIES);
			await suggestRepliesButton.click();
			await expect(suggestRepliesButton).toHaveAttribute('aria-expanded', 'true');
			await expect(replySuggestions.getByRole('status')).toBeEmpty();
			release();
			await expect(replySuggestions.getByRole('status')).toHaveText('Ideas ready: 2');

			await replySuggestion.first().click();
			await expect(messageInput).toHaveValue('Good question! First idea after 2 messages.');
			await expect(messageInput).toBeFocused();
			await expect(replySuggestions).toBeHidden();
		});

		await test.step('02. Another idea replaces an untouched one', async () => {
			await messageInput.fill('');
			await suggestRepliesButton.click();
			await replySuggestion.first().click();
			await suggestRepliesButton.click();
			await replySuggestion.last().click();
			await expect(messageInput).toHaveValue('Second idea after 2 messages.');
		});

		await test.step('03. Closing the ideas returns to their button', async () => {
			await suggestRepliesButton.click();
			await replySuggestions.getByRole('button', { name: 'Close suggestions' }).click();
			await expect(replySuggestions).toBeHidden();
			await expect(suggestRepliesButton).toBeFocused();
		});

		await test.step('04. Switching browser tabs keeps the draft, the ideas and the card', async () => {
			await sessionPage.openSummary();
			await practice.startButton.click();
			await practice.expectPosition(1, 5);
			await messageInput.fill('My draft');
			await suggestRepliesButton.click();
			const requestsCount = api.conversationRequestsCount;

			await page.evaluate(() => {
				window.dispatchEvent(new Event('visibilitychange'));
				window.dispatchEvent(new Event('offline'));
				window.dispatchEvent(new Event('online'));
			});

			await practice.answerWith('The weather was');
			await expect(messageInput).toHaveValue('My draft');
			await expect(replySuggestion).toHaveCount(2);
			expect(api.conversationRequestsCount).toBe(requestsCount);
		});

		await test.step('05. A phrase used in another form leaves the row', async () => {
			const chip = practice.wordsToInclude.filter({ hasText: 'gravitate towards' });
			await expect(chip).toBeVisible();
			await sessionPage.sendMessage('We gravitated towards the lakes.');
			await expect(chip).toHaveCount(0);
			await expect(practice.wordsToInclude.first()).toBeVisible();
			await sessionPage.waitForAiReply(3);
		});

		await test.step('06. Ideas that arrive after sending are not shown', async () => {
			await sessionPage.expectComposerReady();
			const release = api.holdNext(SUGGEST_REPLIES);
			await suggestRepliesButton.click();
			await expect(replySuggestions).toBeVisible();
			await sessionPage.sendMessage('Next time I will try the sea.');
			await expect(replySuggestions).toBeHidden();
			await sessionPage.waitForAiReply(5);

			const lateResponse = page.waitForResponse((response) =>
				response.url().endsWith(SUGGEST_REPLIES)
			);
			release();
			await lateResponse;
			await expect(replySuggestions).toBeHidden();

			await suggestRepliesButton.click();
			await expect(replySuggestion.first()).toContainText('First idea after 6 messages.');
		});

		await test.step('07. Leave and come back to see the sent messages', async () => {
			await sessionPage.clickBack();
			await expect(sessionPage.pageRoot).toBeHidden();
			await page.goBack();
			await sessionPage.expectLoaded();
			await expect(sessionPage.messagesPanel).toContainText('Next time I will try the sea.');
		});
	});
});
