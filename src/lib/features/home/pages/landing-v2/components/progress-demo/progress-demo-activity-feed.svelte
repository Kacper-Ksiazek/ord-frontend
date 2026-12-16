<script lang="ts">
	import { Activity, Award, CirclePlus, Gamepad2, GraduationCap } from 'lucide-svelte';
	import type { Component } from 'svelte';
	import { cn } from '$lib/utils/cn';
	import { getLocale } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages.js';
	import type { DemoActivityEvent, DemoActivityKind } from './progress-demo-data';

	interface Props {
		events: DemoActivityEvent[];
	}

	let { events }: Props = $props();

	const KIND_ICON: Record<DemoActivityKind, Component<{ class?: string }>> = {
		GAME_COMPLETED: Gamepad2 as unknown as Component<{ class?: string }>,
		WORD_MASTERED: GraduationCap as unknown as Component<{ class?: string }>,
		WORD_ADDED: CirclePlus as unknown as Component<{ class?: string }>,
		ACHIEVEMENT_UNLOCKED: Award as unknown as Component<{ class?: string }>
	};

	const KIND_BUBBLE: Record<DemoActivityKind, string> = {
		GAME_COMPLETED: 'bg-accent-soft text-ink',
		WORD_MASTERED: 'bg-score-perfect-soft text-ink',
		WORD_ADDED: 'bg-highlight/70 text-ink',
		ACHIEVEMENT_UNLOCKED: 'bg-score-high-soft text-ink'
	};

	const timeFormat = $derived(
		new Intl.DateTimeFormat(getLocale(), {
			weekday: 'short',
			hour: '2-digit',
			minute: '2-digit',
			timeZone: 'UTC'
		})
	);
</script>

<section class="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
	<header class="flex items-center gap-2">
		<Activity class="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<h3 class="text-base font-semibold tracking-tight text-ink">
			{m['features.home.landing-v2.progress.activity_title']()}
		</h3>
	</header>

	<ol class="flex flex-col gap-3">
		{#each events as event (event.id)}
			{@const Icon = KIND_ICON[event.kind]}
			<li class="flex items-start gap-3">
				<span
					class={cn(
						'flex size-8 shrink-0 items-center justify-center rounded-full',
						KIND_BUBBLE[event.kind]
					)}
					aria-hidden="true"
				>
					<Icon class="size-4" />
				</span>
				<div class="min-w-0 flex-1">
					<p class="truncate text-sm font-medium text-ink">{event.title}</p>
					<p class="text-xs text-ink-muted">
						{event.detail} · {timeFormat.format(new Date(event.at))}
					</p>
				</div>
				{#if event.xp > 0}
					<span class="shrink-0 pt-0.5 text-sm font-semibold text-ink tabular-nums">
						+{event.xp} XP
					</span>
				{/if}
			</li>
		{/each}
	</ol>
</section>
