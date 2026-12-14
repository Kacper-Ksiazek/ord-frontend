# Do not commit scratch artifacts (mockups, demos, screenshots, local tool config)

Files created only to show, compare or try something never belong in a commit or PR: HTML mockups and demo pages, screenshots and before/after images, comparison folders such as `mockups/` or `*-compare/`, scratch scripts and local tool config such as `.claude/launch.json`. Keep them outside the repository (a temp or scratchpad directory), attach images to the PR description or chat instead, and hide leftovers locally with `.git/info/exclude`. A PR diff contains only source, tests, messages, docs and config the app needs. When asked to "commit everything", leave these out and say so. Reviewers flag any added `.png`, `.jpg`, `.html` or tool-config file that is not an app asset, a test fixture or a documented dev tool.

## Good

```text
PR diff:
  src/lib/features/ai-explainer/pages/explain/explain.screen.svelte
  messages/source/en/features/ai-explainer/explain-popover.json
  docs/e2e-test-plan.md

Screenshots: attached to the PR description, not committed.
Local leftovers: echo "mockups/" >> .git/info/exclude
```

## Bad

```text
PR diff:
  mockups/dashboard-redesign/variant-a.html     # demo page made to show a layout
  typography-compare/before/01-home.png         # agent screenshot for a comparison
  .claude/launch.json                           # local preview config
```
