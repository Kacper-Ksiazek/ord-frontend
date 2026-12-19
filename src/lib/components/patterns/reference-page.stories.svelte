<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Activity, Clock, Flame, Home, Plus, Target, Trophy, Zap } from 'lucide-svelte';
	import { expect } from 'storybook/test';
	import { Button } from '$lib/components/buttons/button';
	import { Pill, ProgressBar } from '$lib/components/data-display';
	import { Breadcrumb } from '$lib/components/navigation/breadcrumb';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import {
		PATTERN_ACTIVITY,
		PATTERN_GOALS,
		PATTERN_SCORES,
		PATTERN_WORDS
	} from './patterns.fixtures';

	const { Story } = defineMeta({
		title: 'Patterns/Reference page',
		tags: ['autodocs'],
		parameters: {
			layout: 'fullscreen',
			docs: {
				description: {
					component:
						'The visual target for app screens (not the home hero): page header, then a metrics strip, a panel with a list beside a side column of goals and activity, and one contrast panel. `gap-8` between blocks, `gap-4` between panels. Phase-5 screen migrations should look like this.'
				}
			}
		}
	});
</script>

<Story
	name="Default"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('heading', { level: 1, name: 'Practice' })).toBeVisible();
		await expect(canvas.getByRole('region', { name: 'Review queue' })).toBeVisible();
		await expect(canvas.getAllByRole('progressbar').length).toBeGreaterThan(1);
	}}
>
	<PageContentContainer layout="wide">
		<ContentCard>
			<div class="flex flex-col gap-8">
				<!-- Page header -->
				<header class="flex flex-col gap-4">
					<Breadcrumb crumbs={[{ label: 'Home', icon: Home, href: '/' }, { label: 'Practice' }]} />
					<div class="flex flex-wrap items-center justify-between gap-4">
						<div class="min-w-0">
							<h1 class="heading-3">Practice</h1>
							<p class="text-sm text-ink-muted tabular-nums">12 words due · week 48</p>
						</div>
						<Button variant="PRIMARY">
							<Plus class="size-4 shrink-0" aria-hidden="true" />
							New session
						</Button>
					</div>
				</header>

				<!-- Metrics strip -->
				<section
					class="grid grid-cols-1 divide-y divide-line-subtle rounded-card border border-line bg-surface md:grid-cols-2 md:divide-x md:divide-y-0"
					aria-label="Your progress"
				>
					<div class="flex flex-col gap-4 p-5">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<h2 class="text-xl font-semibold tracking-tight text-ink tabular-nums">Level 12</h2>
							<Pill tone="highlight" icon={Zap} class="font-semibold">+45 XP today</Pill>
						</div>
						<div class="flex flex-col gap-2">
							<ProgressBar label="Progress to level 13" value={640} max={1000} />
							<div
								class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-ink-muted tabular-nums"
							>
								<span>640 / 1,000 XP to level 13</span>
								<span>12,480 XP total</span>
							</div>
						</div>
					</div>
					<div class="flex flex-col gap-4 p-5">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<h2
								class="flex items-center gap-1.5 text-xl font-semibold tracking-tight text-ink tabular-nums"
							>
								<Flame class="size-5 text-accent" aria-hidden="true" />
								9-day streak
							</h2>
							<span class="text-xs text-ink-muted tabular-nums">Best: 21 days</span>
						</div>
						<p class="text-sm text-ink-muted">Practice today to keep it going.</p>
					</div>
				</section>

				<!-- Main grid: list panel + side column -->
				<div class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
					<Panel gap="sm" aria-labelledby="ref-review-title" class="min-w-0 self-start">
						<SectionHeader
							icon={Clock}
							title="Review queue"
							subtitle="12 due today"
							titleId="ref-review-title"
						>
							{#snippet action()}
								<Button variant="PRIMARY">Start review</Button>
							{/snippet}
						</SectionHeader>

						<ul class="flex flex-col divide-y divide-line-subtle">
							{#each PATTERN_WORDS as word (word.id)}
								<li class="flex items-center gap-x-4 py-3">
									<div class="min-w-0 flex-1">
										<p class="truncate font-semibold text-ink">{word.term}</p>
										<p class="truncate text-sm text-ink-muted">{word.meaning}</p>
									</div>
									<span class="caption hidden tabular-nums sm:inline">{word.meta}</span>
									<Pill tone={word.tone}>{word.status}</Pill>
								</li>
							{/each}
						</ul>
					</Panel>

					<div class="flex min-w-0 flex-col gap-4">
						<Panel gap="sm" aria-labelledby="ref-goals-title">
							<SectionHeader icon={Target} level="h3" title="Today's goals" titleId="ref-goals-title" />
							<ul class="flex flex-col gap-4">
								{#each PATTERN_GOALS as goal (goal.id)}
									<li class="flex flex-col gap-2">
										<div class="flex items-baseline justify-between gap-3">
											<span class="min-w-0 truncate text-sm font-medium text-ink">{goal.label}</span>
											<span class="caption tabular-nums">{goal.value}/{goal.max}</span>
										</div>
										<ProgressBar
											label={goal.label}
											value={goal.value}
											max={goal.max}
											tone={goal.tone}
											size="sm"
										/>
									</li>
								{/each}
							</ul>
						</Panel>

						<Panel gap="sm" aria-labelledby="ref-activity-title">
							<SectionHeader
								icon={Activity}
								level="h3"
								title="Recent activity"
								titleId="ref-activity-title"
							/>
							<ol class="flex flex-col gap-3">
								{#each PATTERN_ACTIVITY as event (event.id)}
									<li class="flex items-start gap-3">
										<span
											class="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-ink"
											aria-hidden="true"
										>
											<event.icon class="size-4" />
										</span>
										<div class="min-w-0 flex-1">
											<p class="truncate text-sm font-medium text-ink">{event.title}</p>
											<p class="caption">{event.detail} · {event.when}</p>
										</div>
										{#if event.xp > 0}
											<span class="shrink-0 pt-0.5 text-sm font-semibold text-ink tabular-nums">
												+{event.xp} XP
											</span>
										{/if}
									</li>
								{/each}
							</ol>
						</Panel>
					</div>
				</div>

				<!-- The one contrast moment -->
				<Panel contrast gap="sm" aria-labelledby="ref-last-session-title">
					<SectionHeader
						icon={Trophy}
						title="Last session"
						subtitle="Ordering coffee · 8 min"
						titleId="ref-last-session-title"
					>
						{#snippet action()}
							<Pill tone="highlight">+45 XP</Pill>
						{/snippet}
					</SectionHeader>
					<ul
						class="grid grid-cols-1 divide-y divide-line-subtle sm:grid-cols-3 sm:divide-x sm:divide-y-0"
					>
						{#each PATTERN_SCORES as score (score.label)}
							<li class="flex items-center justify-between gap-3 py-3 sm:px-4 sm:first:pl-0 sm:last:pr-0">
								<span class="min-w-0 truncate text-sm font-semibold text-ink">{score.label}</span>
								<Pill tone={score.tone}>{score.value}</Pill>
							</li>
						{/each}
					</ul>
				</Panel>
			</div>
		</ContentCard>
	</PageContentContainer>
</Story>
