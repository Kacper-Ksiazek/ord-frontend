<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Clock } from 'lucide-svelte';
	import { SectionHeader } from '../section-header';
	import { Panel } from './index';

	const { Story } = defineMeta({
		title: 'Components/Layout/Panel',
		component: Panel,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { as: 'section', padding: 'md', gap: 'md', contrast: false },
		argTypes: {
			as: { control: 'inline-radio', options: ['section', 'div', 'article', 'aside'] },
			padding: { control: 'inline-radio', options: ['none', 'md', 'lg'] },
			gap: { control: 'inline-radio', options: ['sm', 'md'] },
			contrast: { control: 'boolean' }
		}
	});
</script>

<Story name="Playground">
	{#snippet template(args)}
		<Panel
			as={args.as}
			padding={args.padding}
			gap={args.gap}
			contrast={args.contrast}
			aria-label="Review"
		>
			<SectionHeader icon={Clock} title="Review" subtitle="12 due today" />
			<p class="text-sm text-ink-body">Panel content sits on one shell: border, surface, no shadow.</p>
		</Panel>
	{/snippet}
</Story>

<Story name="Variants">
	{#snippet template()}
		<div class="flex max-w-xl flex-col gap-4">
			<Panel aria-label="Default">
				<SectionHeader icon={Clock} title="Default" />
				<p class="text-sm text-ink-body">p-5, gap-4.</p>
			</Panel>
			<Panel padding="lg" gap="sm" aria-label="List panel">
				<SectionHeader icon={Clock} title="Wide, list gap" subtitle="p-5 sm:p-6, gap-3" />
				<ul class="flex flex-col divide-y divide-line-subtle text-sm text-ink">
					<li class="py-3">First row</li>
					<li class="py-3">Second row</li>
				</ul>
			</Panel>
			<Panel contrast aria-label="Contrast">
				<SectionHeader icon={Clock} title="Contrast" subtitle="Local dark class" />
				<p class="text-sm text-ink-body">Use at most one per screen.</p>
			</Panel>
		</div>
	{/snippet}
</Story>
