/**
 * Captures BUG-09 layout evidence screenshots against a local Vite dev server.
 * All API responses are mocked — label outputs as mocked in the PR.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';

const BASE_URL = process.env.EVIDENCE_BASE_URL ?? 'http://localhost:5173';
const API_URL = process.env.PUBLIC_API_URL ?? 'http://localhost:8080';
const TAG = process.env.EVIDENCE_TAG ?? 'after';
const OUT_DIR =
	process.env.EVIDENCE_OUT_DIR ??
	path.join(process.cwd(), 'evidence', 'bug09-layout', TAG);

const PRACTICE_CONVERSATION_ID = '11111111-1111-4111-8111-111111111111';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'learner@example.com',
	name: 'Alex',
	selectedLearningLanguage: 'ENGLISH'
};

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
			content: 'Hey! How was your weekend? Did you do anything fun?',
			createdAt: '2026-12-30T10:00:00Z',
			learningTips: {
				grammarTips: [{ rule: 'Past simple', explanation: 'Use past simple for finished events.' }],
				vocabularyTips: [{ word: 'weekend', definition: 'Saturday and Sunday' }],
				phraseTips: [{ phrase: 'anything fun', meaning: 'something enjoyable' }]
			}
		},
		{
			sender: 'USER',
			content: 'I went to the cinema and saw a great film.',
			createdAt: '2026-12-30T10:01:00Z',
			analysis: {
				grammar: 8,
				vocabulary: 7,
				naturalness: 7,
				tutorComment: 'Nice flow — watch article use with cinema.',
				mistakes: [],
				suggestions: [{ phrase: 'went to the movies', suggestion: 'went to the cinema' }],
				strengths: []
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
						translations: ['bystry', 'przenikliwy'],
						definition: 'Having a ready insight into and understanding of things.',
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
			await json({ gameId: 'mock-game', instruction: [] });

			return;
		}

		await json({ message: 'Unhandled mock path', path: apiPath }, 404);
	});
}

async function gotoAuthed(page: Page, targetPath: string) {
	await page.goto(new URL(targetPath, BASE_URL).href, { waitUntil: 'networkidle', timeout: 90_000 });
}

async function capture(page: Page, name: string) {
	const file = path.join(OUT_DIR, `${name}.png`);
	await page.screenshot({ path: file, fullPage: false });

	return file;
}

async function withPage(
	browser: Browser,
	viewport: { width: number; height: number },
	run: (page: Page) => Promise<void>
) {
	const context = await browser.newContext({
		viewport,
		deviceScaleFactor: viewport.width <= 400 ? 2 : 1,
		isMobile: viewport.width <= 767,
		hasTouch: viewport.width <= 767
	});
	const page = await context.newPage();
	await installApiMocks(page);
	await run(page);
	await context.close();
}

async function main() {
	await mkdir(OUT_DIR, { recursive: true });

	const browser = await chromium.launch();

	await withPage(browser, { width: 390, height: 844 }, async (page) => {
		await gotoAuthed(page, '/words');
		await page.getByTestId('words-inbox-view-toggle').waitFor({ timeout: 30_000 });
		await capture(page, '390-words-mobile');

		await gotoAuthed(page, '/explain');
		await page.getByPlaceholder(/word|phrase|Ask|słowo|Wort/i).waitFor({ timeout: 30_000 });
		await capture(page, '390-explain-mobile');

		await gotoAuthed(page, `/conversations/${PRACTICE_CONVERSATION_ID}`);
		await page.getByTestId('conversation-session-page').waitFor({ timeout: 30_000 });
		await page.getByText('Rating').first().waitFor({ timeout: 30_000 });
		await capture(page, '390-conversation-ratings-mobile');
	});

	await withPage(browser, { width: 680, height: 900 }, async (page) => {
		await gotoAuthed(page, `/conversations/${PRACTICE_CONVERSATION_ID}`);
		await page.getByTestId('conversation-session-page').waitFor({ timeout: 30_000 });
		await page.getByTestId('session-summary-toggle').click();
		await page.getByTestId('feedback-panel').waitFor({ timeout: 30_000 });
		await capture(page, '680-conversation-sidepanel');
	});

	await withPage(browser, { width: 1440, height: 900 }, async (page) => {
		await gotoAuthed(page, '/words');
		await page.getByTestId('words-inbox-page').waitFor({ timeout: 30_000 });
		await capture(page, '1440-words-desktop-regression');
	});

	await writeFile(
		path.join(OUT_DIR, 'meta.json'),
		JSON.stringify(
			{
				tag: TAG,
				baseUrl: BASE_URL,
				apiUrl: API_URL,
				data: 'mocked',
				viewports: ['390x844', '680x900', '1440x900'],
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