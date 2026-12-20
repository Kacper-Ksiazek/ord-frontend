# Plan: Storybook as the single design-system home

**Date:** 2026-12-19
**Companion:** [`2026-12-19-ui-consistency-audit.md`](./2026-12-19-ui-consistency-audit.md)
**Language:** [`design/foundation/visual-language.md`](../design/foundation/visual-language.md)

## Decisions (2026-12-19, chat)

| Topic             | Decision                                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Storybook infra   | Keep. It was rebuilt on 2026-11-26 (SB 10.6, Svelte CSF v5, addon-vitest in light + dark, axe as error, theme/locale toolbar, CI job). Rebuild the content, not the tooling. |
| Visual regression | Vitest 4 browser `toMatchScreenshot`, baselines in repo, run in CI on Linux only                                                                                             |
| Button shape      | Pills everywhere, changed once in the shared `Button` / `IconButton`                                                                                                         |
| Publishing        | Local only (`storybook dev`, `storybook:build` in CI as a check), not deployed                                                                                               |

## Sidebar structure

- **Start here** (MDX): what ORD's language is in five lines, how to run and test stories, and links
  to `docs/ai-rules/design/`. It links to the rules and does not copy them, so the rules stay the
  single source of truth.
- **Foundations/**: Colors, Typography, Shape & Elevation (updated to the new rules), Spacing &
  Rhythm (new), Motion (new).
- **Components/<Group>/<Name>**: Actions, Forms, Navigation, Layout, Data Display, Feedback.
- **Patterns/**: Page header, Panel with list, Metrics strip, Empty / Loading / Error, Action
  group, Contrast panel, Reference page (built only from shared primitives with fixtures).
- **Features/**: only under the existing bar in `testing/storybook-stories.md`.

## Test layers

1. Render smoke + axe, light and dark (exists).
2. `play` functions for interactive components.
3. Visual regression via `toMatchScreenshot` (CI on Linux only).
4. **Story coverage guard:** a server Vitest test that requires a colocated story for every
   component folder in `$lib/components`, with an allowlist of missing ones that may only shrink.
5. **Class ratchet guard:** a server Vitest test counting off-scale classes (`rounded-md|lg|xl|2xl`,
   `rounded-[…]`, `primary-<n>`, `shadow-sm|md`) in `src/**/*.svelte` against a committed baseline;
   counts may only go down.

## Phases (each one is an ORDUI subtask and its own PR)

| #   | Scope                                                                                                                                                                                                      |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0   | MDX "Start here"; Foundations updated to the new rules + Spacing & Rhythm + Motion; guards 4 and 5 with baselines                                                                                          |
| 1   | Primitives in the new language: pill `Button` / `IconButton` (+ `href`), `Panel`, `SectionHeader`, `Pill`, `ProgressBar`, `ContentCard` radius, each with stories. This changes the look of the whole app. |
| 2   | Backfill stories for the remaining `$lib/components`, group by group, fixing token drift along the way                                                                                                     |
| 3   | Patterns + Reference page                                                                                                                                                                                  |
| 4   | Visual regression baselines + CI                                                                                                                                                                           |
| 5   | Screen migration per the audit backlog                                                                                                                                                                     |

## Progress

- **Phase 0: done in the working tree (uncommitted).** `Start here` MDX, Foundations updated
  (Shape & Elevation, Colors) plus Spacing & Rhythm and Motion, `storySort`, story coverage guard
  (allowlist of 40) and class ratchet guard (baseline JSON) in `src/lib/design-guards/`.
- **Phase 1: done.** Pill `Button` / `IconButton` (+ `href` link rendering; `AiActionButton`
  aligned to the pill shape), new `Components/Layout` (`Panel`, `SectionHeader`) and
  `Components/Data Display` (`Pill`, `ProgressBar`) groups with stories, `ContentCard` on
  `rounded-card`, landing v2 adopts the primitives. Story allowlist 40 -> 38. Soft score tokens now re-scope in
  `.dark` (40% mix), so all Pill tones pass axe in both themes.
- **Phase 2a: done (inputs, navigation, layout utils).** Stories for `Input`, `AutoHeightTextarea`,
  `DropdownSelect`, `DropdownMultiSelect`, `Breadcrumb`, `Carousel`, `Tabs`, `AiActionButton`,
  `HotkeyKbd`, `ContentCard`, `SelectableCard`, `PageContentContainer`, `Divider`,
  `ScrollableWrapper`, `MultiStepForm` (layout utils under `Components/Layout`). `Tabs` is now a
  segmented pill control (`activeColor` deprecated and ignored); menus and kbd chips moved to
  `rounded-chip`; breadcrumb, textarea and multi-step form use semantic tokens. Story allowlist
  38 -> 23; ratchet: off-scale-radius 105 -> 100, legacy-brand-color 52 -> 38.
- **Phase 2b: done (feedback, data display, media, brand).** Stories for all 23 remaining
  components (`Components/Feedback`, `Data Display`, `Media`, `Brand`); story allowlist 23 -> 0
  (mechanism kept, array empty). Toast uses `shadow-overlay`, border only and monochrome AI icon;
  badges are pills; skeletons, loader, status panel tile on the radius scale; `primary-*` removed from
  playback bar, loader, toast; score diff indicator fixed (used undefined `text-success` /
  `text-error`); `ink-subtle` text replaced by `ink-muted` where it failed contrast; light
  `score-perfect` darkened to pass white-on-green. Line chart card no longer nests two `img` roles.
  Ratchet: off-scale-radius 100 -> 93, arbitrary-radius 13 -> 12, legacy-brand-color 38 -> 34,
  off-scale-shadow 8 -> 7. **Phase 2 is done.**
- **Phase 3: done (review fixes applied; `Panel` gained `padding="none"`).** `Patterns/*` stories in `src/lib/components/patterns/` (Page header, Panel
  with list, Metrics strip, States, Action group, Contrast panel, Reference page) built only from
  shared primitives; fixtures in `patterns.fixtures.ts`. No primitive changes were needed. Reference
  page note added to `page-and-section-layout.md`; Patterns section added to `storybook-stories.md`.
- **Phase 4: done.** Vitest browser `toMatchScreenshot` for every story in light and dark via one
  global `afterEach` in `.storybook/vitest.setup.ts` (opt-in `VISUAL=1`, stories tagged `!visual`
  skipped). 242 baselines in `.storybook/__screenshots__/<theme>/<story-id>.png`, generated in the
  pinned `mcr.microsoft.com/playwright:v1.62.1-noble` image (`linux/amd64`) through
  `make test-visual` / `make test-visual-update` (`scripts/visual-docker.sh`); CI job `visual` runs the
  same image and uploads diffs as an artifact on failure. Tolerance: pixelmatch threshold 0.2, 0.1%
  mismatched pixels. Opted out (`!visual`): Carousel Playground, Circular progress bar. Storybook is
  not deployed.

## Phase 5 - screens

- **5.0 Screen tour (done).** `e2e/tour/screen-tour.spec.ts` + `e2e/screen-tour.config.ts`, run in the
  CI `e2e` job after the regression suite, artifact `screen-tour` (14 days). Screens: home, words list,
  word detail, conversations list, create wizard (type, tone, topic, summary), session, session with
  summary panel, explain, explain result, explain history, login; light and dark, desktop and phone.
  Use it for before/after evidence in every PR below.
- **5a Token cleanup (done).** Class ratchet at zero for `off-scale-radius` (93 -> 0),
  `arbitrary-radius` (12 -> 0), `legacy-brand-color` (34 -> 0), `off-scale-shadow` (7 -> 0) across
  `src/lib/features/**`; new 5th pattern `dark-variant` (`dark:` in `.svelte`) seeded at 0. Legacy
  `--color-primary-*`, `--color-secondary-*` and `--studio-primary-*` removed from `src/app.css`
  (`--studio-chart-series` and the `.generation-*` / `.ai-composer-glow` CSS now use palette/semantic
  tokens). `IconCard` / `LineChartCard` use `rounded-card`; line chart accents resolve from `info`,
  `score-perfect`, `danger` (deprecated `purple` maps to the neutral series); `ink-subtle` fixed to
  4.5:1 on canvas, surface and accent-soft (light `#707070`, dark `#939393`); hotkey chip in
  `button-surface.ts` is `rounded-chip`. No `dark:` remains anywhere in `src` (the `dark-variant` ratchet now scans `.ts` too; the deprecated
  `purple` theme and word-type IDIOM render neutral); new `arbitrary-shadow` ratchet at 0; light
  `score-perfect` darkened to #2f7a43 (4.83:1 on accent-soft). Baselines: badge colors (light, dark), line chart card states (dark).
- **5b Session screen + summary panel (done).** HUD uses `Button` / `IconButton` pills and `Pill`
  chips; summary header is `SectionHeader` + close `Button`, tabs are the shared segmented `Tabs`;
  verdict tab is `Panel` + `SectionHeader` blocks (score strip with `ScoreBox`, trend, severity,
  dashed coming-soon panel). `IconCard` lost its ghost icon (small leading icon, `border-ink` when
  active); card category eyebrows are `Pill`. Fixed `HotkeyKbd` chip overflow (multi-character
  labels such as `Ctrl+K` overlapped the send button). Screen tour step 10 now opens the summary via
  `ConversationSessionPage.openSummary()` (panel is always mounted at 1px width). Baselines: icon
  card, line chart card states, hotkey kbd, input with hotkey.
- **5c Create conversation wizard (done).** `MultiStepForm` has a compact header, thin segmented
  progress and a divided action row (primary full-width above Previous on phones; the old
  `min-w-64` buttons overflowed 390px). `SelectableCard` is left-aligned with `border-ink` active and
  the Button focus ring (`locked` prop removed). Coming-soon conversation types are plain dashed
  blocks with a `Pill` (no role, no `aria-disabled`). Type/tone cards use a small icon instead of the
  centered illustration; summary/selection/generate/custom-topic blocks and the AI interlocutor are
  `Panel`s. Disabled `FILLED` + `PRIMARY` `Button`/`IconButton` is now a quiet flat pill (accent-soft
  fill, subtle label) instead of a dimmed solid ink block. Wizard error and page title copy moved to
  paraglide (en/pl/de). Baselines: button and icon button states, selectable card, multi step form.
- **5c-bis: #75 port (done).** Ideas from PR #75 re-expressed on the landing-v2 wizard: topic picker
  (stable order when bookmarking, dense rows with select / bookmark / remove as sibling controls,
  saved tab on the shared `Tabs`, suggested-empty state, "Your own topic" row, `Suggest` label, one
  scroll container), compact view switch and tinted unselected cards (`bg-accent-soft/50`) on the type
  and tone steps, summary type/tone edited through `DropdownSelect` instead of modals, final step owns
  Previous/Start (`MultiStepForm` `finalStepNavigationInFooter={false}`) in a two-column summary, Start
  disabled until the interlocutor exists, name skeleton while generating, `Skeleton` forwards aria.
  Only #75's own tabs component was dropped (shared `Tabs` covers it).
- **5d Words screens (done).** Compact header (`heading-3` h1, count-free subtitle; icon tile restored via `PageHeader`, see 5h) with the
  shared segmented `Tabs` (new optional `ariaLabel`; tabpanel linked via `idPrefix`) replacing the
  hand-rolled view toggle. Toolbar uses `Button` (new `pressed` prop = `aria-pressed`, selected look
  `border-ink bg-accent-soft`) for "bookmarked only", `IconButton` for clear, shared pill classes for the
  popover trigger; per-button focus rings removed. List is one `Panel` per time bucket with
  `divide-y` rows (selected row: `border-ink` bar + accent-soft), bank chips are `Pill`. Detail
  panel is a `Panel` with `SectionHeader` blocks, no nested boxes, `Pill` for synonyms/antonyms/bank/progress;
  analytics is one `Panel` with a divided metric strip; recommendations is a dashed coming-soon `Panel` +
  `Pill`. Below `lg` the open detail replaces the list (the 360px split overflowed 390px and made the
  tour step `word-detail` time out: the detail column collapsed to zero width). Baselines: button.
- **5e Conversations list (done).** Same header as words (`heading-3` h1; icon tile restored via `PageHeader`, see 5h) with the shared
  `Tabs` (`conversations-view-toggle-tab-{list,summary}`, linked tabpanel) replacing the hand-rolled
  toggle, pill `New conversation` button. Filters: search full width on phones, selects in
  `basis` wrappers, clear is an `IconButton` (reset icon, disabled without active filters) instead of a red
  trash. List is one `Panel` per recency bucket with `divide-y` flat rows (`ConversationSummaryRow`: round
  type icon, `Pill` chips, no per-row border or focus ring override), empty/no-matches/error `StatusPanel`s
  inside `Panel`. Row menu trigger is a round ghost button. Activity: heatmap and stats on the card radius,
  heatmap months scroll horizontally inside the card (no page overflow at 390px), `text-xs` labels, summary
  error is a `Panel`. No shared story changed, so no baseline update.
- **5f Explain pages (done).** History: `heading-3` h1 + subtitle (icon tile restored via `PageHeader`, see 5h), rows grouped by recency
  (`heading-5 text-ink-muted` h2 per bucket, new `history_buckets` messages) in one `Panel` with `divide-y` flat
  rows (round emoji tile, semibold phrase, muted time), skeleton and error/empty `StatusPanel` inside `Panel`,
  focus moves to the neighbouring row (or the list) after a removal. Explain: back is an `IconButton`, history
  link is a pill `Button` (`explain-page-history-link`), composer uses the session input look (`rounded-card`,
  `border-line` to `border-ink` on focus, no ring/blur). Answer: phrase is the page `h1` (was an `h3` with no
  h1), sections use `SectionHeader` (h2), follow-ups are `Button`s, similar/mistakes tiles are quiet
  `accent-soft` (no nested bordered boxes), result card on `rounded-card`. Streaming text lost `aria-live`
  (it re-announced every token); a single `role=status` line announces explaining / explanation ready. No
  shared story changed, so no baseline update.

- **5h Page header icon + login subtitle (done, PR review).** Owner preferred the old headers with an identifying
  icon. New shared `PageHeader` (`Components/Layout/Page Header`): `heading-3` title, muted subtitle, `actions`
  snippet, `size-12 rounded-control bg-accent-soft` icon tile shown from `sm` up and hidden on phones. Adopted on
  words inbox (BookOpen), conversations list (MessageSquare), explain history (History) and the create wizard
  (MultiStepForm `icon` prop, MessageSquare). Not applied: home hero, login, session HUD, explain answer (its h1 is
  the phrase, not a page title), error screen. Login subtitle lost `text-balance` (back to `leading-6`, wide lines).
- **5g Login, landing v2 debt, i18n leftovers (done).** Login: `heading-2` h1 (was arbitrary 32px), the
  error container has an id and is referenced by `aria-describedby` on the email input and the OTP group
  (`OtpInput` gained an optional `ariaDescribedBy`, `aria-invalid` on digits when in error), OTP group and
  digit labels are now paraglide (`auth.login.otp_group_label`, `otp_digit_label`; were hard-coded English),
  digit boxes shrink (`flex-1 max-w-12`) so six fit below 360px, focus uses the shared `outline-ink` /
  `outline-danger` instead of a ring. Disabled Continue / Verify uses the quiet primary from 5c. Behavior,
  copy, test ids and flow unchanged. Landing v2: the word card footer's hand-rolled link and buttons (no
  visible focus state) are `Button` / `IconButton` pills (compact `h-8`), `data-testid`s kept; the old
  `bg-black` / `text-[11px]` / `rounded-[5px]` debt had already been removed, so the visual-language "known
  debt" section now only notes the hero glow blobs. i18n: session message toolbar, analysis / tips badges,
  "thinking" and "preparing" labels, "show next N" and the message filter banner moved to
  `features.conversation.session.message_toolbar.*` (en / pl / de); the e2e AI-thinking check accepts all
  three locales. A fix pass then gave the AI thinking indicator its own `data-testid` (e2e waits on it instead of
  a locale word), a separate DOM id for the login error, and added the `Features/Auth/OTP input` story (states
  plus a play test for typing, backspace and paste) with new baselines.
- **Backlog order (from the UI audit):** 5.1 to 5.7 all done.

## Epic status (closed 2026-12-20)

**Done:** token foundation and ratchets (all 0), Quiet studio tokens, shared primitives with stories
(`Button` / `IconButton` pills, `Panel`, `SectionHeader`, `Pill`, `ProgressBar`, `StatusPanel`, tabs),
story coverage guard (allowlist empty), visual baselines in Docker, and every screen aligned with landing
v2: session and summary, create wizard, words, conversations list and activity, explain and history, login.
Landing v2 debt and the known hard-coded Polish strings are gone.

**Remains (follow-ups):**

- Three arbitrary `text-[Npx]` sizes (count chips in `capture-words-popover`, the compact explain composer
  and `tutor-comment-thread-reply`); not in the ratchet, add a `text-2xs` token or a `Pill` size.
- Add `text-[Npx]` and hard-coded-string (non-ASCII outside `paraglide`) patterns to the guards.
- Authenticated screens (session, words, explain) are not covered by screenshot baselines, only by tours;
  consider seeded Storybook page stories or Playwright visual tests.
- Login screen has no e2e a11y check; verify could announce its status with `aria-live`.
- `AmbientBackground` blobs are heavy on phones; evaluate `prefers-reduced-data` / static fallback.
- Remaining tour findings from earlier phases that were intentionally deferred (see each phase above).
