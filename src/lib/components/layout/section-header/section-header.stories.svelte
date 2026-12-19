<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Clock, Play } from 'lucide-svelte';
	import { Button } from '$lib/components/buttons/button';
	import { SectionHeader } from './index';

	const { Story } = defineMeta({
		title: 'Components/Layout/Section Header',
		component: SectionHeader,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { icon: Clock, title: 'Review', subtitle: '12 due today', level: 'h3' },
		argTypes: {
			level: { control: 'inline-radio', options: ['h2', 'h3'] },
			title: { control: 'text' },
			subtitle: { control: 'text' }
		}
	});
</script>

<Story name="Playground" />
<Story name="Variants">
	{#snippet template()}
		<div class="flex max-w-xl flex-col gap-6">
			<SectionHeader icon={Clock} title="Title only" />
			<SectionHeader icon={Clock} title="With subtitle" subtitle="12 due today" />
			<SectionHeader icon={Clock} title="With action" subtitle="12 due today">
				{#snippet action()}
					<Button>
						<Play class="size-4" aria-hidden="true" />
						Start review
					</Button>
				{/snippet}
			</SectionHeader>
		</div>
	{/snippet}
</Story>
