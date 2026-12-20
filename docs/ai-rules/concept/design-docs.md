# Design rules — one place for UI

All **visual and product UI** guidance for agents lives under **`docs/ai-rules/design/`**. Do not use legacy
`styling/`, `ui-ux/`, or new files under `docs/specs/` (see [`docs/specs/README.md`](../../specs/README.md)).

## Folder layout

```
design/
  foundation/        — visual language, tokens, Tailwind, theme, motion, bits-ui, charts
  patterns/          — page shell, panels + section headers, forms, lists
  patterns/states/   — loading, empty, error, toasts (skeleton-first; toast.aiProgress)
  features/          — screen UX tied to one product area
```

| Layer          | Path                      | Examples                                                                              |
| -------------- | ------------------------- | ------------------------------------------------------------------------------------- |
| **Foundation** | `design/foundation/`      | `visual-language.md` (start here), `tailwind-conventions.md`, `motion.md`             |
| **Patterns**   | `design/patterns/`        | `page-and-section-layout.md`, `panels-and-section-headers.md`, `forms-and-actions.md` |
| **States**     | `design/patterns/states/` | `loading-empty-error-states.md`, `toast-notifications-and-ai-progress.md`             |
| **Feature UX** | `design/features/`        | `conversation-coach-surfaces.md` — add `features/<feature>-….md` when needed          |

Start with **`foundation/visual-language.md`**: the home screen (landing v2) is the visual reference
for every screen. Read **foundation** for markup and tokens; **patterns** + **states** for new screens; **features** only for
one-off product behavior.

## Good

```
design/patterns/states/toast-notifications-and-ai-progress.md — toast.aiProgress for AI mutations
design/features/conversation-coach-surfaces.md — session thread vs summary panel
```

## Bad

```
design/patterns/conversation-werdykt-tab-essay.md — belongs in features/ or extend conversation-coach-surfaces.md
docs/specs/new-screen.md — use design/patterns, patterns/states, or design/features instead
```
