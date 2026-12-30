import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE_URL = process.env.EVIDENCE_BASE_URL ?? 'http://localhost:5173';
const API_URL = process.env.PUBLIC_API_URL ?? 'http://localhost:8080';
const OUT = process.env.EVIDENCE_OUT_DIR ?? 'evidence/bug09-layout/before';
const ID = '11111111-1111-4111-8111-111111111111';

async function main() {
	await mkdir(OUT, { recursive: true });
	const browser = await chromium.launch();
	const page = await browser.newPage({ viewport: { width: 820, height: 900 } });
	await page.route(`${API_URL}/api/v1/**`, async (route) => {
		const p = new URL(route.request().url()).pathname.replace('/api/v1', '');
		const headers = {
			'access-control-allow-origin': BASE_URL,
			'access-control-allow-credentials': 'true'
		};
		const json = (body: unknown) =>
			route.fulfill({
				status: 200,
				headers,
				contentType: 'application/json',
				body: JSON.stringify(body)
			});
		if (p === '/users/me') {
			await json({
				id: '1',
				email: 'a@b.com',
				name: 'Alex',
				selectedLearningLanguage: 'ENGLISH'
			});

			return;
		}

		if (p === `/conversations/${ID}`) {
			await json({
				id: ID,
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
						content: 'Hey! How was your weekend?',
						learningTips: {
							grammarTips: [{}],
							vocabularyTips: [{}],
							phraseTips: [{ phrase: 'anything fun' }]
						},
						createdAt: '2026-12-30T10:00:00Z'
					},
					{
						sender: 'USER',
						content: 'I went to the cinema.',
						analysis: {
							grammar: 8,
							vocabulary: 7,
							naturalness: 7,
							tutorComment: 'Nice',
							mistakes: [],
							suggestions: [],
							strengths: []
						},
						createdAt: '2026-12-30T10:01:00Z'
					}
				]
			});

			return;
		}

		if (p === '/games/conversation-round/start') {
			await json({ gameId: 'g', instruction: [] });

			return;
		}

		await json({});
	});
	await page.goto(`${BASE_URL}/conversations/${ID}`, {
		waitUntil: 'domcontentloaded',
		timeout: 90_000
	});
	await page.getByTestId('conversation-session-page').waitFor({ timeout: 60_000 });
	await page.getByTestId('session-summary-toggle').click();
	await page.getByTestId('feedback-panel').waitFor();
	await page.screenshot({ path: path.join(OUT, '820-conversation-sidepanel.png') });
	await browser.close();
}

main();
