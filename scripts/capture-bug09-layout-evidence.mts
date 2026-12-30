/**
 * BUG-09 layout evidence: mocked API, element-bound region JSON, full-page PNGs.
 *
 * Run on `main` for BEFORE and on the fix branch for AFTER (code behaviour differs).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';
import {
	mergeRegions,
	boxFromLocator,
	boxFromElement,
	type RegionsFile
} from './bug09-evidence-regions.ts';

const BASE_URL = process.env.EVIDENCE_BASE_URL ?? 'http://localhost:5173';
const API_URL = process.env.PUBLIC_API_URL ?? 'http://localhost:8080';
const TAG = process.env.EVIDENCE_TAG ?? 'after';
const OUT_DIR =
	process.env.EVIDENCE_OUT_DIR ?? path.join(process.cwd(), 'evidence', 'bug09-layout', TAG);

const PRACTICE_CONVERSATION_ID = '11111111-1111-4111-8111-111111111111';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner@example.com',
	name: 'Alex',
	selectedLearningLanguage: 'ENGLISH'
};

/** Rich enough for tips, ratings, and “Words to include” chips (mocked). */
const CONVERSATION = {
	id: PRACTICE_CONVERSATION_ID,
	topic: 'Test UX 30.12: What did you do last weekend?',
	language: 'ENGLISH',
	proficiencyLevel: 'B2',
	type: 'SMALL_TALK',
	aiTone: 'FRIENDLY',
	aiInterlocutorName: 'Emma',
	aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
	createdAt: '2026-12-30T10:00:00Z',
	updatedAt: '2026-12-30T10:05:00Z',
	messages: [
		{
			sender: 'AI',
			content: 'Hey! How was your weekend? Did you do anything fun, or was it more of a quiet one?',
			createdAt: '2026-12-30T10:00:00Z',
			learningTips: {
				grammarTips: [{ rule: 'Past simple', explanation: 'Finished events use past simple.' }],
				vocabularyTips: [{ word: 'weekend', definition: 'Saturday and Sunday' }],
				phraseTips: [
					{ phrase: 'anything fun', meaning: 'something enjoyable' },
					{
						phrase: 'What did you think of the ending',
						meaning: 'ask for an opinion on how something finished'
					}
				]
			}
		},
		{
			sender: 'USER',
			content:
				'I went to the cinema on Saturday and saw a great film. What did you think of the ending would be my question to friends.',
			createdAt: '2026-12-30T10:01:00Z',
			analysis: {
				grammar: 8,
				vocabulary: 7,
				naturalness: 7,
				tutorComment: 'Nice flow — watch article use with cinema.',
				mistakes: [],
				suggestions: [],
				strengths: []
			}
		},
		{
			sender: 'AI',
			content: 'Sounds like a solid weekend! Would you recommend the film?',
			createdAt: '2026-12-30T10:02:00Z',
			learningTips: {
				grammarTips: [],
				vocabularyTips: [{ word: 'recommend', definition: 'suggest something to others' }],
				phraseTips: [{ phrase: 'solid weekend', meaning: 'a good, reliable weekend' }]
			}
		}
	]
};

async function installApiMocks(page: Page) {
	await page.route(`${API_URL}/api/v1/**`, async (route) => {
		const request = route.request();
		const url = new URL(request.url());
		const apiPath = url.pathname.replace('/api/v1', '');

		const headers = {
			'access-control-allow-origin': new URL(BASE_URL).origin,
			'access-control-allow-credentials': 'true'
		};

		const json = (body: unknown, status = 200) =>
			route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });

		if (apiPath === '/users/me') {
			await json(MOCK_USER);

			return;
		}

		if (apiPath === `/conversations/${PRACTICE_CONVERSATION_ID}`) {
			await json(CONVERSATION);

			return;
		}

		if (apiPath === '/words/overview') {
			await json({ bookmarkedCount: 27, totalWords: 42 });

			return;
		}

		if (apiPath === '/banks') {
			await json([]);

			return;
		}

		if (apiPath === '/words' && request.method() === 'GET') {
			await json({
				content: [
					{
						id: 'w1',
						sourceWord: 'perspicacious',
						language: 'ENGLISH',
						type: 'ADJECTIVE',
						extraMark: 'FORMAL',
						bookmarked: false,
						translations: ['bystry'],
						definition: 'Keen understanding.',
						createdAt: '2026-12-30T10:00:00Z'
					}
				],
				totalElements: 1,
				totalPages: 1,
				number: 0,
				size: 500
			});

			return;
		}

		if (apiPath === '/explanations') {
			await json([]);

			return;
		}

		if (apiPath === '/games/conversation-round/start') {
			await json({
				gameId: 'mock-game',
				instruction: [
					{
						id: 'c1',
						key: 'k1',
						type: 'FILL_GAP',
						sentence: 'It was ___ fun.',
						phrase: null,
						hint: 'enjoyable'
					}
				]
			});

			return;
		}

		if (apiPath === '/conversations/ongoing/user/suggest-replies') {
			await json({ replies: [] });

			return;
		}

		await json({ message: 'Unhandled mock path', path: apiPath }, 404);
	});
}

