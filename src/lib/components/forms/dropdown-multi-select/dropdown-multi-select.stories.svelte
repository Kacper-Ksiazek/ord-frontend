<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { BookOpen, Flame, Sparkles } from 'lucide-svelte';
	import { expect, screen, userEvent, waitFor } from 'storybook/test';
	import { DropdownMultiSelect } from './index';

	const topicOptions = [
		{ label: 'Travel', value: 'travel', icon: BookOpen },
		{ label: 'Work', value: 'work', icon: Flame },
		{ label: 'Small talk', value: 'small-talk', icon: Sparkles },
		{ label: 'Food', value: 'food' }
	];

	const { Story } = defineMeta({
		title: 'Components/Forms/Dropdown multi select',
		component: DropdownMultiSelect,
		tags: ['autodocs'],
		args: {
			values: [] as string[],
			options: topicOptions,
			placeholder: 'All topics',
			ariaLabel: 'Topics',
			dataTestId: 'topics-select'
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
		const trigger = canvas.getByRole('button', { name: 'Topics' });

		await expect(trigger).toHaveTextContent('All topics');
		await userEvent.click(trigger);

		await userEvent.click(await screen.findByRole('menuitem', { name: 'Travel' }));
		await waitFor(() => expect(trigger).toHaveTextContent('Travel'));

		await userEvent.click(screen.getByRole('menuitem', { name: 'Work' }));
		await waitFor(() => expect(trigger).toHaveTextContent('2 selected'));

		await userEvent.keyboard('{Escape}');
	}}
>
	{#snippet template(args)}
		<div class="w-64">
			<DropdownMultiSelect {...args} />
		</div>
	{/snippet}
</Story>

<Story name="Preselected">
	{#snippet template()}
		<div class="flex w-64 flex-col gap-3">
			<DropdownMultiSelect
				values={['travel']}
				options={topicOptions}
				placeholder="All topics"
				ariaLabel="One selected"
			/>
			<DropdownMultiSelect
				values={['travel', 'work', 'food']}
				options={topicOptions}
				placeholder="All topics"
				ariaLabel="Many selected"
			/>
		</div>
	{/snippet}
</Story>
