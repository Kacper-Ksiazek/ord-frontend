<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Mail, Search } from 'lucide-svelte';
	import { expect, fn } from 'storybook/test';
	import { Input } from './index';

	const { Story } = defineMeta({
		title: 'Components/Forms/Input',
		component: Input,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			placeholder: 'Search words',
			ariaLabel: 'Search words',
			type: 'text',
			variant: 'TEXT',
			disabled: false,
			readonly: false,
			onInput: fn()
		},
		argTypes: {
			type: {
				control: 'select',
				options: ['text', 'email', 'password', 'number', 'tel', 'url', 'search']
			},
			variant: { control: 'inline-radio', options: ['TEXT', 'PRIMARY', 'DELETE'] },
			disabled: { control: 'boolean' },
			readonly: { control: 'boolean' },
			maxLength: { control: 'number' },
			hotkey: { control: 'text' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		const input = canvas.getByRole('textbox', { name: 'Search words' });

		await userEvent.type(input, 'ephemeral');
		await expect(input).toHaveValue('ephemeral');
		await expect(args.onInput).toHaveBeenCalled();
	}}
>
	{#snippet template(args)}
		<div class="max-w-sm">
			<Input {...args} leftAdornment={Search} />
		</div>
	{/snippet}
</Story>

<Story name="States">
	{#snippet template()}
		<div class="flex max-w-sm flex-col gap-3">
			<Input ariaLabel="Empty" placeholder="Empty" />
			<Input ariaLabel="Filled" value="ephemeral" />
			<Input ariaLabel="With icon" placeholder="Email" type="email" leftAdornment={Mail} />
			<Input ariaLabel="Disabled" value="Disabled" disabled />
			<Input ariaLabel="Read only" value="Read only" readonly />
			<Input ariaLabel="Error" value="Too many characters here" variant="DELETE" />
		</div>
	{/snippet}
</Story>

<Story
	name="Max length"
	play={async ({ canvas, userEvent }) => {
		const input = canvas.getByRole('textbox', { name: 'Title' });

		await userEvent.type(input, 'abcdef');
		await expect(input).toHaveAttribute('aria-invalid', 'true');
	}}
>
	{#snippet template()}
		<div class="max-w-sm">
			<Input ariaLabel="Title" placeholder="Up to 4 characters" maxLength={4} />
		</div>
	{/snippet}
</Story>

<Story name="With hotkey">
	{#snippet template()}
		<div class="max-w-sm">
			<Input
				ariaLabel="Quick search"
				placeholder="Press / to focus"
				leftAdornment={Search}
				hotkey="Mod+K"
			/>
		</div>
	{/snippet}
</Story>
