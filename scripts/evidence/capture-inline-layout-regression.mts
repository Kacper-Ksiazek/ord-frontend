/**
 * Layout regression evidence: inline highlights + words-to-include chips (mocked session).
 * Requires dev server on E2E_BASE_URL (default http://localhost:5173).
 *
 *   EVIDENCE_LABEL=before-main bun run scripts/evidence/capture-inline-layout-regression.mts
 *   EVIDENCE_LABEL=after-branch bun run scripts/evidence/capture-inline-layout-regression.mts
 */
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
	AUDIT_CONVERSATION_ID,
	MOCK_AUDIT_CONVERSATION,
	MOCK_EVIDENCE_USER
} from './mock-audit-conversation.ts';

const label = process.env.EVIDENCE_LABEL ?? 'capture';
const artifactsDir = path.join(
	process.env.EVIDENCE_DIR ?? '/opt/cursor/artifacts/inline-layout-regression',
	label
);
const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:5173';

const VIEWPORTS = [
	{ width: 1440, height: 900, tag: '1440x900' },
	{ width: 680, height: 900, tag: '680x900' },
	{ width: 390, height: 844, tag: '390x844' }
] as const;

type ShotManifest = {
	file: string;
	viewport: { width: number; height: number };
	clip: { x: number; y: number; width: number; height: number } | null;
	frames: Array<{ id: number; label: string; x: number; y: number; width: number; height: number }>;
	meta: Record<string, string>;
};

async function installApiMocks(page: import('playwright').Page) {
	await page.route('**/api/v1/**', async (route) => {
		const request = route.request();
		const apiPath = new URL(request.url()).pathname.replace(/.*\/api\/v1/, '');
		const origin = new URL(page.url()).origin;

		let status = 200;
		let body: unknown = {};

		switch (apiPath) {
			case '/auth/otp-request':
			case '/auth/otp-verify':
			case '/users/me':
				body = MOCK_EVIDENCE_USER;
				break;
			case `/conversations/${AUDIT_CONVERSATION_ID}`:
				body = MOCK_AUDIT_CONVERSATION;
				break;
			case '/conversations/ongoing/user/find-used-phrases':
				body = { usedPhrases: [] };
				break;
			default:
				status = 404;
				body = { message: `Unmocked ${apiPath}`, status: 404 };
		}

		await route.fulfill({
			status,
			headers: {
				'access-control-allow-origin': origin,
				'access-control-allow-credentials': 'true',
				'content-type': 'application/json'
			},
			body: JSON.stringify(body)
		});
	});
}

async function openSession(page: import('playwright').Page) {
	await page.goto(`${baseUrl}/conversations/${AUDIT_CONVERSATION_ID}`, {
		waitUntil: 'domcontentloaded'
	});
	await page.getByTestId('conversation-session-page').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('ai-message-0').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('user-message-1').waitFor({ state: 'visible', timeout: 90_000 });
	await page.getByTestId('words-to-include').waitFor({ state: 'visible', timeout: 90_000 });
}

async function collectFrame(
	page: import('playwright').Page,
	clip: ShotManifest['clip'],
	id: number,
	frameLabel: string,
	locator: import('playwright').Locator,
	pad = 8
) {
	const box = await locator.boundingBox();

	if (!box) {
		return null;
	}

	let x = box.x - pad;
	let y = box.y - pad;
	const width = box.width + pad * 2;
	const height = box.height + pad * 2;

	if (clip) {
		x -= clip.x;
		y -= clip.y;
	}

	return { id, label: frameLabel, x, y, width, height };
}

async function captureViewport(outDir: string, viewport: (typeof VIEWPORTS)[number]) {
	const browser = await chromium.launch();
	const context = await browser.newContext({
		viewport: { width: viewport.width, height: viewport.height },
		colorScheme: 'light',
		reducedMotion: 'reduce'
	});

	await context.addInitScript((user) => {
		localStorage.setItem('ord_app_user', JSON.stringify(user));
	}, MOCK_EVIDENCE_USER);

	const page = await context.newPage();
	await installApiMocks(page);
	await openSession(page);

	const aiBubble = page.getByTestId('ai-message-0');
	const userBubble = page.getByTestId('user-message-1');
	const unwindTrigger = page.getByRole('button', { name: /^unwind\b/i }).first();
	const wordsRow = page.getByTestId('words-to-include');
	const thirdChip = wordsRow.getByTestId('word-to-include').nth(2);

	const clipBox = await aiBubble.boundingBox();
	const composerBox = await page.getByTestId('session-message-composer').boundingBox();
	const clip =
		clipBox && composerBox
			? {
					x: Math.max(0, Math.min(clipBox.x, composerBox.x) - 16),
					y: Math.max(0, clipBox.y - 12),
					width: Math.min(
						viewport.width,
						Math.max(clipBox.x + clipBox.width, composerBox.x + composerBox.width) +
							16 -
							Math.max(0, Math.min(clipBox.x, composerBox.x) - 16)
					),
					height: Math.min(
						viewport.height,
						composerBox.y + composerBox.height + 16 - Math.max(0, clipBox.y - 12)
					)
				}
			: null;

	const shots: Array<{
		name: string;
		frames: Array<{ id: number; label: string; locator: import('playwright').Locator; pad?: number }>;
	}> = [
		{
			name: `message-inline-${viewport.tag}`,
			frames: [
				{ id: 1, label: 'AI message — highlight and punctuation on one flow', locator: aiBubble },
				{
					id: 2,
					label: '“unwind” highlight beside surrounding words',
					locator: unwindTrigger,
					pad: 12
				},
				{ id: 3, label: 'User message — multiple inline highlights', locator: userBubble }
			]
		},
		{
			name: `words-chips-${viewport.tag}`,
			frames: [
				{ id: 1, label: 'Words to include row', locator: wordsRow },
				{ id: 2, label: 'Third chip — full label visible', locator: thirdChip, pad: 10 }
			]
		}
	];

	for (const shot of shots) {
		const file = `${shot.name}.png`;
		const frames: ShotManifest['frames'] = [];

		for (const spec of shot.frames) {
			const frame = await collectFrame(page, clip, spec.id, spec.label, spec.locator, spec.pad ?? 8);
			if (frame) frames.push(frame);
		}

		await page.screenshot({
			path: path.join(outDir, file),
			clip: clip ?? undefined
		});

		const manifest: ShotManifest = {
			file,
			viewport: { width: viewport.width, height: viewport.height },
			clip,
			frames,
			meta: { label, viewport: viewport.tag, shot: shot.name }
		};

		await writeFile(
			path.join(outDir, `${shot.name}.manifest.json`),
			`${JSON.stringify(manifest, null, 2)}\n`
		);
		console.log(`saved ${path.join(outDir, file)}`);
	}

	await browser.close();
}

await mkdir(artifactsDir, { recursive: true });

for (const viewport of VIEWPORTS) {
	await captureViewport(artifactsDir, viewport);
}

console.log(`done → ${artifactsDir}`);
