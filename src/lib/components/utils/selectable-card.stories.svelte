<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import SelectableCard from './selectable-card.svelte';

	const { Story } = defineMeta({
		title: 'Components/Layout/Selectable card',
		component: SelectableCard,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			isSelected: false,
			disabled: false,
			locked: false,
			onclick: fn(),
			class: 'w-56 gap-1 p-4'
		},
		argTypes: {
			isSelected: { control: 'boolean' },
			disabled: { control: 'boolean' },
			locked: { control: 'boolean' }
		}
	});

	function cardProps(args: { onclick: () => void; class?: string }) {
		return { onclick: args.onclick, class: args.class };
	}
</script>

{#snippet label(title: string, hint: string)}
	<span class="text-sm font-medium">{title}</span>
	<span class="caption">{hint}</span>
{/snippet}

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		const card = canvas.getByRole('button', { name: /Casual/ });

		await userEvent.click(card);
		await expect(args.onclick).toHaveBeenCalledTimes(1);

		card.focus();
		await userEvent.keyboard('{Enter}');
		await expect(args.onclick).toHaveBeenCalledTimes(2);
	}}
>
	{#snippet template(args)}
		<SelectableCard {...cardProps(args)}>
			{@render label('Casual', 'Relaxed everyday talk')}
		</SelectableCard>
	{/snippet}
</Story>

<Story
	name="States"
	play={async ({ canvas, userEvent, args }) => {
		await expect(canvas.getByRole('button', { name: /Selected/ })).toHaveAttribute(
			'aria-pressed',
			'true'
		);

		await userEvent.click(canvas.getByRole('button', { name: /Disabled/ }));
		await expect(args.onclick).not.toHaveBeenCalled();
	}}
>
	{#snippet template(args)}
		<div class="flex flex-wrap gap-3">
			<SelectableCard {...cardProps(args)}
				>{@render label('Default', 'Click to select')}</SelectableCard
			>
			<SelectableCard {...cardProps(args)} isSelected
				>{@render label('Selected', 'Current choice')}</SelectableCard
			>
			<SelectableCard {...cardProps(args)} disabled
				>{@render label('Disabled', 'Unavailable')}</SelectableCard
			>
			<SelectableCard {...cardProps(args)} disabled locked
				>{@render label('Locked', 'Upgrade to unlock')}</SelectableCard
			>
		</div>
	{/snippet}
</Story>
