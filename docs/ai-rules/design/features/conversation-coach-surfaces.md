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
- The whole row is hidden while an unanswered `FILL_GAP` card is on screen, because it would show the
  answer. It keeps its height, so the chat does not move, and it is back after the answer, on another
  tab or when the panel is closed.
- A chip is ticked while the phrase is in the draft and leaves the row once it has been sent.
- A phrase answered correctly in a practice round comes first in the row until it is used in a message.
- "Ways to continue" opens here from the button next to Send. Picking an idea adds it to the learner's
  own text. Closing with X returns focus to that button.
- Returning to the browser tab must not reload the open session: that would lose the draft and requests
  in progress. Fresh data is loaded when the session is opened.

## Summary panel tabs

- **Ćwicz:** a short round of 3 to 5 cards from this conversation, one at a time beside the chat (see
  "Practice round"). No averages, charts or mistake counts by severity: scores stay next to each message.
- **Przegląd** / **Wskazówki:** cross-message browse lists with filters; optional
  `filterMessageOrder` when drilled from the thread.
- **Jump to message:** `requestScrollToMessage` / `scrollToMessageIndex` → thread scrolls via
  `data-testid`.

## Review and Tips lists

- **Look:** no cards, tiles, icons or pills. Rows sit straight on the panel with a thin line between them
  (`BrowseItem`). Do not reuse the popover cards (`MistakeCard`, `PhraseTipCard`…) here.
- **Row:** the phrase first, then one quiet line of facts ("Mistake · Grammar · Moderate"). A mistake is
  one line: wrong words struck through, right words underlined in green, as in the practice round. A tip
  has its translation under the phrase. The row is a button that opens the explanation and examples.
- **Filters:** plain words with counts, the chosen one darker and bolder. They wrap on a phone and are never cut. Severity,
  phrase type and similar appear under the chosen category; clicking one again removes it.
- **Search row:** search, then text buttons. "Clear" is there only when something is filtered and does not
  touch "Expand all".

## Practice round

- **Look:** no cards, icons or boxes: text and one button straight on the panel. The panel has one row
  with plain text tabs and a close button.
- **Before:** "N short exercises ready" and one Start button, only from 3 cards; otherwise a friendly empty state.
  N is an estimate from the loaded mistakes and phrases; when the API finds too few cards (400), the
  empty state replaces it until new messages, analysis or tips arrive. A round never starts by itself and nothing
  pops up over the chat.
- **Exercise:** one try. A fix or a missing phrase is typed inside the sentence itself; a whole new
  sentence goes on a line below. Check, or Show answer (sends a blank answer), then the same sentence
  with the wrong words struck through next to the right ones, short feedback and Next. Typed text survives an API error.
- **End:** "4 of 5" and the missed sentences, already correct. No grade and no chart. A missed phrase has a Save button that
  adds it to the vocabulary; it is never saved automatically.
- **Next round:** missed cards come first (`missedCardKeys`), correct ones are not repeated
  (`completedCardKeys`). `HALF_CORRECT` counts as missed.
- **Focus** moves to the next field or button after each step (to the heading on the end screen and the
  empty state, so the result is read out), but never out of the chat when the
  learner has gone back to writing there.
- **Resume:** the round, the results, the typed text and the summary panel open/tab/filter state are kept
  in IndexedDB per conversation. When the API no longer knows the game (404), the tab offers a new round.
- Keep it at that. Extra steps, modes, settings and a history of rounds were rejected as too complicated.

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
