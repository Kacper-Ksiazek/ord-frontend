<!--
@component
Everything a game page needs around the game: header, timer, AI loading, errors, leaving and result.

How a game plugs in (see `pages/words-typing/words-typing.screen.svelte`, and the story next to this
file for every state):

```svelte
<script lang="ts">
	const startMutation = createStartWordsTypingGameMutation();
	const finishMutation = createFinishWordsTypingGameMutation();
</script>

<GameShell
	type="WORDS_TYPING"
	startGame={startMutation.mutateAsync}
	finishGame={finishMutation.mutateAsync}
>
	{#snippet play({ game, finish })}
		<WordsTypingBoard questions={game.instruction} onFinish={finish} />
	{/snippet}

	{#snippet review(answers)}
		<WordsTypingReview {answers} />
	{/snippet}
</GameShell>
```

- The game owns its answers as local state in `play` and calls `finish(answers)` once. While the API
  checks them the board is hidden, not destroyed; after a failure it is back as the player left it.
- "Play again" mounts `play` anew, so there is nothing to reset.
- Do not render a timer, a leave button, a title or request errors in the game.
-->
<script lang="ts" generics="TGame extends StartedGame, TAnswers, TReviewed">
	import type { StartedGame } from '$games/types';
	import type { GameShellProps } from './game-shell.types';
	import { LogOut, Timer } from 'lucide-svelte';
	import { onDestroy, onMount } from 'svelte';
	import { beforeNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { authStore } from '$auth/stores';
	import { createCancelGameMutation } from '$games/api-client';
	import { CHALLENGES_PATH, GAMES } from '$games/shared/constants/games';
	import { GameSession } from '$games/shared/state/game-session.svelte';
	import { focusOnMount, focusOnMountUnlessTaken } from '$games/shared/utils/focus-on-mount';
	import { getGameDifficultyLabel } from '$games/shared/utils/get-game-labels';
	import { parseGameDifficulty } from '$games/shared/utils/parse-game-difficulty';
	import { E2E_TEST_IDS } from '$games/testing/test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { Alert } from '$lib/components/utils/alert';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import * as m from '$lib/paraglide/messages.js';
	import { cn } from '$lib/utils/cn';
	import { formatTime } from '$lib/utils/format-time';
	import { GameConfirmDialog } from '../game-confirm-dialog';
	import GameFailure from './components/game-failure.svelte';
	import GameLoading from './components/game-loading.svelte';
	import GameResult from './components/game-result.svelte';

	let {
		type,
		isWide = false,
		startGame,
		finishGame,
		play,
		review
	}: GameShellProps<TGame, TAnswers, TReviewed> = $props();

	const cancelMutation = createCancelGameMutation();
	const session = new GameSession<TGame, TAnswers, TReviewed>({
		start: (body) => startGame(body),
		finish: (body) => finishGame(body),
		cancel: (input) => cancelMutation.mutateAsync(input)
	});

	/** Where the player was heading when the leave confirmation opened. */
	let leaveTarget = $state<string | null>(null);

	const info = $derived(GAMES[type]);
	const difficulty = $derived(parseGameDifficulty(page.url.searchParams.get('difficulty')));

	const isRunning = $derived(
		session.phase === 'STARTING' || session.phase === 'PLAYING' || session.phase === 'FINISHING'
	);

	function start() {
		leaveTarget = null;
		void session.start({
			difficulty,
			language: authStore.user?.selectedLearningLanguage ?? 'ENGLISH'
		});
	}

	function confirmLeave() {
		const target = leaveTarget ?? CHALLENGES_PATH;

		leaveTarget = null;
		session.leave();
		// Without its own history entry the game cannot be reopened with Back, which would start a new one.
		void goto(target, { replace: true });
	}

	beforeNavigate((navigation) => {
		// After a logout there is no game to protect, and the way to the login page must stay open.
		if (!session.hasUnsavedProgress || !authStore.isAuthenticated) return;

		// Query-only changes (e.g. the `?modal=` dialogs) keep the page and the game.
		if (!navigation.willUnload && navigation.to?.url.pathname === page.url.pathname) return;

		navigation.cancel();

		// Closing or reloading the tab gets the browser's own confirmation instead of the dialog.
		if (!navigation.willUnload) leaveTarget = navigation.to?.url.href ?? CHALLENGES_PATH;
	});

	onMount(start);
	onDestroy(() => session.close());
</script>

<svelte:head>
	<title>{info.title()}</title>
</svelte:head>

<PageContentContainer class="py-3 md:py-4">
	<ContentCard class={cn(!isWide && 'mx-auto max-w-3xl')} data-testid={E2E_TEST_IDS.shell.page}>
		<!-- The player has just picked the game, so its name is only for screen readers. -->
		<h1 class="sr-only" data-testid={E2E_TEST_IDS.shell.heading}>
			{info.title()}, {getGameDifficultyLabel(difficulty)}
		</h1>

		<!-- The result and the error screens have their own way back to the list. -->
		{#if isRunning}
			<div class="grid min-h-10 grid-cols-[1fr_auto_1fr] items-center gap-2 pb-4">
				{#if session.phase === 'PLAYING'}
					<span
						role="timer"
						aria-label={m['features.games.shared.timer_label']()}
						class="col-start-2 flex items-center gap-2 text-2xl font-semibold text-ink tabular-nums"
						data-testid={E2E_TEST_IDS.shell.timer}
					>
						<Timer class="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
						{formatTime(session.timer.elapsedSeconds)}
					</span>
				{/if}

				<Button
					type="OUTLINED"
					variant="TEXT"
					class="col-start-3 justify-self-end whitespace-nowrap"
					href={CHALLENGES_PATH}
					dataTestId={E2E_TEST_IDS.shell.leave}
				>
					<LogOut class="size-4 shrink-0" aria-hidden="true" />
					{m['features.games.shared.leave']()}
				</Button>
			</div>
		{/if}

		{#if session.phase === 'STARTING'}
			<GameLoading
				title={m['features.games.shared.starting.title']()}
				description={m['features.games.shared.starting.description']()}
			/>
		{:else if session.phase === 'START_FAILED' || session.phase === 'GONE'}
			<GameFailure error={session.error} {difficulty} onRestart={start} />
		{:else if session.phase === 'FINISHED' && session.result}
			<GameResult
				result={session.result}
				elapsedSeconds={session.timer.elapsedSeconds}
				{difficulty}
				onPlayAgain={start}
			>
				{@render review(session.result.reviewedAnswers)}
			</GameResult>
		{:else if session.game}
			{#if session.phase === 'FINISHING'}
				<GameLoading
					title={m['features.games.shared.finishing.title']()}
					description={m['features.games.shared.finishing.description']()}
				/>
			{/if}

			<!-- Hidden instead of removed, so the answers survive a failed finish. -->
			<div
				hidden={session.phase === 'FINISHING'}
				role="group"
				aria-label={info.title()}
				tabindex="-1"
				class="outline-none"
				data-testid={E2E_TEST_IDS.shell.play}
				{@attach focusOnMountUnlessTaken}
			>
				{@render play({ game: session.game, finish: (answers) => session.finish(answers) })}

				{#if session.error}
					<div
						tabindex="-1"
						class="outline-none"
						data-testid={E2E_TEST_IDS.shell.finishError}
						{@attach focusOnMount}
					>
						<Alert class="mt-4">{m['features.games.shared.finish_error']()}</Alert>
					</div>
				{/if}
			</div>
		{/if}
	</ContentCard>
</PageContentContainer>

<!-- Closes by itself when the check ends while it is open: the result is safe to leave. -->
<GameConfirmDialog
	open={leaveTarget !== null && session.hasUnsavedProgress}
	title={m['features.games.shared.leave_confirm.title']()}
	description={session.phase === 'FINISHING'
		? m['features.games.shared.leave_confirm.checking_description']()
		: m['features.games.shared.leave_confirm.description']()}
	confirmLabel={m['features.games.shared.leave_confirm.confirm']()}
	isDestructive
	onStay={() => (leaveTarget = null)}
	onConfirm={confirmLeave}
	testIds={{
		dialog: E2E_TEST_IDS.shell.leaveDialog,
		stay: E2E_TEST_IDS.shell.leaveStay,
		confirm: E2E_TEST_IDS.shell.leaveConfirm
	}}
/>
