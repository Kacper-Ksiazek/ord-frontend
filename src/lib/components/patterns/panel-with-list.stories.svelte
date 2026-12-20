<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Clock } from 'lucide-svelte';
	import { expect } from 'storybook/test';
	import { Button } from '$lib/components/buttons/button';
	import { Pill } from '$lib/components/data-display';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { PATTERN_WORDS } from './patterns.fixtures';

	const { Story } = defineMeta({
		title: 'Patterns/Panel with list',
		tags: ['autodocs'],
		parameters: {
			layout: 'padded',
			docs: {
				description: {
					component:
						'`Panel` + `SectionHeader` (one action) + divided data rows: primary and secondary text on the left, `caption tabular-nums` meta and a `Pill` status on the right (`design/patterns/panels-and-section-headers.md`).'
				}
			}
		}
	});
</script>

<Story
	name="Default"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('heading', { name: 'Review queue', level: 2 })).toBeVisible();
		await expect(canvas.getAllByRole('listitem')).toHaveLength(PATTERN_WORDS.length);
	}}
>
	<div class="max-w-2xl">
		<Panel gap="sm" aria-labelledby="review-queue-title">
			<SectionHeader
				icon={Clock}
				title="Review queue"
				subtitle="12 due today"
				titleId="review-queue-title"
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
	</div>
</Story>

<Story name="Without action">
	<div class="max-w-2xl">
		<Panel gap="sm" aria-label="Recent words">
			<SectionHeader icon={Clock} level="h3" title="Recent words" />

			<ul class="flex flex-col divide-y divide-line-subtle">
				{#each PATTERN_WORDS.slice(0, 3) as word (word.id)}
					<li class="flex items-center gap-x-4 py-3">
						<div class="min-w-0 flex-1">
							<p class="truncate font-semibold text-ink">{word.term}</p>
							<p class="truncate text-sm text-ink-muted">{word.meta}</p>
						</div>
						<Pill tone={word.tone}>{word.status}</Pill>
					</li>
				{/each}
			</ul>
		</Panel>
	</div>
</Story>
