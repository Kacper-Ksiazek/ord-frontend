<script lang="ts">
	import type { CompactConversationUserMessage } from '$conversations/types';
	import type { ConversationMessagePerformanceScore } from '$conversations/types';
	import { TrendingUp } from 'lucide-svelte';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';
	import { DropdownSelect } from '$lib/components/forms/dropdown-select';
	import { MetricsLineChart } from '../../overview-tab/sections/metrics-over-time/components';
	import { getMetricLabel, SCORE_METRICS, type ScoreMetric } from '../utils/verdict-utils';

	interface VerdictTrendProps {
		userMessages: CompactConversationUserMessage[];
	}

	const { userMessages }: VerdictTrendProps = $props();

	let selectedMetric = $state<ScoreMetric>('grammar');

	const metricOptions = $derived(
		SCORE_METRICS.map((metric) => ({
			label: getMetricLabel(metric),
			value: metric
		}))
	);

	const chartData = $derived.by(() => {
		if (userMessages.length === 0) {
			return {
				data: [] as (number | null)[],
				categories: [] as string[],
				label: ''
			};
		}

		const label = getMetricLabel(selectedMetric);
		const scoreMetric = selectedMetric satisfies ConversationMessagePerformanceScore;
		const categories = userMessages.map((_, index) => `${index + 1}`);
		const data = userMessages.map((msg) => msg.analysis?.[scoreMetric] ?? null);

		return { data, categories, label };
	});
</script>

{#if userMessages.length > 0}
	<Panel gap="sm">
		<SectionHeader
			icon={TrendingUp}
			level="h3"
			title={m['features.conversation.session.summary.verdict.trend.title']()}
		>
			{#snippet action()}
				<DropdownSelect
					bind:value={selectedMetric}
					options={metricOptions}
					ariaLabel={m['features.conversation.session.summary.verdict.trend.aria_label']()}
					buttonClass="w-[148px] shrink-0"
					dropdownClass="w-[148px]"
				/>
			{/snippet}
		</SectionHeader>

		<MetricsLineChart
			data={chartData.data}
			categories={chartData.categories}
			metricLabel={chartData.label}
			isScoreMetric={true}
			height={180}
			xAxisLabel={m['features.conversation.session.summary.verdict.trend.x_axis']()}
		/>
	</Panel>
{/if}
