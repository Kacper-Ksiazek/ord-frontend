<script lang="ts">
	import type { WordsTypingQuestion, WordUserAnswer } from '$games/types';
	import { ArrowLeft } from 'lucide-svelte';
	import { untrack } from 'svelte';
	import { focusOnMount } from '$games/shared/utils/focus-on-mount';
	import { WORDS_TYPING_TEST_IDS } from '$games/testing/words-typing.test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { ProgressBar } from '$lib/components/data-display';
	import { Input } from '$lib/components/forms/input';
	import { Panel } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';
	import { WordsTypingState } from '../state/words-typing-state.svelte';
	import WordPattern from './word-pattern.svelte';

	interface Props {
		questions: WordsTypingQuestion[];
		onFinish: (answers: WordUserAnswer[]) => void;
	}

	let { questions, onFinish }: Props = $props();

	// The questions never change during a game; "Play again" mounts a new board.
	const game = new WordsTypingState(untrack(() => questions));

	let form: HTMLElement | undefined = $state();

	const nextLabel = $derived.by(() => {
		if (game.isLast) return m['features.games.words-typing.finish']();

		return game.typed.trim()
			? m['features.games.words-typing.next']()
			: m['features.games.words-typing.skip']();
	});

	const progressLabel = $derived(
		m['features.games.words-typing.progress']({
			current: game.index + 1,
			total: game.questions.length
		})
	);

	/** Typing can go on right away, also after a click on a button. */
	function focusInput() {
		form?.querySelector('input')?.focus();
	}

	function handleNext() {
		if (!game.isLast) {
			game.next();
			focusInput();
		} else if (game.unansweredCount > 0) {
			game.isConfirmingFinish = true;
		} else {
			onFinish(game.answers);
		}
	}

	function handleBack() {
		game.back();
		focusInput();
	}

	function handleSubmit(event: Event) {
		event.preventDefault();
		handleNext();
	}

	/** Holding Enter must not run through all the clues. */
	function ignoreHeldEnter(event: KeyboardEvent) {
		if (event.key === 'Enter' && event.repeat) event.preventDefault();
	}
</script>

{#if game.isConfirmingFinish}
	<Panel padding="lg" dataTestId={WORDS_TYPING_TEST_IDS.unanswered}>
		<div tabindex="-1" class="flex flex-col gap-1 outline-none" {@attach focusOnMount}>
			<h2 class="heading-6 tabular-nums">
				{m['features.games.words-typing.unanswered.title']({ count: game.unansweredCount })}
			</h2>
			<p class="body-small">{m['features.games.words-typing.unanswered.description']()}</p>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<Button
				onClick={() => game.goToFirstUnanswered()}
				dataTestId={WORDS_TYPING_TEST_IDS.answerMissing}
			>
				{m['features.games.words-typing.unanswered.answer']()}
			</Button>
			<Button
				type="OUTLINED"
				variant="TEXT"
				onClick={() => onFinish(game.answers)}
				dataTestId={WORDS_TYPING_TEST_IDS.finishAnyway}
			>
				{m['features.games.words-typing.unanswered.finish']()}
			</Button>
		</div>
	</Panel>
{:else}
	<Panel padding="lg">
		<div class="flex flex-col gap-2">
			<p class="caption tabular-nums" data-testid={WORDS_TYPING_TEST_IDS.progress}>
				{progressLabel}
			</p>
			<ProgressBar
				value={game.index + 1}
				max={game.questions.length}
				label={progressLabel}
				size="sm"
			/>
		</div>

		<!-- The browser must not correct the answer: the attributes are inherited by the field. -->
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<form
			bind:this={form}
			class="flex flex-col gap-5"
			autocomplete="off"
			autocapitalize="off"
			autocorrect="off"
			spellcheck="false"
			onkeydown={ignoreHeldEnter}
			onsubmit={handleSubmit}
			{@attach focusInput}
		>
			<div class="flex flex-col gap-4" aria-live="polite" aria-atomic="true">
				<h2 class="heading-5 break-words" data-testid={WORDS_TYPING_TEST_IDS.clue}>
					{game.question.clue}
				</h2>
				{#if game.question.word}
					<WordPattern word={game.question.word} />
				{/if}
			</div>

			<label class="flex flex-col gap-2">
				<span class="label">{m['features.games.words-typing.answer_label']()}</span>
				<Input bind:value={game.typed} dataTestId={WORDS_TYPING_TEST_IDS.input} />
			</label>

			<div class="flex flex-wrap items-center justify-between gap-2">
				<Button
					type="OUTLINED"
					variant="TEXT"
					disabled={game.index === 0}
					onClick={handleBack}
					dataTestId={WORDS_TYPING_TEST_IDS.back}
				>
					<ArrowLeft class="size-4 shrink-0" aria-hidden="true" />
					{m['features.games.words-typing.back']()}
				</Button>
				<Button onClick={handleNext} dataTestId={WORDS_TYPING_TEST_IDS.next}>
					{nextLabel}
				</Button>
			</div>
		</form>
	</Panel>
{/if}
