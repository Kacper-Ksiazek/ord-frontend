<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { BookOpen, MessageSquare, Plus } from 'lucide-svelte';
	import { expect } from 'storybook/test';
	import { Button } from '$lib/components/buttons/button';
	import { PageHeader } from './index';

	const { Story } = defineMeta({
		title: 'Components/Layout/Page Header',
		component: PageHeader,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { icon: BookOpen, title: 'Words', subtitle: '128 words saved', headingLevel: 1 },
		argTypes: {
			headingLevel: { control: 'inline-radio', options: [1, 2] },
			title: { control: 'text' },
			subtitle: { control: 'text' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('heading', { level: 1, name: 'Words' })).toBeInTheDocument();
		await expect(canvas.getByText('128 words saved')).toBeInTheDocument();
	}}
/>

<Story
	name="Variants"
	play={async ({ canvas }) => {
		await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(4);
		await expect(canvas.getByRole('button', { name: 'New conversation' })).toBeInTheDocument();
	}}
>
	{#snippet template()}
		<div class="flex max-w-3xl flex-col gap-8">
			<PageHeader icon={BookOpen} title="With icon" subtitle="128 words saved" />
			<PageHeader title="No icon" subtitle="128 words saved" />
			<PageHeader icon={MessageSquare} title="With actions" subtitle="4 conversations">
				{#snippet actions()}
					<Button>
						<Plus class="size-4" aria-hidden="true" />
						New conversation
					</Button>
				{/snippet}
			</PageHeader>
			<PageHeader
				icon={BookOpen}
				title="A very long page title that has to wrap instead of overflowing the narrow column it lives in"
				subtitle="Long titles wrap and the icon tile keeps its size"
			/>
		</div>
	{/snippet}
</Story>
