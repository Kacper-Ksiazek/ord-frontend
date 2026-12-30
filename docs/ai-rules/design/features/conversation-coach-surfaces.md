# Conversation coach surfaces (session screen)

The conversation **session** has two UX surfaces that must not duplicate the same detail at the same
level:

| Surface                          | Role                                                                                                  |
| -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Message thread** (main column) | Live per-message detail: bubbles, tutor thread, inline analysis/tips, streaming, audio tied to index. |
| **Summary panel** (side)         | Session-level coach view — not live telemetry.                                                        |

## Thread → panel

Analysis/tips affordances on a message open the panel on the matching browse tab with
`filterMessageOrder` set to the **global** message index in `messagesContext.messages`.

## Above the message field

- Up to three chips with phrases from the AI's messages, visible whether the panel is open or not. The
  chip shows only the phrase; hover, focus or tap opens the same tip card as a highlight in the thread.
- A chip is ticked while the phrase is in the draft and leaves the row once it has been sent.
- "Ways to continue" opens here from the button next to Send.

## Summary panel tabs

- **Ćwicz:** the learner fixes their own mistakes one at a time and gets phrases to use in the next
  message. An AI review accepts any correct version and recognises phrases in other forms; progress is
  kept in IndexedDB. Built live from the session's analysis and tips. No averages, charts or mistake counts by
  severity: scores stay next to each message.
- **Przegląd** / **Wskazówki:** cross-message browse lists with filters; optional
  `filterMessageOrder` when drilled from the thread.
- **Jump to message:** `requestScrollToMessage` / `scrollToMessageIndex` → thread scrolls via
  `data-testid`.

## State (`sidepanel-context.svelte.ts`)

- `summaryTab`: `'practice' | 'analysis' | 'learning-tips'`
- `filterMessageOrder`: number | undefined
- `scrollToMessageIndex`: one-shot scroll target

Do not reintroduce separate single-message “details” panels; use unified tabs + filter.

## Good

```
User taps tips on message 3 → panel opens on Wskazówki, filterMessageOrder = 3.
Panel shows filtered tips across session; thread still owns live bubble content.
```

## Bad

```
Duplicate full message analysis HTML in both thread and panel at the same time.
Third “message details” drawer alongside panel and thread.
```
