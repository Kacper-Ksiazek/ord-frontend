<script lang="ts">
	import type { SentencesWritingAnswers, SentencesWritingTopic } from '$games/types';
	import { Check } from 'lucide-svelte';
	import { tick } from 'svelte';
	import { GameConfirmDialog } from '$games/shared/components/game-confirm-dialog';
	import { SENTENCES_WRITING_TEST_IDS } from '$games/testing/sentences-writing.test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { ProgressBar } from '$lib/components/data-display';
	import { AutoHeightTextarea } from '$lib/components/forms/auto-height-textarea';
	import * as m from '$lib/paraglide/messages.js';
	import { cn } from '$lib/utils/cn';
	import { containsWord } from '../../utils/contains-word';
	import { getFilledAnswers } from '../../utils/get-filled-answers';

	interface Props {
		topics: SentencesWritingTopic[];
		onFinish: (answers: SentencesWritingAnswers) => void;
	}

	let { topics, onFinish }: Props = $props();

	/** The API rejects longer texts. */
	const MAX_LENGTH = 1024;
	/** One or two sentences never get here, so the counter stays out of the way until it matters. */
	const COUNTER_FROM_LENGTH = 900;

	let drafts = $state<SentencesWritingAnswers>({});
	let currentIndex = $state(0);
	let isConfirming = $state(false);
	let textField = $state<AutoHeightTextarea>();

	const topic = $derived(topics[currentIndex]);
	const text = $derived(drafts[topic.id] ?? '');
	const isWordFound = $derived(containsWord(text, topic.word));
	const isLastTopic = $derived(currentIndex === topics.length - 1);

	const progressLabel = $derived(
		m['features.games.sentences-writing.progress']({
			current: currentIndex + 1,
			total: topics.length
		})
	);

	const answers = $derived(getFilledAnswers(drafts));
	const emptyTopicsCount = $derived(topics.length - Object.keys(answers).length);
	const showsEmptyTopics = $derived(isLastTopic && emptyTopicsCount > 0);
	const firstEmptyIndex = $derived(topics.findIndex(({ id }) => !(id in answers)));

	function requestFinish() {
		if (emptyTopicsCount > 0) isConfirming = true;
		else onFinish(answers);
	}

	function confirmFinish() {
		isConfirming = false;
		onFinish(answers);
	}

	async function goTo(index: number) {
		currentIndex = index;
		await tick();
		textField?.focus();
	}
</script>

<div class="flex flex-col gap-10 sm:gap-16">
	<div class="flex flex-col gap-2">
		<p class="caption tabular-nums" data-testid={SENTENCES_WRITING_TEST_IDS.progress}>
			{progressLabel}
		</p>
		<ProgressBar size="sm" value={currentIndex + 1} max={topics.length} label={progressLabel} />
	</div>

	<section class="flex flex-col gap-8">
		<h2 class="heading-4 mx-auto max-w-xl text-center break-words text-balance">{topic.topic}</h2>

		<div class="text-center">
			<p class="text-sm text-ink-muted">{m['features.games.sentences-writing.word_label']()}</p>
			<p class="heading-5 break-words" data-testid={SENTENCES_WRITING_TEST_IDS.word}>
				{topic.word}
			</p>
		</div>

		<div class="flex flex-col gap-2">
			{#key topic.id}
				<AutoHeightTextarea
					bind:this={textField}
					bind:value={() => text, (value) => (drafts[topic.id] = value)}
					formField
					className="rounded-none border-0 border-b-2 bg-transparent px-0 hover:bg-transparent focus-within:border-ink focus-within:ring-0"
					textareaClass="text-xl leading-relaxed"
					minRows={3}
					maxRows={12}
					maxLength={MAX_LENGTH}
					ariaLabel={m['features.games.sentences-writing.text_field_name']({
						topic: topic.topic,
						word: topic.word
					})}
					dataTestId={SENTENCES_WRITING_TEST_IDS.text}
				/>
			{/key}

			<div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-sm text-ink-muted">
				<p
					role="status"
					class="flex min-w-0 items-start gap-1.5"
					data-testid={SENTENCES_WRITING_TEST_IDS.wordHint}
				>
					{#if isWordFound}
						<Check class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
						{m['features.games.sentences-writing.word_found']({ word: topic.word })}
					{:else}
						{m['features.games.sentences-writing.word_not_found']({ word: topic.word })}
					{/if}
				</p>

				{#if text.length >= COUNTER_FROM_LENGTH}
					<p class="tabular-nums">
						{m['features.games.sentences-writing.length']({
							length: text.length,
							maxLength: MAX_LENGTH
						})}
					</p>
				{/if}
			</div>
		</div>
	</section>

	<div>
		<div
			class={cn(
				'flex flex-wrap items-center justify-center gap-x-3 gap-y-2',
				showsEmptyTopics && 'mb-4'
			)}
		>
			<p
				role="status"
				class="text-sm text-ink-body tabular-nums"
				data-testid={SENTENCES_WRITING_TEST_IDS.emptyTopics}
			>
				{#if showsEmptyTopics}
					{m['features.games.sentences-writing.empty_topics']({ count: emptyTopicsCount })}
				{/if}
			</p>

			{#if showsEmptyTopics && firstEmptyIndex !== currentIndex}
				<Button
					type="OUTLINED"
					variant="TEXT"
					onClick={() => goTo(firstEmptyIndex)}
					dataTestId={SENTENCES_WRITING_TEST_IDS.goToEmptyTopic}
				>
					{m['features.games.sentences-writing.go_to_empty_topic']()}
				</Button>
			{/if}
		</div>

		<!-- On phones the primary action takes its own full-width row above Previous. -->
		<div class="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-center">
			{#if currentIndex > 0}
				<Button
					type="OUTLINED"
					variant="TEXT"
					class="w-full sm:w-auto sm:min-w-32"
					onClick={() => goTo(currentIndex - 1)}
					dataTestId={SENTENCES_WRITING_TEST_IDS.previous}
				>
					{m['features.games.sentences-writing.previous']()}
				</Button>
			{/if}

			{#if isLastTopic}
				<Button
					class="w-full sm:w-auto sm:min-w-32"
					onClick={requestFinish}
					dataTestId={SENTENCES_WRITING_TEST_IDS.finish}
				>
					{m['features.games.sentences-writing.finish']()}
				</Button>
			{:else}
				<Button
					class="w-full sm:w-auto sm:min-w-32"
					onClick={() => goTo(currentIndex + 1)}
					dataTestId={SENTENCES_WRITING_TEST_IDS.next}
				>
					{m['features.games.sentences-writing.next']()}
				</Button>
			{/if}
		</div>
	</div>
</div>

<GameConfirmDialog
	open={isConfirming}
	title={m['features.games.sentences-writing.finish_confirm.title']()}
	description={m['features.games.sentences-writing.finish_confirm.description']({
		count: emptyTopicsCount
	})}
	confirmLabel={m['features.games.sentences-writing.finish_confirm.confirm']()}
	onStay={() => (isConfirming = false)}
	onConfirm={confirmFinish}
	testIds={{
		dialog: SENTENCES_WRITING_TEST_IDS.finishDialog,
		stay: SENTENCES_WRITING_TEST_IDS.finishStay,
		confirm: SENTENCES_WRITING_TEST_IDS.finishConfirm
	}}
/>
