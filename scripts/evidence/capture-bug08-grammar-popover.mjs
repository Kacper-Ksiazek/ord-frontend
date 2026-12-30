/**
 * Local evidence capture for BUG-08 (mocked API — not production).
 * Usage:
 *   E2E_BASE_URL=http://localhost:5173 node scripts/evidence/capture-bug08-grammar-popover.mjs before|after
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT_DIR = resolve('/opt/cursor/artifacts');
const CONVERSATION_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const BASE_URL = process.env.E2E_BASE_URL ?? 'http://localhost:5173';
const API_URL = process.env.E2E_API_URL ?? process.env.PUBLIC_API_URL ?? 'http://localhost:8080';

const WRONG_NATIVE =
	'Czy zadzwoniłeś do znajomych lub miałeś okazję z nimi porozmawiać? / Czy wyszedłeś, czy zostałeś w domu?';

const conversation = {
	id: CONVERSATION_ID,
	topic: 'Weekend check-in (mocked BUG-08)',
	language: 'ENGLISH',
	proficiencyLevel: 'B2',
	type: 'SMALL_TALK',
	aiTone: 'FRIENDLY',
	aiInterlocutorName: 'Alex',
	aiInterlocutorAvatarId: 'AVATAR_DEFAULT',
	createdAt: '2026-12-30T12:00:00Z',
	updatedAt: '2026-12-30T12:00:00Z',
	messages: [
		{
			sender: 'AI',
			content:
				'Hey! How was your weekend? Did you do anything fun or have a chance to relax?',
			createdAt: '2026-12-30T12:00:00Z',
			learningTips: {
				grammarTips: [
					{
						phrase: 'Did you do anything fun or have a chance to relax?',
						grammarPoint: 'Shared auxiliary in coordinated questions',
						explanation:
							"The question coordinates two alternatives with 'or.' The auxiliary 'did' applies to both verb phrases, so it is not repeated before 'have.'",
						register: 'NEUTRAL',
						nativeLanguageEquivalent: WRONG_NATIVE,
						exampleSentences: [
							'Did you call your friends or **have a chance to** catch up with them?',
							'Did you go out or stay in for the evening?'
						]
					}
				],
				vocabularyTips: [],
				phraseTips: []
			}
		}
	]
};

function respond(path) {
	if (path === '/users/me') {
		return {
			id: '22222222-2222-4222-8222-222222222222',
			email: 'learner-mock@ord.test',
			name: 'Mock Learner',
			selectedLearningLanguage: 'ENGLISH',
			nativeLanguage: 'POLISH'
		};
	}
	if (path === `/conversations/${CONVERSATION_ID}`) {
		return conversation;
	}
	return { message: 'Unhandled mock path', path };
}

async function main() {
	const label = process.argv[2];
	if (label !== 'before' && label !== 'after') {
		console.error('Pass before or after');
		process.exit(1);
	}

	mkdirSync(OUT_DIR, { recursive: true });

	const browser = await chromium.launch();
	const page = await browser.newPage({
		viewport: { width: 1280, height: 900 },
		colorScheme: 'dark'
	});

	await page.route(`${API_URL}/api/v1/**`, async (route) => {
		const request = route.request();
		const path = new URL(request.url()).pathname.replace('/api/v1', '');
		const body = respond(path);
		const origin = new URL(page.url() || BASE_URL).origin;

		await route.fulfill({
			status: body && !body.message ? 200 : 404,
			headers: {
				'content-type': 'application/json',
				'access-control-allow-origin': origin,
				'access-control-allow-credentials': 'true'
			},
			body: JSON.stringify(body ?? { status: 404, message: 'mock miss' })
		});
	});

	await page.goto(`${BASE_URL}/conversations/${CONVERSATION_ID}`, {
		waitUntil: 'networkidle',
		timeout: 120_000
	});

	await page.getByTestId('conversation-session-page').waitFor({ state: 'visible', timeout: 60_000 });
	await page.getByRole('button', { name: /have a chance to/i }).click();
	const grammarTab = page.getByRole('button', { name: 'Grammar' });
	if (await grammarTab.count()) {
		await grammarTab.click();
	}
	await page.getByText('Shared auxiliary in coordinated questions').waitFor({ state: 'visible' });

	const shot = resolve(OUT_DIR, `bug08-grammar-translation-${label}.png`);
	await page.screenshot({ path: shot, fullPage: false });
	console.log(`Saved mocked ${label} screenshot:`, shot);

	await browser.close();
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});