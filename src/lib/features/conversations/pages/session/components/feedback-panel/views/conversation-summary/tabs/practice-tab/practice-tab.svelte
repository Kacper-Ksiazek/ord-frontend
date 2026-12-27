<script lang="ts">
	import { tick } from 'svelte';
	import type { PracticeRoundFlow } from '$conversations/pages/session/services/use-practice-round.svelte';
	import { ScrollableWrapper } from '$lib/components/utils/scrollable-wrapper';
	import RoundEnd from './components/round-end.svelte';
	import RoundExercise from './components/round-exercise.svelte';
	import RoundStart from './components/round-start.svelte';

	interface Props {
		flow: PracticeRoundFlow;
	}

	const { flow }: Props = $props();

	let element: HTMLDivElement | undefined = $state();

	const round = $derived(flow.round);
	const card = $derived(round?.cards[round.currentIndex]);
	const result = $derived(round?.results.find(({ cardId }) => cardId === card?.id));

	/**
	 * Each step replaces the pressed button, so focus moves to what comes next. It stays put when the
	 * learner has gone back to writing in the chat in the meantime.
	 */
	async function step(action: () => void | Promise<void>) {
		await action();
		await tick();

		const { activeElement } = document;
		const isElsewhere = activeElement !== document.body && !element?.contains(activeElement);
		if (isElsewhere) return;

		const control = element?.querySelector<HTMLElement>(
			'[data-autofocus] :is(input, textarea, button)'
		);
		const target = control ?? element?.querySelector<HTMLElement>('h3');

		/** Without a field or a next step, the heading is read out: the result or the empty state. */
		if (!control) target?.setAttribute('tabindex', '-1');
		target?.focus();
	}
</script>

<ScrollableWrapper wrapperClass="min-h-0" contentClass="flex min-h-full flex-col px-0 mr-2">
	<div bind:this={element} class="max-w-prose pt-2">
		{#if !round}
			<RoundStart
				readyCount={flow.readyCount}
				notice={flow.notice}
				isStarting={flow.isStarting}
				isRestored={flow.isRestored}
				onStart={() => step(flow.start)}
			/>
		{:else if card}
			{#key card.id}
				<RoundExercise
					{card}
					{result}
					position={round.currentIndex + 1}
					total={round.cards.length}
					bind:answer={round.answer}
					isChecking={flow.isChecking}
					failedAction={flow.failedAction}
					onSubmit={(answer) => step(() => flow.submit(answer))}
					onNext={() => step(flow.next)}
				/>
			{/key}
		{:else}
			<RoundEnd
				{round}
				isFinishing={flow.isFinishing}
				onRetryFinish={() => step(flow.finish)}
				onClose={() => step(flow.close)}
			/>
		{/if}
	</div>
</ScrollableWrapper>
