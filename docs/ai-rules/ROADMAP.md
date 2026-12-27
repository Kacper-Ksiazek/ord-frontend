# AI Rules Roadmap

Living knowledge snapshot for `docs/ai-rules/`. Update this file when the repo's stack or
structure changes materially, and use the checkboxes to track rule coverage.

## Detected stack

- **Framework:** SvelteKit 3 + Svelte 5 (runes), Vite 8, adapter-vercel
- **Language:** TypeScript (strict, `typescript-eslint` strict config)
- **Styling:** Tailwind CSS 4, Quiet studio tokens (neutral greys + rose accent, raw scales in `$lib/styles/palette.css`) that swap under `.dark`, bits-ui (headless) + `$lib/utils/cn`, lucide-svelte icons
- **Data:** TanStack Svelte Query 6, axios-based `src/lib/api-client` (`http*` naming), rxjs (SSE)
- **API contract:** `@kacper-ksiazek/ord-api-types` package
- **i18n:** Paraglide JS 2 (pl/en/de), `messages/` + `scripts/aggregate-translations.ts`
- **Testing:** Vitest (unit, colocated `.test.ts`), Playwright (`e2e/journeys/`, page objects in `e2e/features/`, CI job `e2e` + pinned `ord-api` image), Storybook 10 (`.stories.svelte`, every story a light + dark smoke/a11y test, CI job `storybook`)
- **Tooling:** ESLint 9 flat config, Prettier, husky + lint-staged, bun
- **Architecture:** FDD — `src/lib/features/{auth,conversations,app-layouts,words,ai-explainer}` with public
  barrels, aliases `$auth`/`$conversations`/`$appLayouts`/`$words`/`$aiExplainer`, thin routes, shared design system
  in `$lib/components` + `$lib/utils`

> Note: the former `docs/API_STRUCTURE_GUIDELINES.md` and
> `docs/COMPONENT_CREATION_GUIDELINES.md` were migrated into the `api-design/`, `general/`,
> `svelte/`, and `design/` rule categories and deleted.
>
> All UI (tokens, layout, loading, feature screen notes) lives in **`docs/ai-rules/design/`**;
> see `concept/design-docs.md`. Legacy **`docs/specs/`** is only a README pointer.

## Categories

### concept/ — project intent & doc layers

- [x] Project brief (architecture vs iteration)
- [x] Design docs map (`concept/design-docs.md` — single `design/` folder)
- [x] Review context (`concept/review-context.md` — idea gate on; invariants for automated review)

### general/ — architecture & boundaries

Covers: `src/lib/features/*`, `kit.config.js` aliases, `src/routes`, `src/lib` shared code.

- [x] FDD feature boundaries (no shared → feature imports, cross-feature via barrels)
- [x] Path aliases usage (`$auth`, `$conversations`, `$appLayouts`, `$lib`)
- [x] Thin routes (routes are wrappers over feature page barrels)
- [x] Shared vs feature placement (single-consumer ≠ feature ownership)
- [x] Feature internal structure (pages/, shared/, root barrel)
- [x] Proportionality for a one-person project (avoid optional overhead)
- [x] No dev-only artifacts in shipped src (`no-dev-only-artifacts-in-src.md`)

### typescript/ — language conventions

Covers: `src/**/*.ts`, `tsconfig.json`, `eslint.config.js`.

- [x] File naming (kebab-case, `.svelte.ts` for runes modules)
- [x] Naming conventions (`use-*-mutation`, `http*`, AI acronym casing)
- [x] Type imports and API types (canonical rule in `api-design/`; typescript/ cross-link)
- [x] Enum/constants patterns (`enum-values.ts` style)
- [x] Util module public API layout (`*.ts` + `*.types.ts` pairs)
- [x] Type imports grouped above value imports (`separate-type-imports.md`)

### svelte/ — components

Covers: `src/lib/components`, `src/lib/features/**/components`.

- [x] Svelte 5 runes usage ($state, $derived, $props, $effect)
- [x] Prefer `$derived` over `$effect` for computed state
- [x] Accessibility basics (keyboard, labels, bits-ui composition)
- [x] Component folder layout (folder + index.ts barrel + stories)
- [x] Props typing and defaults (+ types files, sub-components, component stores)
- [x] Snippets, file naming, colocated stories
- [x] Local snippets for complex conditional/looped markup
- [x] No URLs assembled in components (assets, CDNs, API paths — `no-urls-assembled-in-components.md`)

### design/ — tokens, UI patterns, feature screen UX

