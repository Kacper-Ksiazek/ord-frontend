# Games (Challenges)

A game is one thing to answer at a time. Everything else stays out of the way.

## Layout

- **No panels, boxes or shadows** around the task, the answer field, the result or the reviewed answers.
- **One centered column** (`mx-auto max-w-3xl`) for the whole page, header included. Only a game that
  fills the width, like the crossword with its clues, passes `isWide` to `GameShell`.
- **Center short text:** the clue, the word, the letters, the score and the buttons under them.
- **Left-align longer text:** the learner's own writing, reviewed answers, lists of clues.
- The answer is typed where it belongs: letters straight into the dashes, not in a field below them.

## Around the game

- `GameShell` shows one slim row: a large timer in the middle and "Leave game" (icon and text) on the
  right. No breadcrumb, page header or visible game name; the name stays as an `sr-only` `h1`.
- No icon-only close button: next to a game's own arrows it reads as part of the game.
- The result and error screens have no row; they have their own button back to the list.
- The list of games is an ordinary page, with `Breadcrumb` and `PageHeader`.

## Good

```svelte
<GameShell type="WORDS_TYPING" {startGame} {finishGame}>
	{#snippet play({ game, finish })}
		<WordsTypingBoard questions={game.instruction} onFinish={finish} />
	{/snippet}
</GameShell>
```

## Bad

```svelte
<!-- The game brings its own header and wraps the clue in a panel -->
<PageHeader title={m['…title']()} />
<Panel
	><p>{clue}</p>
	<Input bind:value={answer} /></Panel
>
```
