<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import { cn } from '$lib/utils/cn';
	import { HeatmapPercentile } from '$conversations/types';
	import type { HeatmapDay } from '$conversations/types';
	import * as m from '$lib/paraglide/messages.js';
	import {
		buildMonthWeekGrid,
		groupDailyActivityByMonth,
		HEATMAP_WEEKDAY_LABELS,
		type HeatmapDayCell
	} from './group-daily-activity-by-month';

	interface Props {
		heatmap: HeatmapDay[];
	}

	const { heatmap }: Props = $props();

	const monthGroups = $derived(groupDailyActivityByMonth(heatmap));

	function dotClasses(point: HeatmapDayCell): string {
		if (point.isFuture || !point.hasData) {
			return 'bg-accent-soft';
		}
		if (point.percentile === null) {
			return 'bg-line';
		}
		switch (point.percentile) {
			case HeatmapPercentile.P0:
				return 'bg-line';
			case HeatmapPercentile.P20:
				return 'bg-ink/20';
			case HeatmapPercentile.P40:
				return 'bg-ink/40';
			case HeatmapPercentile.P60:
				return 'bg-ink/65';
			case HeatmapPercentile.P80:
				return 'bg-ink';
			default:
				return 'bg-ink';
		}
	}

	function ariaLabel(point: HeatmapDayCell): string {
		if (point.isFuture) {
			return m['features.conversation.list.activity.heatmap_future']({ date: point.date });
		}
		if (!point.hasData) {
			return m['features.conversation.list.activity.heatmap_no_data']({ date: point.date });
		}
		if (point.count === 0) {
			return m['features.conversation.list.activity.heatmap_no_messages']({ date: point.date });
		}
		if (point.count === 1) {
			return m['features.conversation.list.activity.heatmap_one_message']({ date: point.date });
		}

		return m['features.conversation.list.activity.heatmap_n_messages']({
			date: point.date,
			count: point.count
		});
	}
</script>

<div
	class={cn(
		'min-w-0 rounded-card border border-line bg-surface p-5 text-ink-muted',
		monthGroups.length > 0 && 'flex items-start gap-2'
	)}
>
	{#if monthGroups.length > 0}
		<div class="flex shrink-0 flex-col gap-2" aria-hidden="true">
			<!-- Matches month title row height so weekday labels line up with heatmap rows -->
			<div class="invisible select-none text-xs font-medium leading-none text-ink-subtle">
				{monthGroups[0].label}
			</div>
			<div class="flex flex-col gap-1 pt-px">
				{#each HEATMAP_WEEKDAY_LABELS as label (label)}
					<span class="flex h-4 items-center text-xs font-medium leading-none text-ink-subtle">
						{label}
					</span>
				{/each}
			</div>
		</div>

		<!-- Scrollable region must be keyboard reachable so overflowing months can be scrolled with arrows. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div
			class="flex min-w-0 flex-1 scroll-ps-1 gap-4 overflow-x-auto rounded-control pb-1 ps-1"
			role="region"
			tabindex="0"
			aria-label={m['features.conversation.list.activity.heatmap_aria']()}
		>
			{#each monthGroups as group (group.monthKey)}
				{@const weekGrid = buildMonthWeekGrid(group.days)}
				<div class="flex shrink-0 flex-col gap-2">
					<div
						class="text-xs font-medium leading-none text-ink-subtle"
						id="activity-month-{group.monthKey}"
					>
						{group.label}
					</div>

					<ul
						class="m-0 grid min-w-0 list-none gap-1 p-0"
						style="grid-template-rows: repeat(7, minmax(0, auto)); grid-template-columns: repeat({weekGrid.numCols}, minmax(0, auto)); grid-auto-flow: column;"
						aria-labelledby="activity-month-{group.monthKey}"
					>
						{#each weekGrid.cells as cell, i (cell?.date ?? `${group.monthKey}-pad-${i}`)}
							{#if cell}
								{@const cellLabel = ariaLabel(cell)}
								<li class="size-4 shrink-0">
									<Tooltip.Root>
										<Tooltip.Trigger>
											<button
												type="button"
												class={cn(
													'size-4 shrink-0 rounded-chip transition-colors',
													'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
													dotClasses(cell)
												)}
												aria-label={cellLabel}
											></button>
										</Tooltip.Trigger>
										<Tooltip.Portal>
											<Tooltip.Content class="overlay-surface z-50 px-2 py-1 text-xs text-ink" sideOffset={6}>
												{cellLabel}
											</Tooltip.Content>
										</Tooltip.Portal>
									</Tooltip.Root>
								</li>
							{:else}
								<li class="size-4 shrink-0" aria-hidden="true"></li>
							{/if}
						{/each}
					</ul>
				</div>
			{/each}
		</div>
	{/if}
</div>
