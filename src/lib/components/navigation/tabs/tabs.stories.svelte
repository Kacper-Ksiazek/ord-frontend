<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { BookOpen, Flame, Sparkles } from 'lucide-svelte';
	import { expect } from 'storybook/test';
	import { Tabs, getTabId, getTabPanelId } from './index';

	const tabs = [
		{ id: 'overview', label: 'Overview' },
		{ id: 'words', label: 'Words', count: 24 },
		{ id: 'mistakes', label: 'Mistakes', count: 3 },
		{ id: 'archive', label: 'Archive', disabled: true }
	];

	const iconTabs = [
		{ id: 'reading', label: 'Reading', icon: BookOpen },
		{ id: 'streaks', label: 'Streaks', icon: Flame },
		{ id: 'ai', label: 'AI practice', icon: Sparkles }
	];

	const { Story } = defineMeta({
		title: 'Components/Navigation/Tabs',
		component: Tabs,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { tabs, variant: 'underline', dataTestId: 'tabs' },
		argTypes: {
			variant: {
				control: 'inline-radio',
				options: ['underline', 'outlined'],
				description: '`underline` is the segmented pill control; `outlined` is separate pills.'
			},
			activeTab: { control: 'text' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent }) => {
		const overview = canvas.getByRole('tab', { name: 'Overview' });
		const words = canvas.getByRole('tab', { name: /Words/ });

		await expect(overview).toHaveAttribute('aria-selected', 'true');
		await userEvent.click(words);
		await expect(words).toHaveAttribute('aria-selected', 'true');
		await expect(overview).toHaveAttribute('aria-selected', 'false');

		await userEvent.click(canvas.getByRole('tab', { name: 'Archive' }));
		await expect(words).toHaveAttribute('aria-selected', 'true');

		// Roving tabindex + arrow keys; the disabled "Archive" tab is skipped.
		await expect(words).toHaveAttribute('tabindex', '0');
		await expect(overview).toHaveAttribute('tabindex', '-1');

		const mistakes = canvas.getByRole('tab', { name: /Mistakes/ });

		words.focus();
		await userEvent.keyboard('{ArrowRight}');
		await expect(mistakes).toHaveAttribute('aria-selected', 'true');
		await expect(mistakes).toHaveFocus();

		await userEvent.keyboard('{ArrowRight}');
		await expect(overview).toHaveAttribute('aria-selected', 'true');
		await expect(overview).toHaveFocus();

		await userEvent.keyboard('{End}');
		await expect(mistakes).toHaveAttribute('aria-selected', 'true');
		await userEvent.keyboard('{Home}');
		await expect(overview).toHaveAttribute('aria-selected', 'true');
	}}
/>

<Story name="Variants">
	{#snippet template()}
		<div class="flex flex-col gap-6">
			<div class="flex flex-col gap-2">
				<span class="caption">Segmented (variant="underline")</span>
				<Tabs {tabs} />
			</div>
			<div class="flex flex-col gap-2">
				<span class="caption">Separate pills (variant="outlined")</span>
				<Tabs {tabs} variant="outlined" />
			</div>
			<div class="flex flex-col gap-2">
				<span class="caption">With icons</span>
				<Tabs tabs={iconTabs} />
			</div>
		</div>
	{/snippet}
</Story>

<Story name="Narrow container">
	{#snippet template()}
		<div class="w-72">
			<Tabs {tabs} />
		</div>
	{/snippet}
</Story>

<Story
	name="With tabpanel"
	tags={['!visual']}
	play={async ({ canvas }) => {
		const tab = canvas.getByRole('tab', { name: 'Overview' });
		const panel = canvas.getByRole('tabpanel');

		await expect(tab).toHaveAttribute('aria-controls', panel.id);
		await expect(panel).toHaveAttribute('aria-labelledby', tab.id);
	}}
>
	{#snippet template()}
		<div class="flex flex-col gap-3">
			<Tabs {tabs} idPrefix="demo" activeTab="overview" />
			<div
				role="tabpanel"
				id={getTabPanelId('demo', 'overview')}
				aria-labelledby={getTabId('demo', 'overview')}
				class="text-sm text-ink-muted"
			>
				Overview content
			</div>
		</div>
	{/snippet}
</Story>
