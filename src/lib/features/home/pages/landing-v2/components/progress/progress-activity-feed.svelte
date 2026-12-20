<script lang="ts">
	import { E2E_TEST_IDS } from '$home/testing/test-ids';
	import { Activity, Award, CirclePlus, Gamepad2, GraduationCap } from 'lucide-svelte';
	import type { Component } from 'svelte';
	import { cn } from '$lib/utils/cn';
	import { getLocale } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages.js';
	import type { ActivityEvent } from '$home/types';
	import { describeActivityEvent } from './describe-activity-event';

	interface Props {
		events: ActivityEvent[];
		/** Set when the feed request failed, so an empty list is not mistaken for "no activity". */
		isError?: boolean;
		onRetry?: () => void;
	}

	let { events, isError = false, onRetry }: Props = $props();

	const KIND_ICON: Record<NonNullable<ActivityEvent['kind']>, Component<{ class?: string }>> = {
		GAME_COMPLETED: Gamepad2 as unknown as Component<{ class?: string }>,
		WORD_MASTERED: GraduationCap as unknown as Component<{ class?: string }>,
		WORD_ADDED: CirclePlus as unknown as Component<{ class?: string }>,
		ACHIEVEMENT_UNLOCKED: Award as unknown as Component<{ class?: string }>
	};

	const KIND_BUBBLE: Record<NonNullable<ActivityEvent['kind']>, string> = {
		GAME_COMPLETED: 'bg-accent-soft text-ink',
		WORD_MASTERED: 'bg-score-perfect-soft text-ink',
		WORD_ADDED: 'bg-highlight/70 text-ink',
		ACHIEVEMENT_UNLOCKED: 'bg-score-high-soft text-ink'
	};

	const timeFormat = $derived(
		new Intl.DateTimeFormat(getLocale(), {
			weekday: 'short',
			hour: '2-digit',
			minute: '2-digit'
		})
	);
</script>

<section
	class="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
	data-testid={E2E_TEST_IDS.landingV2.progress.activity}
>
	<header class="flex items-center gap-2">
		<Activity class="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<h3 class="text-base font-semibold tracking-tight text-ink">
			{m['features.home.landing-v2.progress.activity_title']()}
		</h3>
	</header>

	{#if isError}
		<div class="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-muted">
			<p>{m['features.home.landing-v2.progress.activity_error']()}</p>
			{#if onRetry}
				<button
					type="button"
					class="font-medium text-ink underline underline-offset-2"
					onclick={onRetry}
				>
					{m['features.home.landing-v2.progress.retry']()}
				</button>
			{/if}
		</div>
	{:else if events.length === 0}
		<p class="text-sm text-ink-muted">
			{m['features.home.landing-v2.progress.activity_empty']()}
		</p>
	{/if}

	<ol class="flex flex-col gap-3">
		{#each events as event (event.id)}
			{@const kind = event.kind ?? 'GAME_COMPLETED'}
			{@const Icon = KIND_ICON[kind]}
			{@const description = describeActivityEvent(event)}
			<li class="flex items-start gap-3">
				<span
					class={cn('flex size-8 shrink-0 items-center justify-center rounded-full', KIND_BUBBLE[kind])}
					aria-hidden="true"
				>
					<Icon class="size-4" />
				</span>
				<div class="min-w-0 flex-1">
					<p class="truncate text-sm font-medium text-ink">{description.title}</p>
					<p class="text-xs break-words text-ink-muted">
						{[description.detail, event.at ? timeFormat.format(new Date(event.at)) : '']
							.filter(Boolean)
							.join(' · ')}
					</p>
				</div>
				{#if (event.xp ?? 0) > 0}
					<span class="shrink-0 pt-0.5 text-sm font-semibold text-ink tabular-nums">
						+{event.xp} XP
					</span>
				{/if}
			</li>
		{/each}
	</ol>
</section>
