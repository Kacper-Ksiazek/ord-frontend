<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Clock } from 'lucide-svelte';
	import { expect, fn } from 'storybook/test';
	import { Pill } from '$lib/components/data-display';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import Skeleton from '$lib/components/utils/skeleton.svelte';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import { PATTERN_WORDS } from './patterns.fixtures';

	const { Story } = defineMeta({
		title: 'Patterns/States',
		tags: ['autodocs'],
		args: { onRetry: fn(), onCreate: fn() },
		parameters: {
			layout: 'padded',
			docs: {
				description: {
					component:
						'Loading, empty and error inside the **same panel** as the loaded list (`design/patterns/states/loading-empty-error-states.md`): skeleton rows that mirror the real row geometry, an information `StatusPanel` with a next-step CTA, an error `StatusPanel` with retry.'
				}
			}
		}
	});
</script>

{#snippet header(subtitle?: string)}
	<SectionHeader icon={Clock} level="h3" title="Review queue" {subtitle} />
{/snippet}

<Story name="Loaded">
	<div class="max-w-xl">
		<Panel gap="sm" aria-label="Review queue">
			{@render header('12 due today')}
			<ul class="flex flex-col divide-y divide-line-subtle">
				{#each PATTERN_WORDS.slice(0, 3) as word (word.id)}
					<li class="flex items-center gap-x-4 py-3">
						<div class="min-w-0 flex-1">
							<p class="truncate font-semibold text-ink">{word.term}</p>
							<p class="truncate text-sm text-ink-muted">{word.meaning}</p>
						</div>
						<Pill tone={word.tone}>{word.status}</Pill>
					</li>
				{/each}
			</ul>
		</Panel>
	</div>
</Story>

<Story name="Loading">
	<div class="max-w-xl">
		<Panel gap="sm" aria-label="Review queue" aria-busy="true">
			{@render header()}
			<ul class="flex flex-col divide-y divide-line-subtle" aria-hidden="true">
				{#each [0, 1, 2] as row (row)}
					<li class="flex items-center gap-x-4 py-3">
						<div class="flex min-w-0 flex-1 flex-col gap-2">
							<Skeleton class="h-4 w-32" />
							<Skeleton class="h-3.5 w-48 max-w-full" />
						</div>
						<Skeleton class="h-5 w-16 rounded-full" />
					</li>
				{/each}
			</ul>
		</Panel>
	</div>
</Story>

<Story
	name="Empty"
	play={async ({ canvas, userEvent, args }) => {
		args.onCreate.mockClear();
		await userEvent.click(canvas.getByRole('button', { name: 'Add words' }));
		await expect(args.onCreate).toHaveBeenCalledTimes(1);
	}}
>
	{#snippet template(args)}
		<div class="max-w-xl">
			<Panel gap="sm" aria-label="Review queue">
				{@render header('0 due today')}
				<StatusPanel
					variant="information"
					header="Nothing to review yet"
					description="Add a few words and they will show up here when they are due."
					primaryButton={{ label: 'Add words', onClick: args.onCreate }}
					class="py-8"
				/>
			</Panel>
		</div>
	{/snippet}
</Story>

<Story
	name="Error"
	play={async ({ canvas, userEvent, args }) => {
		args.onRetry.mockClear();
		await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
		await expect(args.onRetry).toHaveBeenCalledTimes(1);
	}}
>
	{#snippet template(args)}
		<div class="max-w-xl">
			<Panel gap="sm" aria-label="Review queue">
				{@render header()}
				<StatusPanel
					variant="error"
					header="We could not load your words"
					description="Check your connection and try again."
					primaryButton={{ label: 'Try again', onClick: args.onRetry }}
					class="py-8"
				/>
			</Panel>
		</div>
	{/snippet}
</Story>
