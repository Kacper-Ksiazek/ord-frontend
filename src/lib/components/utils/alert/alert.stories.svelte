<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { Alert } from './index';

	const { Story } = defineMeta({
		title: 'Components/Feedback/Alert',
		component: Alert,
		tags: ['autodocs'],
		parameters: { layout: 'padded' }
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('alert')).toHaveTextContent('Could not save the conversation.');
	}}
>
	{#snippet template()}
		<div class="max-w-md">
			<Alert>Could not save the conversation. Try again in a moment.</Alert>
		</div>
	{/snippet}
</Story>

<Story name="Lengths">
	{#snippet template()}
		<div class="flex max-w-md flex-col gap-3">
			<Alert>Invalid email or password.</Alert>
			<Alert>
				We could not reach the server while saving your changes. Your text is still in the form, so you
				can copy it before reloading the page.
			</Alert>
		</div>
	{/snippet}
</Story>
