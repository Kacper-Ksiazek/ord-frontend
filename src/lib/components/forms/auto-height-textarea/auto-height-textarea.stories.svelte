<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import { AutoHeightTextarea } from './index';

	const multiLine = 'Line one\nLine two\nLine three';

	const { Story } = defineMeta({
		title: 'Components/Forms/Auto height textarea',
		component: AutoHeightTextarea,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			placeholder: 'Write a note',
			ariaLabel: 'Note',
			formField: true,
			disabled: false,
			variant: 'TEXT',
			minRows: 1,
			maxRows: 6,
			onInput: fn()
		},
		argTypes: {
			formField: { control: 'boolean' },
			disabled: { control: 'boolean' },
			variant: { control: 'inline-radio', options: ['TEXT', 'PRIMARY', 'DELETE'] },
			minRows: { control: { type: 'number', min: 1, max: 10 } },
			maxRows: { control: { type: 'number', min: 1, max: 20 } },
			maxLength: { control: 'number' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		const textarea = canvas.getByPlaceholderText('Write a note');
		const initialHeight = textarea.getBoundingClientRect().height;

		await userEvent.type(textarea, 'one{Enter}two{Enter}three');
		await expect(args.onInput).toHaveBeenCalled();
		await expect(textarea.getBoundingClientRect().height).toBeGreaterThan(initialHeight);
	}}
>
	{#snippet template(args)}
		<div class="max-w-md">
			<AutoHeightTextarea {...args} />
		</div>
	{/snippet}
</Story>

<Story name="States">
	{#snippet template()}
		<div class="flex max-w-md flex-col gap-3">
			<AutoHeightTextarea formField ariaLabel="Empty" placeholder="Empty" />
			<AutoHeightTextarea formField ariaLabel="Multi-line" value={multiLine} minRows={2} />
			<AutoHeightTextarea formField ariaLabel="Disabled" disabled value="Disabled" />
			<AutoHeightTextarea formField ariaLabel="Error" variant="DELETE" value="Error state" />
			<AutoHeightTextarea
				formField
				ariaLabel="Over limit"
				maxLength={10}
				value="Over the limit by far"
			/>
		</div>
	{/snippet}
</Story>

<Story name="Borderless (composer)">
	{#snippet template()}
		<div class="max-w-md rounded-control border border-line bg-surface p-1">
			<AutoHeightTextarea
				ariaLabel="Message"
				placeholder="Borderless inside a custom container"
				minRows={2}
			/>
		</div>
	{/snippet}
</Story>
