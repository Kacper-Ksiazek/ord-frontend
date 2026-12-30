<script lang="ts">
	import { tick } from 'svelte';
	import { PencilLine } from 'lucide-svelte';
	import { Button } from '$lib/components/buttons/button';
	import { AutoHeightTextarea } from '$lib/components/forms/auto-height-textarea';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { createReviewPracticeAnswerMutation } from '$conversations/api-client';
	import { getConversationContext } from '$conversations/pages/session/contexts/conversation-context.svelte';
	import { getMessagesContext } from '$conversations/pages/session/contexts/messages-context.svelte';
	import {
		finishExercise,
		getPracticeContext,
		type FixResult
	} from '$conversations/pages/session/contexts/practice-context.svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import { buildFixExercises } from '../utils/build-fix-exercises';
	import { isFixCorrect } from '../utils/is-fix-correct';

	const RESULT_MESSAGES = {
		correct: m['features.conversation.session.summary.practice.fix.result_correct'],
		accepted: m['features.conversation.session.summary.practice.fix.result_accepted'],
		rejected: m['features.conversation.session.summary.practice.fix.result_rejected'],
		unreviewed: m['features.conversation.session.summary.practice.fix.result_unreviewed'],
		shown: m['features.conversation.session.summary.practice.fix.result_shown']
	} satisfies Record<FixResult, () => string>;

	const messagesContext = getMessagesContext();
	const practice = getPracticeContext();
	const conversation = getConversationContext();
	const { mutateAsync: reviewPracticeAnswer } = createReviewPracticeAnswerMutation();

	let exerciseElement: HTMLDivElement | undefined = $state();
	let isReviewing = $state(false);

	const exercises = $derived(buildFixExercises(messagesContext.messages));
	const remaining = $derived(exercises.filter(({ id }) => !practice.doneIds.includes(id)));

	const current = $derived(
		remaining.find(({ id }) => id === practice.activeId) ??
			remaining.find(({ id }) => !practice.postponedIds.includes(id)) ??
			remaining.find(({ id }) => id === practice.postponedIds[0])
	);

	/** The field starts with the learner's own words: they edit them instead of typing it all again. */
	const answer = $derived(
		current && practice.activeId === current.id ? practice.answer : (current?.phrase ?? '')
	);
	const isAnswerChanged = $derived(answer.trim() !== '' && answer.trim() !== current?.phrase);

	const isSolved = $derived(practice.result === 'correct' || practice.result === 'accepted');

	function setAnswer(value: string) {
		if (!current) return;

		practice.activeId = current.id;
		practice.answer = value;
	}

	/** The pressed button disappears with each step; keep keyboard and screen readers in place. */
	async function focusExercise() {
		await tick();
		exerciseElement?.focus();
	}

	function showResult(result: FixResult) {
		if (!current) return;

		setAnswer(answer);
		practice.result = result;
		void focusExercise();
	}

	/** The suggested correction is only one of the right answers, so the AI judges other versions. */
	async function checkAnswer() {
		if (!current || !isAnswerChanged || isReviewing) return;

		if (isFixCorrect(answer, current)) {
			showResult('correct');

			return;
		}

		const { id, before, phrase, correctForm, after } = current;
		setAnswer(answer);
		isReviewing = true;

		try {
			const { accepted, feedback } = await reviewPracticeAnswer({
				conversationId: conversation.id,
				sentence: `${before}${phrase}${after}`,
				phrase,
				correctForm,
				answer
			});

			if (practice.activeId !== id || practice.result !== null) return;

			practice.feedback = feedback;
			showResult(accepted ? 'accepted' : 'rejected');
		} catch (error) {
			console.error('Failed to review practice answer:', error);

			if (practice.activeId === id && practice.result === null) showResult('unreviewed');
		} finally {
			isReviewing = false;
		}
	}

	function showAnswer() {
		practice.feedback = '';
		showResult('shown');
	}

	function tryAgain() {
		practice.result = null;
		practice.feedback = '';
		void focusExercise();
	}

	function goToNext(isDone: boolean) {
		if (!current) return;

		finishExercise(practice, current.id, isDone);
		void focusExercise();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.isComposing) return;

		event.preventDefault();
		void checkAnswer();
	}
</script>

