/**
 * Local evidence capture for highlight popovers (mocked API — not production data).
 * Usage:
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-highlight-tooltips.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-highlight-tooltips.mts
 */
import { chromium, type BrowserContext, type Page } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const artifactsDir =
	process.env.EVIDENCE_DIR ?? path.join(repoRoot, 'evidence', 'highlight-tooltips');
const label = process.env.EVIDENCE_LABEL ?? 'capture';
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';
const apiUrl = process.env.E2E_API_URL ?? process.env.PUBLIC_API_URL ?? 'http://localhost:8080';

const CONVERSATION_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

const MOCK_USER = {
	id: '22222222-2222-4222-8222-222222222222',
	email: 'evidence-mock@ord.test',
	name: 'Evidence Mock',
	selectedLearningLanguage: 'ENGLISH'
};

/** Mocked conversation shaped like the 2026-12-30 audit (labels: mocked). */
const MOCK_CONVERSATION = {
	id: CONVERSATION_ID,
	topic: 'Test UX 30.12: What did you do last weekend?',
	language: 'ENGLISH',
	proficiencyLevel: 'C1',
	type: 'SMALL_TALK',
	aiTone: 'FRIENDLY',
	aiInterlocutorName: 'Tutor',
	aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
	createdAt: '2026-12-30T10:00:00Z',
	updatedAt: '2026-12-30T10:05:00Z',
	messages: [
		{
			sender: 'AI',
			content:
				'You might have a chance to relax ? I love to unwind ! What did you think of the entire weekend getaway?',
			createdAt: '2026-12-30T10:00:00Z',
			learningTips: {
				grammarTips: [],
				vocabularyTips: [
					{
						word: 'relax',
						definition: 'to rest and stop worrying',
						wordType: 'VERB',
						exampleSentences: ['I need to **relax** tonight.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'zrelaksować się'
					},
					{
						word: 'have a chance to',
						definition: 'to be able to do something',
						wordType: 'PHRASE',
						exampleSentences: ['We **have a chance to** win.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'mieć okazję'
					}
				],
				phraseTips: [
					{
						phrase: 'have a chance to',
						phraseType: 'LITERAL',
						meaning: 'an opportunity to do something',
						exampleSentences: ['You **have a chance to** unwind.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'mieć okazję'
					},
					{
						phrase: 'unwind',
						phraseType: 'LITERAL',
						meaning: 'to relax after stress',
						exampleSentences: ['It helps me **unwind**.'],
						register: 'COLLOQUIAL',
						nativeLanguageEquivalent: 'odprężyć się'
					},
					{
						phrase: 'What did you think of the entire weekend getaway',
						phraseType: 'LITERAL',
						meaning: 'ask for an opinion about the trip',
						exampleSentences: ['**What did you think of the entire weekend getaway** we planned?'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'Co sądzisz o całym weekendowym wyjeździe'
					}
				]
			}
		}
	]
};

async function installApiMocks(page: Page) {
	await page.route('**/api/v1/**', async (route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;
		const headers = {
			'access-control-allow-origin': origin,
			'access-control-allow-credentials': 'true'
		};

		let status = 200;
		let body: unknown;

		switch (apiPath) {
			case '/auth/otp-request':
				body = {};
				break;
			case '/auth/otp-verify':
				body = MOCK_USER;
				break;
			case '/users/me':
				body = MOCK_USER;
				break;
			case `/conversations/${CONVERSATION_ID}`:
				body = MOCK_CONVERSATION;
				break;
			default:
				status = 404;
				body = { message: `Unmocked path ${apiPath}`, status: 404 };
		}

		await route.fulfill({
			status,
			headers,
			contentType: 'application/json',
			body: JSON.stringify(body)
		});
	});
}

async function seedMockAuth(context: BrowserContext) {
	await context.addInitScript((user) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	}, MOCK_USER);
}

async function screenshot(page: Page, name: string) {
	const file = path.join(artifactsDir, label, `${name}.png`);
	await page.screenshot({ path: file, fullPage: false });
	console.log(`saved ${file}`);
}

async function main() {
	await mkdir(path.join(artifactsDir, label), { recursive: true });

	const browser = await chromium.launch();
	const context = await browser.newContext({
		viewport: { width: 1440, height: 900 },
		colorScheme: 'light',
		reducedMotion: 'reduce'
	});
	await seedMockAuth(context);
	const page = await context.newPage();

	await installApiMocks(page);
	await page.goto(`${baseUrl}/conversations/${CONVERSATION_ID}`, { waitUntil: 'domcontentloaded' });
	await page.getByTestId('conversation-session-page').waitFor({ state: 'visible', timeout: 60_000 });

	const haveChance = page.getByRole('button', { name: /have a chance to/i });
	const relax = page.getByRole('button', { name: /^relax/i });

	await screenshot(page, '01-session-loaded');

	await haveChance.hover();
	await page.waitForTimeout(250);
	await screenshot(page, '02-hover-have-chance-popover');

	await page.mouse.click(1350, 450);
	await page.waitForTimeout(150);
	await screenshot(page, '03-after-margin-click');

	await relax.click();
	await page.waitForTimeout(150);
	await screenshot(page, '04-click-relax-popover');

	const meta = {
		label,
		viewport: '1440x900',
		theme: 'light',
		data: 'mocked API (scripts/evidence/capture-highlight-tooltips.mts)',
		baseUrl,
		url: `${baseUrl}/conversations/${CONVERSATION_ID}`,
		note: 'Not production — route mocks only'
	};
	await writeFile(path.join(artifactsDir, label, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);

	await browser.close();
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
