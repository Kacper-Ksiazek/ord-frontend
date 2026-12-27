<script lang="ts">
	import { PencilLine } from 'lucide-svelte';
	import type { PracticeNotice } from '$conversations/pages/session/services/use-practice-round.svelte';
	import { MIN_ROUND_CARDS } from '$conversations/pages/session/utils/practice-round';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		readyCount: number;
		notice: PracticeNotice | null;
		isStarting: boolean;
		onStart: () => void;
	}

	const { readyCount, notice, isStarting, onStart }: Props = $props();

	const NOTICES = {
		'start-failed': m['features.conversation.session.summary.practice.start.failed'],
		'not-enough-cards': m['features.conversation.session.summary.practice.start.not_enough'],
		'round-expired': m['features.conversation.session.summary.practice.start.expired']
	} satisfies Record<PracticeNotice, () => string>;

	const isReady = $derived(readyCount >= MIN_ROUND_CARDS);
</script>

<Panel gap="sm" dataTestId={E2E_TEST_IDS.session.practiceStart}>
	<SectionHeader
		icon={PencilLine}
		level="h3"
		title={isReady
			? m['features.conversation.session.summary.practice.start.ready']({ count: readyCount })
			: m['features.conversation.session.summary.practice.start.empty_title']()}
	/>

	{#if notice}
		<p class="text-sm font-medium text-ink" role="alert">{NOTICES[notice]()}</p>
	{/if}

	<p class="text-sm text-ink-muted">
		{isReady
			? m['features.conversation.session.summary.practice.start.description']()
			: m['features.conversation.session.summary.practice.start.empty']()}
	</p>

	{#if isReady}
		<div data-autofocus>
			<Button
				type="FILLED"
				variant="PRIMARY"
				disabled={isStarting}
				dataTestId={E2E_TEST_IDS.session.practiceStartButton}
				onClick={onStart}
			>
				{isStarting
					? m['features.conversation.session.summary.practice.start.preparing']()
					: m['features.conversation.session.summary.practice.start.start']()}
			</Button>
		</div>
	{/if}
</Panel>
