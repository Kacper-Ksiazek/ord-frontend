<script lang="ts">
	import type { CompactConversationMessage } from '$conversations/types';
	import type { ConversationMessagePerformanceScore } from '$conversations/types';
	import { Panel } from '$lib/components/layout';
	import { ScoreBox } from '$lib/components/scores';
	import * as m from '$lib/paraglide/messages.js';
	import { computePerformanceAverages, getMetricLabel } from '../utils/verdict-utils';

	interface VerdictScoreStripProps {
		messages: CompactConversationMessage[];
	}

	type ScoreCard = {
		id: string;
		label: string;
		score: number;
	};

	const { messages }: VerdictScoreStripProps = $props();

	const averages = $derived(computePerformanceAverages(messages));

	const scoreCards = $derived.by<ScoreCard[]>(() => {
		if (!averages) {
			return [];
		}

		const overall = (averages.grammar + averages.vocabulary + averages.naturalness) / 3;

		const metrics: ConversationMessagePerformanceScore[] = ['grammar', 'vocabulary', 'naturalness'];

		return [
			{
				id: 'overall',
				label: m['features.conversation.session.summary.verdict.average'](),
				score: overall
			},
			...metrics.map((metric) => ({
				id: metric,
				label: getMetricLabel(metric),
				score: averages[metric]
			}))
		];
	});
</script>

{#if scoreCards.length > 0}
	<Panel gap="sm" padding="md">
		<div class="grid grid-cols-2 gap-y-4 sm:grid-cols-4 sm:divide-x sm:divide-line-subtle">
			{#each scoreCards as card (card.id)}
				<div class="flex min-w-0 flex-col items-center gap-2 px-2">
					<ScoreBox score={card.score} fractionDigits={1} />
					<span class="text-center text-xs leading-tight text-ink-muted">{card.label}</span>
				</div>
			{/each}
		</div>
	</Panel>
{/if}
