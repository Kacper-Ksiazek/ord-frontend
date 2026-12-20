# UI consistency audit: landing v2 as the reference

**Date:** 2026-12-19
**Reference:** PR #91 (`feat/progress-demo`), `src/lib/features/home/pages/landing-v2/`
**Rules written:** `design/foundation/visual-language.md`, `design/foundation/motion.md`,
`design/patterns/panels-and-section-headers.md`. Amended: `tailwind-conventions.md`,
`forms-and-actions.md`, `page-and-section-layout.md`.

## Drift measured in `src/lib` (`*.svelte`, at `2de33a43`)

| Signal                                      |                                                          Count | Target                                             |
| ------------------------------------------- | -------------------------------------------------------------: | -------------------------------------------------- |
| `rounded-md`                                |                                                             88 | 0, mapped to `rounded-full` / `-control` / `-card` |
| `rounded-xl` / `rounded-lg` / `rounded-2xl` |                                                    20 / 18 / 3 | 0                                                  |
| `primary-[0-9]` (legacy neutral aliases)    | 73 (components 37, conversations 16, words 15, ai-explainer 5) | 0, then drop the aliases                           |
| `dark:` overrides                           |                                                             76 | only for untokenized colors                        |
| distinct `h1`/`h2` class strings            |                                                            ~10 | `heading-*` classes only                           |
| `ContentCard` radius                        |                                                  `rounded-2xl` | `rounded-card` (or none, it has no chrome)         |

### After phase 5a

| Signal                                          | Now                                               |
| ----------------------------------------------- | ------------------------------------------------- |
| `rounded-md` / `-lg` / `-xl` / `-2xl` / `-3xl`  | 0 (ratchet `off-scale-radius` empty)              |
| `rounded-[…]`                                   | 0                                                 |
| `primary-*` / `secondary-*` classes and aliases | 0, aliases removed from `src/app.css`             |
| `shadow-sm` / `-md` / `-lg` / `-xl`             | 0                                                 |
| `dark:` in `.svelte`                            | 0 in `.svelte` and `.ts` (ratchet `dark-variant`) |

### Final (after phase 5g, epic closed)

| Signal                                          | Now                                                                                |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| `rounded-md` / `-lg` / `-xl` / `-2xl` / `-3xl`  | 0                                                                                  |
| `rounded-[…]`, `bg-black`                       | 0                                                                                  |
| `primary-*` / `secondary-*` classes and aliases | 0                                                                                  |
| `shadow-sm` / `-md` / `-lg` / `-xl`             | 0                                                                                  |
| `dark:` in `.svelte` / `.ts`                    | 0                                                                                  |
| `text-[Npx]` arbitrary sizes                    | 3 (two tiny count chips and the compact composer chip; not covered by the ratchet) |
| Landing v2 hand-rolled `<a>` / `<button>` pills | 0 (word card footer uses `Button` / `IconButton`)                                  |
| Components without a story                      | 0 (`MISSING_STORY_ALLOWLIST` empty)                                                |
| Hard-coded Polish UI strings (session panel)    | 0 (moved to `message_toolbar` messages in en / pl / de)                            |

## Screen gaps (from PR #91 screenshots)

| Screen                       | Gap vs. reference                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Conversations list           | done in phase 5e (see storybook-design-system-plan). Was: boxed icon tile and `font-bold` h1, hand-rolled `role=tab` toggle, one bordered card per row, `Badge` chips, red outlined trash as clear-filters, bordered error box and `rounded-control` stats/heatmap cards, `text-[10px]` heatmap labels, heatmap overflowing 390px                                                                 |
| Create conversation (wizard) | done in phase 5c (see storybook-design-system-plan): dashed non-interactive coming-soon cards with `Pill`, quiet disabled primary, left-aligned `SelectableCard`s                                                                                                                                                                                                                                 |
| Session + summary panel      | done in phase 5b (see storybook-design-system-plan): segmented `Tabs`, `IconCard` without ghost icon, `Pill` category labels                                                                                                                                                                                                                                                                      |
| Words                        | done in phase 5d (see storybook-design-system-plan). Was: boxed icon tile and `font-bold` h1, hand-rolled `rounded-control` toggle/clear/filter buttons with per-button focus rings, one bordered card per row, nested `bg-canvas` boxes and `Badge` colors in the detail panel, `IconCard` metrics, dashed `StatusPanel` as coming-soon, split view unusable at 390px                            |
| Explain, explain history     | done in phase 5f (see storybook-design-system-plan). Was: boxed icon tile and `font-bold` h1 on history, one bordered card per row, no recency grouping, hand-rolled back/history/follow-up buttons with per-button focus rings, answer title an `h3` with no page h1, uppercase `<p>` section labels, nested bordered tiles, `aria-live` on streaming text, composer with ring and backdrop blur |
| Login                        | done in phase 5g (see storybook-design-system-plan). Was: arbitrary `text-[32px] font-medium leading-10` h1 instead of `heading-2`, error `Alert` not linked to the email field or OTP group (no `aria-describedby`), hard-coded English OTP group and digit labels, OTP boxes fixed at `w-12` (overflow below 360px), `ring-2` focus glow instead of the shared outline                          |

## Migration backlog (order matters: primitives first, screens second)

1. **Primitives:** pill shape in `Button` / `IconButton` (+ link rendering via `href`); `Panel` and
   `SectionHeader` in `$lib/components/layout`; `ContentCard` radius; `Pill` / status chip;
   `ProgressBar`. Each one ships with Storybook stories.
2. **Token cleanup (done in 5a):** replace `primary-*`, then remove the aliases from `src/app.css`; remove
   `dark:` pairs that duplicate tokens; replace off-scale radii.
3. **Screens (done in 5b–5g):** session summary → create wizard → words → conversations list →
   explain pages → login.
4. **Landing v2 debt (done in 5g):** hand-rolled pills replaced with `Button` / `IconButton`;
   `bg-black`, `text-[11px]`, `rounded-[5px]` were already gone.
