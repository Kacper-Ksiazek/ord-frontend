<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import { Plus } from 'lucide-svelte';
	import { Button } from './index';

	const { Story } = defineMeta({
		title: 'Components/Buttons/Button',
		component: Button,
		tags: ['autodocs'],
		args: { type: 'FILLED', variant: 'PRIMARY', disabled: false, onClick: fn() },
		argTypes: {
			type: { control: 'inline-radio', options: ['FILLED', 'OUTLINED'] },
			variant: { control: 'inline-radio', options: ['PRIMARY', 'TEXT', 'DELETE'] },
			disabled: { control: 'boolean' },
			href: { control: 'text' }
		}
	});

	const roles = [
		{ name: 'Primary', type: 'FILLED', variant: 'PRIMARY' },
		{ name: 'Secondary', type: 'OUTLINED', variant: 'TEXT' },
		{ name: 'Subtle', type: 'FILLED', variant: 'TEXT' },
		{ name: 'Destructive', type: 'OUTLINED', variant: 'DELETE' },
		{ name: 'Destructive (confirm)', type: 'FILLED', variant: 'DELETE' }
	] as const;
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Add word' }));
		await expect(args.onClick).toHaveBeenCalledTimes(1);
	}}
>
	{#snippet template(args)}
		<Button
			type={args.type}
			variant={args.variant}
			disabled={args.disabled}
			href={args.href}
			onClick={args.onClick}
		>
			<Plus class="size-4" aria-hidden="true" />
			Add word
		</Button>
	{/snippet}
</Story>

<Story
	name="Toggle"
	play={async ({ canvas, userEvent }) => {
		const toggle = canvas.getByRole('button', { name: 'Bookmarked' });
		await expect(toggle).toHaveAttribute('aria-pressed', 'true');
		await userEvent.click(canvas.getByRole('button', { name: 'Archived' }));
	}}
>
	{#snippet template()}
		<div class="flex flex-wrap items-center gap-2">
			<Button type="OUTLINED" variant="TEXT" pressed={true}>Bookmarked</Button>
			<Button type="OUTLINED" variant="TEXT" pressed={false}>Archived</Button>
		</div>
	{/snippet}
</Story>

<Story name="Variants">
	{#snippet template()}
		<div class="flex flex-col gap-4">
			{#each roles as role (role.name)}
				<div class="flex flex-wrap items-center gap-2">
					<span class="w-44 text-sm text-ink-body">{role.name}</span>
					<Button type={role.type} variant={role.variant}>
						<Plus class="size-4" aria-hidden="true" />
						Label
					</Button>
					<Button type={role.type} variant={role.variant} disabled>Disabled</Button>
				</div>
			{/each}
		</div>
	{/snippet}
</Story>

<Story name="Disabled primary">
	{#snippet template()}
		<div class="flex flex-wrap items-center gap-2">
			<Button type="FILLED" variant="PRIMARY" hotkey="Mod+ArrowRight">Next</Button>
			<Button type="FILLED" variant="PRIMARY" hotkey="Mod+ArrowRight" disabled>Next</Button>
		</div>
	{/snippet}
</Story>

<Story
	name="As link"
	play={async ({ canvas, userEvent, args }) => {
		await expect(canvas.getByRole('link', { name: 'Open words' })).toHaveAttribute('href', '/words');

		await userEvent.click(canvas.getByRole('link', { name: 'Disabled link' }));
		await expect(args.onClick).not.toHaveBeenCalled();
	}}
>
	{#snippet template(args)}
		<div class="flex flex-wrap items-center gap-2">
			<Button href="/words">Open words</Button>
			<Button href="/words" type="OUTLINED" variant="TEXT">Secondary link</Button>
			<Button href="/words" type="OUTLINED" variant="TEXT" disabled onClick={args.onClick}
				>Disabled link</Button
			>
		</div>
	{/snippet}
</Story>
