import { expect, type Locator, type Page } from '@playwright/test';
import { E2E_TEST_IDS } from '@e2e/conversations/test-ids';
import { clickTtsAndWaitForSpeak } from '@e2e/shared/helpers/click-tts';

export class ConversationSessionPage {
	readonly pathPrefix = '/conversations/';

	readonly pageRoot: Locator;
	readonly messagesPanel: Locator;
	readonly backButton: Locator;
	readonly messageComposer: Locator;
	readonly messageInput: Locator;
	readonly sendButton: Locator;
	readonly suggestRepliesButton: Locator;
	readonly replySuggestions: Locator;
	readonly replySuggestion: Locator;
	readonly summaryToggle: Locator;
	readonly feedbackPanel: Locator;
	readonly feedbackSummary: Locator;

	constructor(protected readonly page: Page) {
		this.pageRoot = page.getByTestId(E2E_TEST_IDS.session.page);
		this.messagesPanel = page.getByTestId(E2E_TEST_IDS.session.messagesPanel);
		this.backButton = page.getByTestId(E2E_TEST_IDS.session.backButton);
		this.messageComposer = page.getByTestId(E2E_TEST_IDS.session.messageComposer);
		this.messageInput = page.getByTestId(E2E_TEST_IDS.session.messageInput);
		this.sendButton = page.getByTestId(E2E_TEST_IDS.session.sendButton);
		this.suggestRepliesButton = page.getByTestId(E2E_TEST_IDS.session.suggestRepliesButton);
		this.replySuggestions = page.getByTestId(E2E_TEST_IDS.session.replySuggestions);
		this.replySuggestion = page.getByTestId(E2E_TEST_IDS.session.replySuggestion);
		this.summaryToggle = page.getByTestId(E2E_TEST_IDS.session.summaryToggle);
		this.feedbackPanel = page.getByTestId(E2E_TEST_IDS.session.feedbackPanel);
		this.feedbackSummary = page.getByTestId(E2E_TEST_IDS.session.feedbackSummary);
	}

	aiMessage(index: number): Locator {
		return this.page.getByTestId(E2E_TEST_IDS.session.aiMessage(index));
	}

	userMessage(index: number): Locator {
		return this.page.getByTestId(E2E_TEST_IDS.session.userMessage(index));
	}

	messageTtsButton(index: number): Locator {
		return this.page.getByTestId(E2E_TEST_IDS.session.messageTtsButton(index));
	}

	tutorCommentToggle(messageIndex: number): Locator {
		return this.page.getByTestId(E2E_TEST_IDS.session.messageTutorCommentToggle(messageIndex));
	}

	conversationPath(id: string): string {
		return `${this.pathPrefix}${id}`;
	}

	async goto(id: string): Promise<void> {
		await this.page.goto(this.conversationPath(id));
	}

	async expectLoaded(): Promise<void> {
		await this.pageRoot.waitFor({ state: 'visible' });
		await this.messagesPanel.waitFor({ state: 'visible' });
	}

	/**
	 * The panel element is always mounted (collapsed to its 1px border), so `visible` is not enough:
	 * open means it has real width.
	 */
	async isSummaryOpen(): Promise<boolean> {
		return ((await this.feedbackPanel.boundingBox())?.width ?? 0) > 100;
	}

	async openSummary(): Promise<void> {
		if (!(await this.isSummaryOpen())) {
			await expect(this.summaryToggle).toBeEnabled();
			await this.summaryToggle.click();
		}

		await expect.poll(() => this.isSummaryOpen()).toBe(true);
		await this.feedbackSummary.waitFor({ state: 'visible' });
	}

	async closeSummary(): Promise<void> {
		await this.summaryToggle.click();
		await expect.poll(() => this.isSummaryOpen()).toBe(false);
	}

	async waitForAiMessageContent(index: number): Promise<void> {
		const message = this.aiMessage(index);

		await message.waitFor({ state: 'visible' });

		const thinking = message.getByTestId(E2E_TEST_IDS.session.aiMessageThinking(index));

		await expect(thinking).toHaveCount(0, { timeout: 45_000 });
		await expect
			.poll(async () => (await message.innerText()).trim().length > 0, { timeout: 45_000 })
			.toBe(true);
	}

	async waitForAiGreeting(): Promise<void> {
		await this.waitForAiMessageContent(0);
	}

	async expectComposerReady(): Promise<void> {
		await this.messageComposer.waitFor({ state: 'visible' });
		await this.messageInput.waitFor({ state: 'visible' });
		await expect(this.sendButton).toHaveAttribute('aria-label', /\S+/);
		// Send stays disabled until the user types, but loses cursor-wait when AI finishes generating.
		await expect
			.poll(
				async () => {
					const className = await this.sendButton.getAttribute('class');

					return !className?.includes('cursor-wait');
				},
				{ timeout: 30_000 }
			)
			.toBe(true);
	}

	async sendMessage(text: string): Promise<void> {
		await this.messageInput.fill(text);
		await this.sendButton.click();
	}

	async waitForUserMessage(index: number): Promise<void> {
		const message = this.userMessage(index);

		await message.waitFor({ state: 'visible' });
		await expect(message.locator('p').first()).not.toBeEmpty();
	}

	async waitForAiReply(index: number): Promise<void> {
		await this.waitForAiMessageContent(index);
	}

	async clickBack(): Promise<void> {
		await this.backButton.click();
	}

	async expectAiMessageCount(count: number): Promise<void> {
		await expect(this.page.locator('[data-testid^="ai-message-"]')).toHaveCount(count);
	}

	async clickAiMessageTts(messageIndex: number): Promise<void> {
		await clickTtsAndWaitForSpeak(this.page, this.messageTtsButton(messageIndex));
	}

	async waitForUserMessageAnalysis(messageIndex: number): Promise<void> {
		await this.tutorCommentToggle(messageIndex).waitFor({ state: 'visible', timeout: 45_000 });
	}

	async expandUserMessageTutorComment(messageIndex: number): Promise<void> {
		const toggle = this.tutorCommentToggle(messageIndex);

		if ((await toggle.getAttribute('aria-expanded')) !== 'true') {
			await toggle.click();
		}

		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
	}

	async clickUserMessageTutorTts(messageIndex: number): Promise<void> {
		await this.waitForUserMessageAnalysis(messageIndex);
		await this.expandUserMessageTutorComment(messageIndex);
		await clickTtsAndWaitForSpeak(this.page, this.messageTtsButton(messageIndex));
	}
}

export function createConversationSessionPage(page: Page): ConversationSessionPage {
	return new ConversationSessionPage(page);
}