Covers: `src/app.css`, `$lib/styles`, `$lib/components`, new screens, Storybook reference layouts.

- **`foundation/`** — visual language (landing v2 reference), `cn`, Tailwind 4, dark mode, motion, bits-ui, TanStack Charts
- **`patterns/`** — page shell + page header, panels + section headers, forms + action pills, lists; **`patterns/states/`** — skeletons, empty/error, toasts + AI progress
- **`features/`** — e.g. conversation coach session (thread vs summary panel)

- [x] Foundation rules (7 files under `design/foundation/`, incl. `visual-language.md`, `motion.md`)
- [x] Pattern rules (`design/patterns/` + `design/patterns/states/` incl. toasts)
- [x] Feature UX (`design/features/conversation-coach-surfaces.md`, `design/features/games.md`)
- [ ] UI consistency migration to the landing v2 language (`_audits/2026-12-19-ui-consistency-audit.md`)

### api-design/ — API client & data fetching

Covers: `src/lib/api-client`, feature `api-client/` + `services/` dirs.

- [x] `http*` function conventions (naming, axios usage, one file per endpoint)
- [x] TanStack Query usage (queries, `use-*-mutation` files, key factories)
- [x] Services layer (SSE/streaming logic out of components) + SSE stream callers
- [x] SSE utility structure (`createSSEStream` helpers + tests)
- [x] API types from generated schema + barrel export conventions
- [x] User-visible errors (pointer → `design/patterns/states/loading-empty-error-states.md`)

### state/ — stores & state

Covers: `src/lib/stores`, feature `stores/`, `state/`, `contexts/` dirs.

- [x] `.svelte.ts` store patterns (class-based runes stores)
- [x] stores/ vs state/ vs contexts/ naming conventions
- [x] localStorage integration (`local-storage.ts` keys)

### i18n/ — translations

Covers: `messages/`, `scripts/aggregate-translations.ts`, `src/lib/paraglide` (generated), `vite.config.ts`.

- [x] Paraglide message usage in components
- [x] Adding new messages (source structure, aggregation script, pl/en/de parity)
- [x] Generated code hygiene (`src/lib/paraglide` is output, never edited)

### testing/ — unit, e2e, stories

Covers: `src/**/*.test.ts`, `e2e/`, `src/**/*.stories.svelte`, `vite.config.ts`, `.claude/skills/test-utils`.

- [x] Vitest unit test conventions (colocated; utils describe structure optional elsewhere)
- [x] Playwright e2e structure (journeys + page objects; numbered `test.step` — see `e2e-journey-enumerated-steps.md`, `e2e-journey-for-new-user-flows.md`)
- [x] E2E failure triage (manual-first) + run artifact hygiene (`e2e-failure-triage-manual-first.md`, `e2e-run-artifacts-hygiene.md`; Cursor rule `e2e-journey-agent.mdc`)
- [x] Dedicated E2E triage agent (`.cursor/skills/e2e-triage/SKILL.md`, `e2e-triage-agent.md`; Task delegate on 1st/2nd fail)
- [x] E2E app bugs block tests (no workarounds in specs; notify developer)
- [x] E2E CI workflow (blocking `e2e` job, GHCR `ord-api:latest`)
- [x] Storybook stories conventions (`storybook-stories.md`: taxonomy, story shape, when required)
- [ ] Storybook rebuild: component stories (phases 2–4 — Components, Patterns, Features)
- [x] Page journey coverage posture (`page-journey-coverage-posture.md`, `page-journey-coverage.md`)

### git/ — workflow

Covers: git history, `.husky/`, `lint-staged` config, `docs/jira/`.

- [x] Commit message format (`type(ORDUI-N): summary`)
- [x] PR-per-subtask workflow, branch naming (`ordui-N-slug`)
- [x] Pre-commit hooks (husky: lint-staged — prettier + eslint incl. `ord/vitest-test-file-naming`; types in `make ci`)

### dev/ — Makefile & agent verification

Covers: root `Makefile`, `README.md` dev table, CI parity.

- [x] CI verification before finishing (`make ci`; E2E when ord-ops available)
- [x] Makefile and README sync
- [x] Env and secrets (`PUBLIC_*` only in client; no committed keys)

## Progress

- [x] Repo analysis
- [x] Concept brief (`concept/project-brief.md`)
- [x] Category rules (see checkboxes above)
- [x] Pointer files (`.cursor/rules/ai-rules.mdc`, `CLAUDE.md`)