async function gotoAuthed(page: Page, targetPath: string) {
	await page.goto(new URL(targetPath, BASE_URL).href, {
		waitUntil: 'domcontentloaded',
		timeout: 90_000
	});
}

async function captureNamed(page: Page, stem: string, regions: RegionsFile): Promise<void> {
	const png = path.join(OUT_DIR, `${stem}.png`);
	const jsonPath = path.join(OUT_DIR, `${stem}.regions.json`);

	await page.screenshot({ path: png, fullPage: false });
	await writeFile(jsonPath, JSON.stringify(regions, null, 2));
}

async function withPage(
	browser: Browser,
	viewport: { width: number; height: number },
	run: (page: Page) => Promise<void>
) {
	const context = await browser.newContext({
		viewport,
		// Keep DPR at 1 so Playwright bounding boxes match screenshot pixels in annotate script.
		deviceScaleFactor: 1,
		isMobile: viewport.width <= 767,
		hasTouch: viewport.width <= 767
	});
	const page = await context.newPage();
	await installApiMocks(page);
	await run(page);
	await context.close();
}

async function captureConversationChipsVisible(page: Page) {
	await gotoAuthed(page, `/conversations/${PRACTICE_CONVERSATION_ID}`);
	await page.getByTestId('conversation-session-page').waitFor({ timeout: 60_000 });
	await page.getByTestId('words-to-include').waitFor({ timeout: 30_000 });
	await page
		.getByTestId('message-tutor-comment-toggle-1')
		.waitFor({ timeout: 30_000 })
		.catch(() => {});

	const regions = mergeRegions(
		[{ n: 1, label: 'Per-message tutor rating row (Grammar / Vocabulary / Naturalness)' }],
		[await boxFromLocator(page, '[data-testid="message-tutor-comment-toggle-1"]', 1)]
	);
	await captureNamed(page, '390-conversation-ratings-mobile', regions);
}

