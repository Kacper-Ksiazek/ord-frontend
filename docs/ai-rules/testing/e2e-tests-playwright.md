# E2E tests: Playwright journeys + page objects

E2E tests live in `e2e/` with their own config (`e2e/playwright.config.ts`):

- **Specs:** `e2e/journeys/*.spec.ts` — one critical user journey per file (auth, conversations, words, …); each flow uses **enumerated `test.step`** labels — see [`e2e-journey-enumerated-steps.md`](e2e-journey-enumerated-steps.md)
- **Page objects:** `e2e/features/<feature>/pages/` and `components/` (mirrors `src/lib/features/`)
- **Shared:** `e2e/shared/` — fixtures, env, helpers
- **Types:** `e2e/tsconfig.json` — `@e2e/*` and `$lib/*` path aliases; run `bun run check:e2e`

Specs import `test`/`expect` from `@e2e/shared/fixtures/*` (not directly from `@playwright/test`). Page objects use `getByTestId` with ids from `@e2e/<feature>/test-ids`. Run with `make test-e2e`.

**Parallel workers:** `workers: 3` — each worker maps to `e2e-ci-w{n}@ord.test` via `emailForWorker(testInfo.workerIndex)` or the `authenticatedPage` fixture.

**App bugs:** if a journey fails unless you work around product behavior, stop and notify the developer — see `testing/e2e-app-bugs-block-tests.md`. Do not ship specs that pass only via reload, cache bust, or API-only shortcuts.

**Failed run triage:** on the 1st and 2nd failure, spawn the **E2E triage agent** (Task + `.cursor/skills/e2e-triage/SKILL.md`) before changing the spec — `testing/e2e-triage-agent.md`, `testing/e2e-failure-triage-manual-first.md`.

**Artifacts:** never commit `test-results/` or IDE `error-context.md`; run `make test-e2e-clean` when done — `testing/e2e-run-artifacts-hygiene.md`.

**New user paths:** each shipped flow needs an `e2e/journeys/` spec — see [`e2e-journey-for-new-user-flows.md`](e2e-journey-for-new-user-flows.md).

## Directory layout

```
e2e/
├── playwright.config.ts
├── journeys/              # regression specs only
├── tour/                  # screen tour (env-gated, not a regression spec)
├── screen-tour.config.ts
├── shared/
│   ├── fixtures/
│   └── helpers/
└── features/
    ├── auth/pages/
    ├── app-layouts/components/
    ├── conversations/{list,create,session}/pages/
    └── words/{pages,components}/
```

## Local setup

- Copy `.env.e2e.example` → `.env.e2e` at the **repo root**.
- Backend: `ord-ops make e2e-up` (e2e stack, OTP `123456`). Dev stack: `ord-ops make dev-up` + `make test-dev`.
- Journeys skip when `E2E_OTP_CODE` / `E2E_OTP_FETCH_URL` is missing.
- Demo videos: `make test-e2e-record-report` (record + open report). Helpers: `test-e2e-record`, `test-e2e-report`, `test-e2e-clean`, `test-dev-record`.

## CI

- Workflow: `.github/workflows/e2e.yml` — job **`e2e`**, blocking on PRs.
- Backend image: `ghcr.io/kacper-ksiazek/ord-api:latest` from GHCR (see `ord-api/docker-compose.e2e.yml`).

## Screen tour (evidence, not a gate)

`e2e/tour/screen-tour.spec.ts` (own config `e2e/screen-tour.config.ts`, `bun run test:e2e:tour`) logs in, seeds one word, one conversation with analysis and one explanation through the UI, then captures a full-page PNG of every screen in light and dark at desktop 1440x900 and phone 390x844. It exists so screen-migration PRs can show real before/after images. It is skipped unless `SCREEN_TOUR=1`, is not part of `bun run test:e2e`, and a screen it cannot reach is skipped and listed in `SKIPPED.txt` instead of failing.

In CI (job `e2e`) it runs after the regression suite with `continue-on-error` and uploads `e2e/screen-tour/` as artifact `screen-tour` (14 days). Download it from the run summary; files are named `<nn>-<screen>--<theme>--<viewport>.png`. For a before/after, take the artifact from the base branch run and from the PR run and compare the same file names. Output folders are gitignored; never commit the PNGs.

## Good

```ts
// e2e/journeys/00-auth-journey.spec.ts
import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { emailForWorker, isE2eAuthConfigured } from '@e2e/shared/fixtures/test-env';
import { createConversationsListPage } from '@e2e/conversations/list';

test.describe('Auth journey', () => {
	test.beforeEach(() => {
		test.skip(!isE2eAuthConfigured(), 'E2E_OTP_CODE or E2E_OTP_FETCH_URL required');
	});

	test('login, access app, logout', async ({ page, loginPage }, testInfo) => {
		const email = emailForWorker(testInfo.workerIndex);
		const conversationsListPage = createConversationsListPage(page);

		await test.step('01. Redirect to login from a private route', async () => {
			await conversationsListPage.goto();
			await expect(page).toHaveURL(/\/login/);
		});

		await test.step('02. Log in with OTP', async () => {
			await loginPage.loginWithOtp(email);
			await conversationsListPage.expectLoaded();
		});
	});
});
```

## Bad

```ts
// Multiple micro-tests for UI validation — use Vitest instead
test('submit button is disabled when email has no @ symbol', async ({ loginPage }) => { ... });

// API seed instead of user journey
const { id } = await seedConversationViaApi(page);
await conversationSessionPage.goto(id);

// Hardcoded email — breaks parallel workers
await loginPage.loginWithOtp(testEnv.testEmail);
```
