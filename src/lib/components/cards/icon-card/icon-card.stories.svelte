<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { BookOpen, Bookmark, Flame, Target } from 'lucide-svelte';
	import { expect, fn } from 'storybook/test';
	import { IconCard } from './index';
	import type { IconCardVariant } from './index';

	const { Story } = defineMeta({
		title: 'Components/Data Display/Icon card',
		component: IconCard,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			title: 'Total words',
			value: 128,
			variant: 'primary',
			isActive: true,
			disabled: false
		},
		argTypes: {
			variant: {
				control: 'select',
				options: ['primary', 'neutral', 'blue', 'green', 'red', 'purple', 'inactive']
			},
			isActive: { control: 'boolean' },
			disabled: { control: 'boolean' },
			onclick: { action: 'clicked' }
		}
	});

	const variants: IconCardVariant[] = [
		'primary',
		'neutral',
		'blue',
		'green',
		'red',
		'purple',
		'inactive'
	];
</script>

<Story name="Playground">
	{#snippet template(args)}
		<div class="flex w-56">
			<IconCard {...args}>
				{#snippet icon({ className })}
					<BookOpen class={className} aria-hidden="true" />
				{/snippet}
			</IconCard>
		</div>
	{/snippet}
</Story>

<Story name="Variants">
	{#snippet template()}
		<div class="grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
			{#each variants as variant (variant)}
				<IconCard title={variant} value={42} {variant}>
					{#snippet icon({ className })}
						<Bookmark class={className} aria-hidden="true" />
					{/snippet}
				</IconCard>
			{/each}
		</div>
	{/snippet}
</Story>

<Story
	name="Clickable filter"
	play={async ({ canvas, userEvent }) => {
		const card = canvas.getByRole('button', { name: /Streak/ });

		await expect(card).toHaveAttribute('aria-disabled', 'false');
		await userEvent.click(card);
		await userEvent.keyboard('{Enter}');
		await expect(canvas.getByRole('button', { name: /Disabled/ })).toHaveAttribute(
			'aria-disabled',
			'true'
		);
	}}
>
	{#snippet template()}
		{@const onclick = fn()}
		<div class="flex w-full max-w-xl gap-4">
			<IconCard title="Streak" value="12 days" variant="neutral" isActive={false} {onclick}>
				{#snippet icon({ className })}
					<Flame class={className} aria-hidden="true" />
				{/snippet}
			</IconCard>
			<IconCard title="Disabled" value={0} isActive={false} disabled {onclick}>
				{#snippet icon({ className })}
					<Target class={className} aria-hidden="true" />
				{/snippet}
			</IconCard>
		</div>
	{/snippet}
</Story>
