<script lang="ts">
	import { PencilLine } from 'lucide-svelte';
	import type { FailedAction } from '$conversations/pages/session/services/use-practice-round.svelte';
	import type { PracticeResult } from '$conversations/pages/session/utils/practice-round';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import type { ConversationRoundCard, ConversationRoundCardType } from '$conversations/types';
	import { Button } from '$lib/components/buttons/button';
	import { AutoHeightTextarea } from '$lib/components/forms/auto-height-textarea';
	import { Input } from '$lib/components/forms/input';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import CardPrompt from './card-prompt.svelte';
	import CardResult from './card-result.svelte';

	interface Props {
		card: ConversationRoundCard;
		/** Set once the card has been answered. */
		result?: PracticeResult;
		position: number;
		total: number;
		answer?: string;
		isChecking?: boolean;
		/** The request to repeat after an API error. */
		failedAction?: FailedAction | null;
		/** A blank answer asks for the correct one. */
		onSubmit: (answer: string) => void;
		onNext: () => void;
	}

	let {
		card,
		result,
		position,
		total,
		answer = $bindable(''),
		isChecking = false,
		failedAction = null,
		onSubmit,
		onNext
	}: Props = $props();

	const TITLES = {
		FIX_MISTAKE: m['features.conversation.session.summary.practice.card.fix_mistake'],
		FILL_GAP: m['features.conversation.session.summary.practice.card.fill_gap'],
		SAY_IT_BETTER: m['features.conversation.session.summary.practice.card.say_it_better'],
		SAME_RULE: m['features.conversation.session.summary.practice.card.same_rule']
	} satisfies Record<ConversationRoundCardType, () => string>;

	/** The API rejects longer answers. */
	const MAX_ANSWER_LENGTH = 1000;

	const id = $props.id();
	const promptId = `${id}-prompt`;
	const titleId = `${id}-title`;
	const isSentence = $derived(card.type === 'SAY_IT_BETTER' || card.type === 'SAME_RULE');
	const answerLabel = $derived(m['features.conversation.session.summary.practice.card.answer']());

	/** A mistake starts in the field as it was written, so sending it unchanged makes no sense. */
	const canCheck = $derived(
		!isChecking && answer.trim() !== '' && answer.trim() !== card.phrase?.trim()
	);

	function check() {
		if (canCheck) onSubmit(answer.trim());
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;

		event.preventDefault();
		check();
	}
</script>

<Panel gap="sm" dataTestId={E2E_TEST_IDS.session.practiceCard}>
	<SectionHeader
		icon={PencilLine}
		level="h3"
		{titleId}
		title={TITLES[card.type]()}
		subtitle={m['features.conversation.session.summary.practice.card.position']({
			position,
			total
		})}
	/>

	<CardPrompt {card} id={promptId} />

	{#if !result}
		<div data-autofocus={failedAction === 'show-answer' ? undefined : ''}>
			{#if isSentence}
				<AutoHeightTextarea
					formField
					minRows={2}
					maxLength={MAX_ANSWER_LENGTH}
					ariaLabel={answerLabel}
					ariaDescribedBy="{titleId} {promptId}"
					disabled={isChecking}
					dataTestId={E2E_TEST_IDS.session.practiceAnswer}
					bind:value={answer}
					onkeydown={handleKeydown}
				/>
			{:else}
				<form
					onsubmit={(event) => {
						event.preventDefault();
						check();
					}}
				>
					<Input
						ariaLabel={answerLabel}
						ariaDescribedBy="{titleId} {promptId}"
						disabled={isChecking}
						dataTestId={E2E_TEST_IDS.session.practiceAnswer}
						bind:value={answer}
					/>
				</form>
			{/if}
		</div>

		{#if failedAction}
			<p class="text-sm text-danger" role="alert">
				{failedAction === 'check'
					? m['features.conversation.session.summary.practice.card.failed']()
					: m['features.conversation.session.summary.practice.card.show_answer_failed']()}
			</p>
		{/if}

		<div class="flex flex-wrap items-center gap-2">
			<Button
				type="FILLED"
				variant="PRIMARY"
				disabled={!canCheck}
				dataTestId={E2E_TEST_IDS.session.practiceCheck}
				onClick={check}
			>
				{#if isChecking}
					{m['features.conversation.session.summary.practice.card.checking']()}
				{:else if failedAction === 'check'}
					{m['features.conversation.session.summary.practice.card.try_again']()}
				{:else}
					{m['features.conversation.session.summary.practice.card.check']()}
				{/if}
			</Button>
			<div data-autofocus={failedAction === 'show-answer' ? '' : undefined}>
				<Button
					type="OUTLINED"
					variant="TEXT"
					disabled={isChecking}
					dataTestId={E2E_TEST_IDS.session.practiceShowAnswer}
					onClick={() => onSubmit('')}
				>
					{m['features.conversation.session.summary.practice.card.show_answer']()}
				</Button>
			</div>
		</div>
	{/if}

	<!-- Always in the page, so that screen readers announce the result when it appears. -->
	<div role="status" class={cn(!result && '-mt-3')}>
		{#if result}
			<CardResult {card} {result} />
		{/if}
	</div>

	{#if result}
		<div data-autofocus>
			<Button
				type="FILLED"
				variant="PRIMARY"
				dataTestId={E2E_TEST_IDS.session.practiceNext}
				onClick={onNext}
			>
				{position === total
					? m['features.conversation.session.summary.practice.card.see_result']()
					: m['features.conversation.session.summary.practice.card.next']()}
			</Button>
		</div>
	{/if}
</Panel>
