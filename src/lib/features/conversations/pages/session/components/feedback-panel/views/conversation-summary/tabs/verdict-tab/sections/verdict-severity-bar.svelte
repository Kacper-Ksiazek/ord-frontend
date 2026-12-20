<script lang="ts">
	import { TriangleAlert } from 'lucide-svelte';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import * as m from '$lib/paraglide/messages.js';
	import type { MistakeStats } from '../../overview-tab/sections/mistakes-severity/utils/compute-message-stats';

	interface VerdictSeverityBarProps {
		mistakeStats: MistakeStats;
		totalMistakes: number;
	}

	const { mistakeStats, totalMistakes }: VerdictSeverityBarProps = $props();

	const segments = $derived(
		(['MINOR', 'MODERATE', 'CRITICAL'] as const).map((severity) => ({
			severity,
			...mistakeStats[severity]
		}))
	);
</script>

<Panel gap="sm">
	<SectionHeader
		icon={TriangleAlert}
		level="h3"
		title={m['features.conversation.session.summary.verdict.severity.title']()}
		subtitle={m['features.conversation.session.summary.verdict.severity.total']({
			count: totalMistakes
		})}
	/>

	{#if totalMistakes === 0}
		<p class="text-sm text-ink-muted">
			{m['features.conversation.session.summary.verdict.severity.none']()}
		</p>
	{:else}
		<div
			class="flex h-2.5 w-full gap-1"
			role="img"
			aria-label={m['features.conversation.session.summary.verdict.severity.chart_aria_label']()}
		>
			{#each segments as segment (segment.severity)}
				{#if segment.count > 0}
					<div
						class="h-full min-w-[3px] rounded-full"
						style={`flex: ${segment.count} 1 0; background-color: ${segment.color}`}
						title={`${segment.label}: ${segment.count}`}
					></div>
				{/if}
			{/each}
		</div>

		<ul class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
			{#each segments as segment (segment.severity)}
				<li class="inline-flex items-center gap-1.5">
					<span
						class="size-2 rounded-full"
						style={`background-color: ${segment.color}`}
						aria-hidden="true"
					></span>
					<span>{segment.label}: {segment.count}</span>
				</li>
			{/each}
		</ul>
	{/if}
</Panel>
