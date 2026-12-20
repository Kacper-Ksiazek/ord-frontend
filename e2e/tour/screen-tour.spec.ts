import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { isE2eAuthConfigured, testEnv } from '@e2e/shared/fixtures/test-env';
import { uniqueE2eWord } from '@e2e/shared/helpers/unique-e2e-word';
import { STORAGE_KEYS } from '$lib/utils/local-storage';
import { E2E_TEST_IDS as AI_EXPLAINER_TEST_IDS } from '@e2e/ai-explainer';
import { E2E_TEST_IDS as AUTH_TEST_IDS } from '@e2e/auth/test-ids';
import { E2E_TEST_IDS as APP_LAYOUTS_TEST_IDS } from '@e2e/app-layouts/test-ids';
import { E2E_TEST_IDS as CONVERSATIONS_TEST_IDS } from '@e2e/conversations/test-ids';
import { createCreateConversationPage } from '@e2e/conversations/create';
import { createConversationSessionPage } from '@e2e/conversations/session';
import { createConversationsListPage } from '@e2e/conversations/list';
import { createWordsInboxPage } from '@e2e/words';
import { createWordWithAiFill } from '@e2e/words/helpers/create-word-with-ai-fill';

/**
 * Screen tour (not a regression test): captures full-page PNGs of every screen so screen-migration
 * PRs can show before/after evidence. Env-gated (`SCREEN_TOUR=1`), run by its own config
 * (`e2e/screen-tour.config.ts`). A screen that cannot be reached is logged and skipped; the tour
 * never fails because of a single screen.
 */

const OUTPUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'screen-tour');

const THEMES = ['light', 'dark'] as const;
const VIEWPORTS = {
	desktop: { width: 1440, height: 900 },
	phone: { width: 390, height: 844 }
} as const;

type Theme = (typeof THEMES)[number];
type ViewportName = keyof typeof VIEWPORTS;

const SETTLE_TIMEOUT_MS = 10_000;

async function setStoredTheme(page: Page, theme: Theme): Promise<void> {
	await page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [
		STORAGE_KEYS.THEME,
		theme
	] as const);
}

/** Network idle (best effort: SSE streams may keep it busy) and no skeleton left on screen. */
async function waitForSettled(page: Page): Promise<void> {
	await page.waitForLoadState('networkidle', { timeout: SETTLE_TIMEOUT_MS }).catch(() => undefined);
	await expect(page.locator('[data-testid*="skeleton"], [class*="animate-pulse"]'))
		.toHaveCount(0, { timeout: SETTLE_TIMEOUT_MS })
		.catch(() => undefined);
	await page.evaluate(() => document.fonts.ready);
}

