import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config';

const e2eDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * Screen tour: full-page screenshots of every app screen (light/dark x desktop/phone).
 * Separate from the regression config so `bun run test:e2e` never runs it.
 * Run: `SCREEN_TOUR=1 bun run test:e2e:tour` (needs the e2e backend, see testing/e2e-tests-playwright.md).
 */
export default defineConfig({
	...baseConfig,
	testDir: './tour',
	forbidOnly: false,
	retries: 0,
	workers: 1,
	reporter: [['list']],
	outputDir: path.join(e2eDir, 'test-results-tour'),
	timeout: 15 * 60_000
});
