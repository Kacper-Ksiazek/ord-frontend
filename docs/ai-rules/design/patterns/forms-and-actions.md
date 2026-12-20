# Forms and actions

Forms use shared **`Input`**, **`Button`**, and related wrappers from `$lib/components/forms` and
`$lib/components/buttons`. Style with Quiet studio tokens (`border-line`, `bg-surface`, `text-ink`) —
see [`tailwind-conventions.md`](../foundation/tailwind-conventions.md).

## Actions

Every action is a **pill** (`rounded-full`, `h-10`, `text-sm font-medium`, icon `size-4` before
the label), as on the home screen. The shape comes from the shared `Button` / `IconButton`. Never
hand-roll pill classes on `<a>` or `<button>`. When the component cannot do something yet, extend the component, not the screen. Links that look like actions use
`<Button href="/path">`, which renders an `<a>` with identical styling.

Hierarchy, at most one primary per view region:

| Role        | Look                                                                                                                        | `Button`                         |
| ----------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Primary     | solid `bg-ink text-canvas`                                                                                                  | `FILLED` + `PRIMARY`             |
| Secondary   | `border-line bg-surface text-ink`, hover `bg-accent-soft`                                                                   | `OUTLINED` + `TEXT`              |
| Destructive | `danger` outline; solid only inside a confirmation                                                                          | `OUTLINED` / `FILLED` + `DELETE` |
| Coming soon | dashed `border-line`, `text-ink-muted`, `Pill` reading "Coming soon"; non-interactive element (no role, no `aria-disabled`) | — (pattern, not a button)        |

- Group actions with `flex flex-wrap items-center gap-2`. On phones, put the primary action on its
  own full-width row.
- Never color a button with `accent`, and never add per-button `focus:ring-*`: focus is global.
- **Loading submit:** set `disabled` on the button; keep the label readable. Avoid **`Spinner`**
  inside buttons on new work — see [`loading-empty-error-states.md`](./states/loading-empty-error-states.md).
- **Destructive** flows: reuse existing patterns (danger tokens, confirmation dialogs via bits-ui
  wrappers if present).

## Forms

- Labels and validation messages through **Paraglide**.
- Multi-step flows (create conversation): one visible step at a time; summary step recaps choices —
  follow the create-conversation screen structure when adding similar wizards.
- Errors from API: map to field-level or form-level message; do not leave the user with a silent failure.

## Good

```svelte
<Button variant="PRIMARY" disabled={mutation.isPending} onClick={handleSubmit}>
	{m['features.conversation.create.form.submit']()}
</Button>
```

## Bad

```svelte
<button class="rounded bg-blue-600 px-4 py-2 text-white" onclick={handleSubmit}> Submit </button>
<!-- one-off colors, English label, no shared Button -->
```