test.describe('Screen tour', () => {
	test.skip(process.env.SCREEN_TOUR !== '1', 'Set SCREEN_TOUR=1 to run the screen tour');

	test.beforeEach(() => {
		test.skip(!isE2eAuthConfigured(), 'E2E_OTP_CODE or E2E_OTP_FETCH_URL required');
	});

	test('capture every screen in light and dark, desktop and phone', async ({
		authenticatedPage: page,
		browser
	}, testInfo) => {
		fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
		fs.mkdirSync(OUTPUT_DIR, { recursive: true });

		const skipped: string[] = [];
		let screenNumber = 0;

		/**
		 * `prepare` must navigate and wait until the screen is ready, with no side effects, because it
		 * runs once per theme x viewport.
		 */
		async function captureScreen(
			name: string,
			prepare: (page: Page) => Promise<void>,
			targetPage: Page = page
		): Promise<void> {
			screenNumber += 1;
			const prefix = `${String(screenNumber).padStart(2, '0')}-${name}`;

			await test.step(`${prefix}`, async () => {
				try {
					for (const theme of THEMES) {
						for (const viewport of Object.keys(VIEWPORTS) as ViewportName[]) {
							await targetPage.setViewportSize(VIEWPORTS[viewport]);
							await setStoredTheme(targetPage, theme);
							await targetPage.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
							await prepare(targetPage);
							await waitForSettled(targetPage);
							await targetPage.screenshot({
								path: path.join(OUTPUT_DIR, `${prefix}--${theme}--${viewport}.png`),
								fullPage: true,
								animations: 'disabled'
							});
						}
					}
				} catch (error) {
					const message = error instanceof Error ? error.message.split('\n')[0] : String(error);

					skipped.push(`${prefix}: ${message}`);
					console.warn(`[screen-tour] skipped ${prefix}: ${message}`);
				}
			});
		}

		const conversationsListPage = createConversationsListPage(page);
		const createConversationPage = createCreateConversationPage(page);
		const conversationSessionPage = createConversationSessionPage(page);
		const wordsInboxPage = createWordsInboxPage(page);
		const sourceWord = uniqueE2eWord('tour', testInfo.workerIndex);
		let conversationId: string | undefined;

		await test.step('seed: one word, one conversation with analysis, one explanation', async () => {
			await test
				.step('seed word', async () => {
					await createWordWithAiFill(page, sourceWord);
				})
				.catch((error: unknown) => skipped.push(`seed word: ${String(error).split('\n')[0]}`));

			await test
				.step('seed conversation', async () => {
					await createConversationPage.gotoFresh();
					await createConversationPage.completeTypeToneTopicSteps();
					await createConversationPage.startConversationAndWaitForSession();
					await conversationSessionPage.expectLoaded();
					await conversationSessionPage.waitForAiGreeting();
					await conversationSessionPage.expectComposerReady();
					await conversationSessionPage.sendMessage('Yesterday I go to the cinema with my friends.');
					await conversationSessionPage.waitForUserMessage(1);
					await conversationSessionPage.waitForAiReply(2);
					await conversationSessionPage.waitForUserMessageAnalysis(1);
					conversationId = new URL(page.url()).pathname.split('/').pop();
				})
				.catch((error: unknown) => skipped.push(`seed conversation: ${String(error).split('\n')[0]}`));

			await test
				.step('seed explanation', async () => {
					await page.goto(`/explain?phrase=${encodeURIComponent('break the ice')}`);
					await page
						.getByTestId(AI_EXPLAINER_TEST_IDS.explainInline.explanation)
						.waitFor({ state: 'visible', timeout: 60_000 });
					await page
						.getByTestId(AI_EXPLAINER_TEST_IDS.explainInline.explanationSkeleton)
						.waitFor({ state: 'hidden', timeout: 60_000 });
				})
				.catch((error: unknown) => skipped.push(`seed explanation: ${String(error).split('\n')[0]}`));
		});

		await captureScreen('home', async (p) => {
			await p.goto('/');
			await p.getByTestId(APP_LAYOUTS_TEST_IDS.sidebar.root).waitFor({ state: 'visible' });
		});

		await captureScreen('words-list', async () => {
			await wordsInboxPage.goto();
			await wordsInboxPage.expectLoaded();
		});

		await captureScreen('word-detail', async () => {
			await wordsInboxPage.goto();
			await wordsInboxPage.expectLoaded();
			await wordsInboxPage.search(sourceWord);
			await wordsInboxPage.expectWordVisible(sourceWord);
			await wordsInboxPage.openWordBySourceText(sourceWord);
			await wordsInboxPage.detailPanel.waitFor({ state: 'visible' });
		});

		await captureScreen('conversations-list', async () => {
			await conversationsListPage.goto();
			await conversationsListPage.expectLoaded();
			await conversationsListPage.expectListOrEmptyState();
		});

		for (const step of ['type', 'tone', 'topic', 'summary'] as const) {
			await captureScreen(`create-conversation-${step}`, async () => {
				await createConversationPage.gotoFresh();

				if (step === 'type') {
					return;
				}

				await createConversationPage.selectType('SMALL_TALK');
				await createConversationPage.clickNext();
				await createConversationPage.expectStepVisible('tone');

				if (step === 'tone') {
					return;
				}

				await createConversationPage.selectTone('FRIENDLY');
				await createConversationPage.clickNext();
				await createConversationPage.expectStepVisible('topic');
				await createConversationPage.waitForTopicRow(0);

				if (step === 'topic') {
					return;
				}

				await createConversationPage.selectTopicRow(0);
				await createConversationPage.clickNext();
				await createConversationPage.waitForSummaryReady();
			});
		}

		await captureScreen('conversation-session', async (p) => {
			if (!conversationId) {
				throw new Error('no seeded conversation');
			}

			await conversationSessionPage.goto(conversationId);
			await conversationSessionPage.expectLoaded();
			await conversationSessionPage.waitForAiGreeting();
			await p.getByTestId(CONVERSATIONS_TEST_IDS.session.layoutSkeleton).waitFor({ state: 'hidden' });
		});

		await captureScreen('conversation-session-summary', async (p) => {
			if (!conversationId) {
				throw new Error('no seeded conversation');
			}

			await conversationSessionPage.goto(conversationId);
			await conversationSessionPage.expectLoaded();
			await conversationSessionPage.waitForAiGreeting();

			await conversationSessionPage.openSummary();
			await p
				.getByTestId(CONVERSATIONS_TEST_IDS.session.feedbackSummaryTabs)
				.waitFor({ state: 'visible' });
		});

		await captureScreen('explain', async (p) => {
			await p.goto('/explain');
			await p.getByTestId(AI_EXPLAINER_TEST_IDS.explainPage.root).waitFor({ state: 'visible' });
		});

		await captureScreen('explain-result', async (p) => {
			await p.goto(`/explain?phrase=${encodeURIComponent('break the ice')}`);
			await p
				.getByTestId(AI_EXPLAINER_TEST_IDS.explainInline.explanation)
				.waitFor({ state: 'visible', timeout: 60_000 });
			// The answer card fades in (JS transition): `visible` is already true at opacity 0, so wait for it to finish.
			await expect(p.getByTestId(AI_EXPLAINER_TEST_IDS.explainInline.answer)).toHaveCSS(
				'opacity',
				'1'
			);
		});

		await captureScreen('explain-history', async (p) => {
			await p.goto('/explain/history');
			await p.getByTestId(AI_EXPLAINER_TEST_IDS.explainHistoryPage.root).waitFor({ state: 'visible' });
		});

		// Logged out: fresh context without the OTP session.
		const loggedOutContext = await browser.newContext({
			baseURL: testEnv.baseUrl,
			reducedMotion: 'reduce'
		});
		const loggedOutPage = await loggedOutContext.newPage();

		try {
			await loggedOutPage.goto('/login', { waitUntil: 'domcontentloaded' });
			await captureScreen(
				'login',
				async (p) => {
					await p.goto('/login', { waitUntil: 'domcontentloaded' });
					await p
						.getByTestId(AUTH_TEST_IDS.login.emailInput)
						.waitFor({ state: 'visible', timeout: 30_000 });
				},
				loggedOutPage
			);
		} finally {
			await loggedOutContext.close();
		}

		const captured = fs.readdirSync(OUTPUT_DIR).filter((file) => file.endsWith('.png'));

		console.log(`[screen-tour] captured ${captured.length} screenshots`);

		if (skipped.length > 0) {
			console.warn(`[screen-tour] skipped:\n${skipped.join('\n')}`);
			fs.writeFileSync(path.join(OUTPUT_DIR, 'SKIPPED.txt'), `${skipped.join('\n')}\n`);
		}

		expect.soft(captured.length, 'tour captured at least one screenshot').toBeGreaterThan(0);
	});
});
