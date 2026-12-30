<script lang="ts">
	import type { PracticeNotice } from '$conversations/pages/session/services/use-practice-round.svelte';
	import { MIN_ROUND_CARDS } from '$conversations/pages/session/utils/practice-round';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { Button } from '$lib/components/buttons/button';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		readyCount: number;
		notice: PracticeNotice | null;
		isStarting: boolean;
		isRestored: boolean;
		onStart: () => void;
	}

	const { readyCount, notice, isStarting, isRestored, onStart }: Props = $props();

	const NOTICES = {
		'start-failed': m['features.conversation.session.summary.practice.start.failed'],
		'round-expired': m['features.conversation.session.summary.practice.start.expired']
	} satisfies Record<PracticeNotice, () => string>;

	const isReady = $derived(readyCount >= MIN_ROUND_CARDS);
</script>

<section class="flex flex-col gap-3" data-testid={E2E_TEST_IDS.session.practiceStart}>
	<h3 class="heading-5 outline-none">
		{isReady
			? m['features.conversation.session.summary.practice.start.ready']({ count: readyCount })
			: m['features.conversation.session.summary.practice.start.empty_title']()}
	</h3>

	{#if notice}
		<p class="text-sm font-medium text-ink" role="alert">{NOTICES[notice]()}</p>
	{/if}

	<p class="text-sm text-ink-muted">
		{isReady
			? m['features.conversation.session.summary.practice.start.description']()
			: m['features.conversation.session.summary.practice.start.empty']()}
	</p>

	{#if isReady}
		<div class="pt-3" data-autofocus>
			<Button
				type="FILLED"
				variant="PRIMARY"
				disabled={isStarting || !isRestored}
				dataTestId={E2E_TEST_IDS.session.practiceStartButton}
				onClick={onStart}
			>
				{isStarting
					? m['features.conversation.session.summary.practice.start.preparing']()
					: m['features.conversation.session.summary.practice.start.start']()}
			</Button>
		</div>
	{/if}
</section>
