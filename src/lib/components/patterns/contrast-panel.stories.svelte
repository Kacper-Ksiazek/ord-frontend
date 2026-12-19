<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Trophy } from 'lucide-svelte';
	import { Pill, ProgressBar } from '$lib/components/data-display';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { PATTERN_SCORES } from './patterns.fixtures';

	const { Story } = defineMeta({
		title: 'Patterns/Contrast panel',
		tags: ['autodocs'],
		parameters: {
			layout: 'padded',
			docs: {
				description: {
					component:
						'The one contrast moment per screen: `<Panel contrast>` adds a local `dark` class, so the tokens re-scope and everything inside renders with the dark palette in **both** app themes. Switch the Theme toolbar to compare.'
				}
			}
		}
	});
</script>

<Story name="In a light page">
	<div class="flex max-w-2xl flex-col gap-4">
		<Panel aria-label="Regular panel">
			<p class="text-sm text-ink-muted">A regular panel for comparison.</p>
		</Panel>

		<Panel contrast gap="sm" aria-labelledby="last-session-title">
			<SectionHeader
				icon={Trophy}
				title="Last session"
				subtitle="Ordering coffee · 8 min"
				titleId="last-session-title"
			>
				{#snippet action()}
					<Pill tone="highlight">+45 XP</Pill>
				{/snippet}
			</SectionHeader>

			<ul class="flex flex-col divide-y divide-line-subtle">
				{#each PATTERN_SCORES as score (score.label)}
					<li class="flex items-center gap-x-4 py-3">
						<span class="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{score.label}</span>
						<Pill tone={score.tone}>{score.value}</Pill>
					</li>
				{/each}
			</ul>

			<ProgressBar label="Session completion" value={80} tone="score-high" size="sm" />
		</Panel>
	</div>
</Story>
