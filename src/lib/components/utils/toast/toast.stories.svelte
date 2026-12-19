<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, waitFor } from 'storybook/test';
	import { Button } from '$lib/components/buttons/button';
	import { toast, ToastContainer } from './index';
	import { toastStore } from './toast.store.svelte';

	const { Story } = defineMeta({
		title: 'Components/Feedback/Toast',
		component: ToastContainer,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		// The store is module state shared by every story, so empty it around each one.
		beforeEach: () => {
			toastStore.toasts = [];

			return () => {
				toastStore.toasts = [];
			};
		}
	});

	/** Resolves once the enter animation is done, so axe never reads a half-transparent toast. */
	async function settled(element: HTMLElement) {
		await waitFor(
			() => {
				const parts = [element, ...element.querySelectorAll('div, p')];

				expect(parts.every((part) => window.getComputedStyle(part).opacity === '1')).toBe(true);
			},
			{ timeout: 3000 }
		);
	}
</script>

<!-- `toast` and `ToastContainer` are the real provider and store; the buttons only trigger them. -->
<Story
	name="Playground"
	play={async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Success toast' }));

		const success = await canvas.findByRole('status');

		await expect(success).toHaveTextContent('Word saved');
		await settled(success);

		await userEvent.click(canvas.getByRole('button', { name: 'Error toast' }));
		await expect(await canvas.findByRole('alert')).toHaveTextContent('Could not save the word');

		await userEvent.click(canvas.getAllByRole('button', { name: 'Dismiss notification' })[0]);
		await waitFor(() => expect(canvas.queryByText('Word saved')).not.toBeInTheDocument(), {
			timeout: 3000
		});

		await settled(await canvas.findByRole('alert'));
	}}
>
	{#snippet template()}
		<div class="flex flex-wrap gap-2">
			<Button type="OUTLINED" onClick={() => toast.success('Word saved to your inbox.', 'Word saved')}>
				Success toast
			</Button>
			<Button
				type="OUTLINED"
				onClick={() => toast.error('Check your connection and try again.', 'Could not save the word')}
			>
				Error toast
			</Button>
		</div>
		<ToastContainer />
	{/snippet}
</Story>

<Story
	name="AI progress"
	play={async ({ canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Start AI task' }));

		const pending = await canvas.findByRole('status');

		await settled(pending);
		await expect(pending).toHaveTextContent('Thinking');

		// The same toast morphs into its outcome; it never becomes a second toast.
		await userEvent.click(canvas.getByRole('button', { name: 'Finish AI task' }));
		await waitFor(() => expect(canvas.getAllByRole('status')).toHaveLength(1));
		await expect(canvas.getByRole('status')).toHaveTextContent('Added 3 words');
		await settled(canvas.getByRole('status'));
	}}
>
	{#snippet template()}
		{@const task = { current: undefined as ReturnType<typeof toast.aiProgress> | undefined }}
		<div class="flex flex-wrap gap-2">
			<Button
				type="OUTLINED"
				onClick={() => (task.current = toast.aiProgress('Thinking…', 'Thinking'))}
			>
				Start AI task
			</Button>
			<Button
				type="OUTLINED"
				onClick={() => task.current?.success('Added 3 words to your inbox.', 'Added 3 words')}
			>
				Finish AI task
			</Button>
		</div>
		<ToastContainer />
	{/snippet}
</Story>
