<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import { Trash2 } from 'lucide-svelte';
	import { IconButton } from './index';

	const { Story } = defineMeta({
		title: 'Components/Buttons/Icon Button',
		component: IconButton,
		tags: ['autodocs'],
		args: {
			icon: Trash2,
			ariaLabel: 'Delete word',
			type: 'OUTLINED',
			variant: 'TEXT',
			disabled: false,
			onClick: fn()
		},
		argTypes: {
			type: { control: 'inline-radio', options: ['FILLED', 'OUTLINED'] },
			variant: { control: 'inline-radio', options: ['PRIMARY', 'TEXT', 'DELETE'] },
			disabled: { control: 'boolean' },
			tooltip: { control: 'text' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Delete word' }));
		await expect(args.onClick).toHaveBeenCalledTimes(1);
	}}
/>
<Story
	name="Expanded state"
	tags={['!visual']}
	args={{ ariaLabel: 'More ideas', ariaExpanded: true, tooltip: 'More ideas' }}
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('button', { name: 'More ideas' })).toHaveAttribute(
			'aria-expanded',
			'true'
		);
	}}
/>
<Story name="Variants">
	{#snippet template()}
		<div class="flex flex-wrap items-center gap-2">
			<IconButton icon={Trash2} ariaLabel="Primary" type="FILLED" variant="PRIMARY" />
			<IconButton icon={Trash2} ariaLabel="Secondary" type="OUTLINED" variant="TEXT" />
			<IconButton icon={Trash2} ariaLabel="Subtle" type="FILLED" variant="TEXT" />
			<IconButton icon={Trash2} ariaLabel="Destructive" type="OUTLINED" variant="DELETE" />
			<IconButton icon={Trash2} ariaLabel="With tooltip" tooltip="Delete word" type="OUTLINED" />
			<IconButton icon={Trash2} ariaLabel="Disabled" type="OUTLINED" disabled />
		</div>
	{/snippet}
</Story>
