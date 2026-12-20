import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { sentrySvelteKit } from '@sentry/sveltekit/vite';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, loadEnv } from 'vite';
import { kitConfig } from './kit.config.js';

const VISUAL = process.env.VISUAL === '1';

type ScreenshotPathParts = { root: string; arg: string; ext: string };

export default defineConfig(({ mode }) => {
	const sentryEnv = loadEnv(mode, process.cwd(), 'SENTRY_');
	const sentryAuthToken = sentryEnv.SENTRY_AUTH_TOKEN?.trim();

	return {
		plugins: [
			sentrySvelteKit({
				adapter: 'vercel',
				org: sentryEnv.SENTRY_ORG ?? 'kksiazek',
				project: sentryEnv.SENTRY_PROJECT ?? 'ord-ui',
				authToken: sentryAuthToken,
				autoUploadSourceMaps: Boolean(sentryAuthToken)
			}),
			tailwindcss(),
			sveltekit(kitConfig),
			paraglideVitePlugin({
				project: './project.inlang',
				outdir: './src/lib/paraglide'
			})
		],
		test: {
			expect: { requireAssertions: true },
			// Visual runs are screenshot-sensitive and memory hungry (many Chromium tabs, amd64
			// emulation in Docker on Apple silicon): cap parallelism so runs stay stable.
			...(VISUAL ? { maxWorkers: 2 } : {}),
			reporters: ['default', './scripts/reporters/vitest-summary-reporter.ts'],
			projects: [
				{
					extends: './vite.config.ts',
					test: {
						name: 'client',
						browser: {
							enabled: true,
							provider: playwright(),
							instances: [{ browser: 'chromium' }]
						},
						include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
						exclude: ['src/lib/server/**'],
						setupFiles: ['./vitest-setup-client.ts']
					}
				},
				// Every story renders as a smoke + a11y test, once per theme.
				...(['light', 'dark'] as const).map((theme) => ({
					extends: './vite.config.ts',
					plugins: [storybookTest({ initialGlobals: { theme } })],
					test: {
						name: `storybook-${theme}`,
						// Visual regression hook (opt-in): see .storybook/vitest.setup.ts.
						setupFiles: './.storybook/vitest.setup.ts',
						env: { VITE_VISUAL: VISUAL ? '1' : '0' },
						browser: {
							enabled: true,
							headless: true,
							// Reduced motion makes the app's own motion-reduce styles kick in, so
							// entrance animations render their final frame.
							provider: playwright({ contextOptions: { reducedMotion: 'reduce' } }),
							instances: [
								{
									browser: 'chromium' as const,
									viewport: { width: 1280, height: 800 }
								}
							],
							expect: {
								toMatchScreenshot: {
									// One central baseline dir: .storybook/__screenshots__/<theme>/<story-id>.png
									resolveScreenshotPath: ({ root, arg, ext }: ScreenshotPathParts) =>
										`${root}/.storybook/__screenshots__/${arg}${ext}`,
									resolveDiffPath: ({ root, arg, ext }: ScreenshotPathParts) =>
										`${root}/.storybook/__screenshots__-diff/${arg}${ext}`,
									// Anti-aliasing tolerance: per-pixel YIQ threshold 0.2 (default 0.1) and
									// up to 0.1% of pixels may differ. Real changes (a token, spacing,
									// copy) move far more than that.
									comparatorName: 'pixelmatch' as const,
									comparatorOptions: {
										threshold: 0.2,
										allowedMismatchedPixelRatio: 0.001
									}
								}
							}
						}
					}
				})),
				{
					extends: './vite.config.ts',
					test: {
						name: 'server',
						environment: 'node',
						include: ['src/**/*.{test,spec}.{js,ts}'],
						exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
					}
				}
			]
		}
	};
});