async function main() {
	await mkdir(OUT_DIR, { recursive: true });

	const browser = await chromium.launch();

	await withPage(browser, { width: 390, height: 844 }, async (page) => {
		await gotoAuthed(page, '/words');
		await page.getByTestId('words-inbox-view-toggle').waitFor({ timeout: 60_000 });

		const recommendTab = page.getByTestId('words-inbox-view-toggle-tab-recommend');
		const recommendLabel = await recommendTab
			.innerText()
			.then((t) => t.trim())
			.catch(() => '');
		const showsRecommendationsText = /recommend/i.test(recommendLabel);

		const wordsRegions = mergeRegions(
			[
				{
					n: 1,
					label: showsRecommendationsText
						? 'Words inbox view tabs (truncated Recommendations label)'
						: 'Words inbox view tabs (icon-only on narrow — no truncation)'
				}
			],
			[await boxFromLocator(page, '[data-testid="words-inbox-view-toggle"]', 1)]
		);
		await captureNamed(page, '390-words-mobile', wordsRegions);

		await gotoAuthed(page, '/explain');
		await page.getByTestId('explain-phrase-inline-phrase').waitFor({ timeout: 60_000 });
		const explainRegions = mergeRegions(
			[{ n: 1, label: 'Explain composer phrase input (placeholder)' }],
			[await boxFromLocator(page, '[data-testid="explain-phrase-inline-phrase"]', 1)]
		);
		await captureNamed(page, '390-explain-mobile', explainRegions);

		await captureConversationChipsVisible(page);
	});

	await withPage(browser, { width: 820, height: 900 }, async (page) => {
		await gotoAuthed(page, `/conversations/${PRACTICE_CONVERSATION_ID}`);
		await page.getByTestId('conversation-session-page').waitFor({ timeout: 60_000 });
		await page.getByText('Hey!').first().waitFor({ timeout: 60_000 });
		const summaryToggle = page.getByTestId('session-summary-toggle');
		await summaryToggle.waitFor({ state: 'visible', timeout: 60_000 });
		await page.waitForFunction(
			() => {
				const el = document.querySelector<HTMLButtonElement>('[data-testid="session-summary-toggle"]');

				return el !== null && !el.disabled;
			},
			{ timeout: 60_000 }
		);
		await summaryToggle.click();
		await page.getByTestId('feedback-panel').waitFor({ timeout: 30_000 });

		const messagesVisible = await page.getByTestId('messages-panel').isVisible();

		if (messagesVisible) {
			await page.getByTestId('words-to-include').waitFor({ timeout: 30_000 });
			const regions = mergeRegions(
				[
					{ n: 1, label: 'Sidebar (expanded vs icon rail)' },
					{ n: 2, label: 'Messages column with chat + composer' },
					{ n: 3, label: 'Words to include chips' },
					{ n: 4, label: 'Session summary side panel' }
				],
				[
					await boxFromLocator(page, '[data-testid="sidebar"]', 1),
					await boxFromLocator(page, '[data-testid="messages-panel"]', 2),
					await boxFromLocator(page, '[data-testid="words-to-include"]', 3),
					await boxFromLocator(page, '[data-testid="feedback-panel"]', 4)
				]
			);
			await captureNamed(page, '820-conversation-sidepanel', regions);
		} else {
			const closeInPanel = page.getByTestId('feedback-panel').getByRole('button', { name: /^Close$/ });
			const regions = mergeRegions(
				[
					{ n: 1, label: 'Sidebar (icon rail at tablet width)' },
					{ n: 2, label: 'Full-width session summary (messages column hidden)' },
					{
						n: 3,
						label: 'Close summary (X on panel) — returns to chat; HUD toggle is off-screen with chat'
					}
				],
				[
					await boxFromLocator(page, '[data-testid="sidebar"]', 1),
					await boxFromLocator(page, '[data-testid="feedback-panel"]', 2),
					await boxFromElement(closeInPanel, 3)
				]
			);
			await captureNamed(page, '820-conversation-sidepanel', regions);
		}
	});

	if (TAG !== 'before') {
		await withPage(browser, { width: 680, height: 900 }, async (page) => {
			await gotoAuthed(page, `/conversations/${PRACTICE_CONVERSATION_ID}`);
			await page.getByTestId('conversation-session-page').waitFor({ timeout: 60_000 });
			await page.getByText('Hey!').first().waitFor({ timeout: 60_000 });
			const summaryToggle = page.getByTestId('session-summary-toggle');
			await summaryToggle.waitFor({ state: 'visible', timeout: 60_000 });
			await page.waitForFunction(
				() => {
					const el = document.querySelector<HTMLButtonElement>('[data-testid="session-summary-toggle"]');

					return el !== null && !el.disabled;
				},
				{ timeout: 60_000 }
			);
			await summaryToggle.click();
			await page.getByTestId('feedback-panel').waitFor({ timeout: 30_000 });

			const openRegions = mergeRegions(
				[
					{
						n: 1,
						label: 'Full-width session summary at ≤1023px (messages panel hidden, not squeezed)'
					},
					{
						n: 2,
						label: 'Close summary (X on panel header) — tap to show chat again'
					}
				],
				[
					await boxFromLocator(page, '[data-testid="feedback-panel"]', 1),
					await boxFromElement(
						page.getByTestId('feedback-panel').getByRole('button', { name: /^Close$/ }),
						2
					)
				]
			);
			await captureNamed(page, '680-after-summary-open', openRegions);

			await page
				.getByTestId('feedback-panel')
				.getByRole('button', { name: /^Close$/ })
				.click({ timeout: 60_000 });
			await page.getByTestId('messages-panel').waitFor({ timeout: 30_000 });
			await page.getByTestId('words-to-include').waitFor({ timeout: 30_000 });

			const chatRegions = mergeRegions(
				[
					{ n: 1, label: 'Chat + composer visible after closing summary' },
					{ n: 2, label: 'Words to include chips (wrapped inside container)' }
				],
				[
					await boxFromLocator(page, '[data-testid="messages-panel"]', 1),
					await boxFromLocator(page, '[data-testid="words-to-include"]', 2)
				]
			);
			await captureNamed(page, '680-after-chat-restored', chatRegions);
		});
	}

	await withPage(browser, { width: 1440, height: 900 }, async (page) => {
		await gotoAuthed(page, '/words');
		await page.getByTestId('words-inbox-page').waitFor({ timeout: 60_000 });
		await captureNamed(page, '1440-words-desktop-regression', { legend: [], boxes: [] });
	});

	await writeFile(
		path.join(OUT_DIR, 'meta.json'),
		JSON.stringify(
			{
				tag: TAG,
				baseUrl: BASE_URL,
				apiUrl: API_URL,
				data: 'mocked',
				viewports: ['390x844', '680x900', '820x900', '1440x900'],
				theme: 'light (default)',
				capturedAt: new Date().toISOString()
			},
			null,
			2
		)
	);

	await browser.close();
	console.log(`Wrote evidence to ${OUT_DIR}`);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
