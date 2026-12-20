<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { BookOpen, Flame, Sparkles } from 'lucide-svelte';
	import { expect, screen, userEvent, waitFor } from 'storybook/test';
	import { DropdownSelect } from './index';

	const levelOptions = [
		{ label: 'All levels', value: null as string | null },
		{ label: 'Beginner', value: 'beginner' },
		{ label: 'Intermediate', value: 'intermediate' },
		{ label: 'Advanced', value: 'advanced' }
	];

	const iconOptions = [
		{ label: 'Reading', value: 'reading', icon: BookOpen },
		{ label: 'Streaks', value: 'streaks', icon: Flame },
		{ label: 'AI practice', value: 'ai', icon: Sparkles }
	];

	const { Story } = defineMeta({
		title: 'Components/Forms/Dropdown select',
		component: DropdownSelect,
		tags: ['autodocs'],
		args: {
			value: null as string | null,
			options: levelOptions,
			ariaLabel: 'Level',
			dataTestId: 'level-select'
		},
		argTypes: {
			buttonClass: { control: 'text' },
			dropdownClass: { control: 'text' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		const trigger = canvas.getByRole('button', { name: 'Level' });

		await expect(trigger).toHaveTextContent('All levels');
		await userEvent.click(trigger);

		await userEvent.click(await screen.findByRole('menuitem', { name: 'Advanced' }));
		await waitFor(() => expect(trigger).toHaveTextContent('Advanced'));
	}}
>
	{#snippet template(args)}
		<div class="w-64">
			<DropdownSelect {...args} />
		</div>
	{/snippet}
</Story>

<Story name="With icons">
	{#snippet template()}
		<div class="w-64">
			<DropdownSelect value="reading" options={iconOptions} ariaLabel="Practice mode" />
		</div>
	{/snippet}
</Story>

<Story
	name="Open menu"
	play={async ({ canvas }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Level' }));
		await expect(await screen.findAllByRole('menuitem')).toHaveLength(4);
		await userEvent.keyboard('{Escape}');
	}}
>
	{#snippet template()}
		<div class="w-64">
			<DropdownSelect value="intermediate" options={levelOptions} ariaLabel="Level" />
		</div>
	{/snippet}
</Story>