<Panel gap="sm" class="shrink-0" dataTestId={E2E_TEST_IDS.session.practiceFix}>
	<SectionHeader
		icon={PencilLine}
		level="h3"
		title={m['features.conversation.session.summary.practice.fix.title']()}
		subtitle={remaining.length > 0
			? m['features.conversation.session.summary.practice.fix.remaining']({
					count: remaining.length
				})
			: undefined}
	/>

	<div bind:this={exerciseElement} tabindex="-1" class="flex flex-col gap-3 outline-none">
		{#if !current}
			<p class="text-sm text-ink-muted">
				{exercises.length > 0
					? m['features.conversation.session.summary.practice.fix.all_done']()
					: m['features.conversation.session.summary.practice.fix.empty']()}
			</p>
		{:else if practice.result === null}
			<p class="leading-relaxed [overflow-wrap:anywhere] text-ink-muted">
				{current.before}<mark
					class="bg-transparent font-medium text-ink underline decoration-danger decoration-dotted decoration-2 underline-offset-4"
					>{current.phrase}</mark
				>{current.after}
			</p>

			<AutoHeightTextarea
				formField
				ariaLabel={m['features.conversation.session.summary.practice.fix.answer_label']()}
				disabled={isReviewing}
				dataTestId={E2E_TEST_IDS.session.practiceFixAnswer}
				bind:value={() => answer, setAnswer}
				onkeydown={handleKeydown}
			/>

			<div class="flex flex-wrap items-center gap-2">
				<Button
					type="FILLED"
					variant="PRIMARY"
					disabled={!isAnswerChanged || isReviewing}
					dataTestId={E2E_TEST_IDS.session.practiceFixCheck}
					onClick={checkAnswer}
				>
					{isReviewing
						? m['features.conversation.session.summary.practice.fix.checking']()
						: m['features.conversation.session.summary.practice.fix.check']()}
				</Button>
				<Button type="OUTLINED" variant="TEXT" disabled={isReviewing} onClick={showAnswer}>
					{m['features.conversation.session.summary.practice.fix.show_answer']()}
				</Button>
			</div>
		{:else}
			<div class="flex flex-col gap-2" role="status">
				<p class="text-sm font-medium text-ink">{RESULT_MESSAGES[practice.result]()}</p>

				{#if practice.result !== 'correct' && practice.result !== 'shown'}
					<p class="text-sm [overflow-wrap:anywhere] text-ink-muted">
						{m['features.conversation.session.summary.practice.fix.your_answer']({ answer })}
					</p>
				{/if}

				{#if practice.feedback}
					<p class="text-sm leading-relaxed text-ink">{practice.feedback}</p>
				{/if}

				{#if practice.result !== 'rejected'}
					{#if practice.result === 'accepted'}
						<p class="text-sm text-ink-muted">
							{m['features.conversation.session.summary.practice.fix.suggested_version']()}
						</p>
					{/if}

					<p class="leading-relaxed [overflow-wrap:anywhere] text-ink-muted">
						{current.before}<strong class="font-semibold text-ink">{current.correctForm}</strong
						>{current.after}
					</p>
				{/if}

				{#if current.mistake.explanation && !practice.feedback}
					<p class="text-sm leading-relaxed text-ink-muted">{current.mistake.explanation}</p>
				{/if}
			</div>

			<div class="flex flex-wrap items-center gap-2">
				{#if practice.result === 'rejected'}
					<Button type="FILLED" variant="PRIMARY" onClick={tryAgain}>
						{m['features.conversation.session.summary.practice.fix.try_again']()}
					</Button>
					<Button type="OUTLINED" variant="TEXT" onClick={showAnswer}>
						{m['features.conversation.session.summary.practice.fix.show_answer']()}
					</Button>
				{:else}
					<Button
						type="FILLED"
						variant="PRIMARY"
						dataTestId={E2E_TEST_IDS.session.practiceFixNext}
						onClick={() => goToNext(true)}
					>
						{isSolved
							? m['features.conversation.session.summary.practice.fix.next']()
							: m['features.conversation.session.summary.practice.fix.got_it']()}
					</Button>

					{#if !isSolved}
						<Button type="OUTLINED" variant="TEXT" onClick={() => goToNext(false)}>
							{m['features.conversation.session.summary.practice.fix.try_later']()}
						</Button>
					{/if}
				{/if}
			</div>
		{/if}
	</div>
</Panel>
