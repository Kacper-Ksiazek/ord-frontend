<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Home, Plus, Search } from 'lucide-svelte';
	import { expect } from 'storybook/test';
	import { Button } from '$lib/components/buttons/button';
	import { DropdownSelect } from '$lib/components/forms/dropdown-select';
	import { Input } from '$lib/components/forms/input';
	import { Breadcrumb } from '$lib/components/navigation/breadcrumb';
	import { Tabs } from '$lib/components/navigation/tabs';
	import { PATTERN_LEVEL_OPTIONS, PATTERN_VIEW_TABS, PATTERN_WORDS } from './patterns.fixtures';

	const { Story } = defineMeta({
		title: 'Patterns/Page header',
		tags: ['autodocs'],
		parameters: {
			layout: 'padded',
			docs: {
				description: {
					component:
						'Compact, left-aligned header for every screen except home (`design/patterns/page-and-section-layout.md`): optional breadcrumb, `heading-3` title with a count subtitle, at most one primary pill action, optional `Tabs` view switch, then one toolbar row.'
				}
			}
		}
	});

	const nestedCrumbs = [
		{ label: 'Home', icon: Home, href: '/' },
		{ label: 'Words', href: '/words' },
		{ label: 'Ephemeral' }
	];
</script>

<Story name="Top-level section">
	<header class="flex max-w-4xl flex-col gap-4">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div class="min-w-0">
				<h1 class="heading-3">Conversations</h1>
				<p class="text-sm text-ink-muted tabular-nums">24 conversations</p>
			</div>
			<Button variant="PRIMARY">
				<Plus class="size-4 shrink-0" aria-hidden="true" />
				New conversation
			</Button>
		</div>
	</header>
	<ul class="flex max-w-4xl flex-col divide-y divide-line-subtle">
		{#each PATTERN_WORDS.slice(0, 3) as word (word.id)}
			<li class="py-3">
				<p class="truncate font-semibold text-ink">{word.term}</p>
				<p class="truncate text-sm text-ink-muted">{word.meaning}</p>
			</li>
		{/each}
	</ul>
</Story>

<Story name="Nested item">
	<header class="flex max-w-4xl flex-col gap-4">
		<Breadcrumb crumbs={nestedCrumbs} />
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div class="min-w-0">
				<h1 class="heading-3">ephemeral</h1>
				<p class="text-sm text-ink-muted tabular-nums">Added 3 days ago · 67% correct</p>
			</div>
			<Button variant="PRIMARY">Practice word</Button>
		</div>
	</header>
	<ul class="flex max-w-4xl flex-col divide-y divide-line-subtle">
		{#each PATTERN_WORDS.slice(0, 3) as word (word.id)}
			<li class="py-3">
				<p class="truncate font-semibold text-ink">{word.term}</p>
				<p class="truncate text-sm text-ink-muted">{word.meaning}</p>
			</li>
		{/each}
	</ul>
</Story>

<Story
	name="With toolbar"
	play={async ({ canvas, userEvent }) => {
		const all = canvas.getByRole('tab', { name: /All/ });
		const due = canvas.getByRole('tab', { name: /Due/ });

		await expect(all).toHaveAttribute('aria-selected', 'true');
		await userEvent.click(due);
		await expect(due).toHaveAttribute('aria-selected', 'true');

		await userEvent.type(canvas.getByRole('searchbox', { name: 'Search words' }), 'eph');
		await expect(canvas.getByRole('searchbox', { name: 'Search words' })).toHaveValue('eph');
	}}
>
	<header class="flex max-w-4xl flex-col gap-4">
		<Breadcrumb crumbs={[{ label: 'Home', icon: Home, href: '/' }, { label: 'Words' }]} />
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div class="min-w-0">
				<h1 class="heading-3">Words</h1>
				<p class="text-sm text-ink-muted tabular-nums">128 words · 12 due today</p>
			</div>
			<Button variant="PRIMARY">
				<Plus class="size-4 shrink-0" aria-hidden="true" />
				Add words
			</Button>
		</div>

		<Tabs tabs={PATTERN_VIEW_TABS} />

		<div class="flex flex-wrap gap-2 border-b border-line-subtle pb-4">
			<Input
				class="w-full sm:w-64"
				type="search"
				ariaLabel="Search words"
				placeholder="Search words"
				leftAdornment={Search}
			/>
			<DropdownSelect
				ariaLabel="Level"
				options={PATTERN_LEVEL_OPTIONS}
				value={null}
				buttonClass="w-44"
			/>
		</div>
	</header>
	<ul class="flex max-w-4xl flex-col divide-y divide-line-subtle">
		{#each PATTERN_WORDS.slice(0, 3) as word (word.id)}
			<li class="py-3">
				<p class="truncate font-semibold text-ink">{word.term}</p>
				<p class="truncate text-sm text-ink-muted">{word.meaning}</p>
			</li>
		{/each}
	</ul>
</Story>
