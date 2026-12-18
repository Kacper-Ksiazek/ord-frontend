<div align="center">

# Ord

### Learn a language by actually talking in it.

Ord pairs you with an AI conversation partner and tells you, message by message, what you got right, what to fix and what to say instead. No drills, no flashcard grind: just practice that feels like a real chat, with feedback that makes the next one better.

</div>

---

## What it does

- **Real conversations.** Pick a type, a tone and a topic (or let the AI suggest one) and start talking. Replies stream in as they are written and can be read aloud.
- **Feedback on every message.** Mistakes, strengths and better phrasings are highlighted inline, with grammar and vocabulary tips you can save for later.
- **A picture of your progress.** Each session ends with scores and trends, and your vocabulary, streaks and goals live on the home screen.
- **Built for flow.** Keyboard-first, light and dark themes, available in English, Polish and German.

---

## Under the hood

This repository is the web client. The backend API is a separate service.

- **SvelteKit 2 + Svelte 5** (runes) and **TypeScript**, styled with **Tailwind 4**.
- **TanStack Query** for server state; replies stream over **Server-Sent Events**.
- **Paraglide** for i18n.
- **Feature-sliced architecture**: each feature owns its UI, API calls, state and types, and routes stay thin.
- **Vitest** and **Storybook** for components, **Playwright** for end-to-end journeys against a real API.
- Deployed on **Vercel**.

Project conventions are written down as short rules with examples in [`docs/ai-rules/`](./docs/ai-rules/), starting with the [project brief](./docs/ai-rules/concept/project-brief.md).

## Running it locally

You need [Bun](https://bun.sh), a running Ord API (set `PUBLIC_API_URL`) and a GitHub token with `read:packages` for the private API-types package. See `.env.example`.

```bash
bun install
make run
```

Everything else (tests, Storybook, CI checks, E2E) is behind `make help`. E2E setup is described in [`docs/e2e-test-plan.md`](./docs/e2e-test-plan.md).

---

Built by [Kacper Książek](https://github.com/Kacper-Ksiazek) as a personal project exploring Svelte 5, AI-driven UX and a frontend architecture that scales.
