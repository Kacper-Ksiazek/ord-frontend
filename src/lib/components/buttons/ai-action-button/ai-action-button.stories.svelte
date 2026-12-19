<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import { AiActionButton } from './index';

	const { Story } = defineMeta({
		title: 'Components/Buttons/AI action button',
		component: AiActionButton,
		tags: ['autodocs'],
		args: { status: 'default', disabled: false, onclick: fn() },
		argTypes: {
			status: { control: 'inline-radio', options: ['default', 'loading', 'success', 'failed'] },
			disabled: { control: 'boolean' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Generate' }));
		await expect(args.onclick).toHaveBeenCalledTimes(1);
	}}
/>

<Story name="Loading" args={{ status: 'loading' }} />

<Story
	name="Disabled"
	args={{ disabled: true }}
	play={async ({ canvas, userEvent, args }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Generate' }));
		await expect(args.onclick).not.toHaveBeenCalled();
	}}
/>

<Story name="Custom labels" args={{ labels: { default: 'Suggest topics' } }} />
