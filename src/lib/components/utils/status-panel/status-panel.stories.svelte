<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import { StatusPanel } from './index';

	const { Story } = defineMeta({
		title: 'Components/Feedback/Status panel',
		component: StatusPanel,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			variant: 'error',
			code: 500,
			header: 'Something went wrong',
			description: 'We could not load your words. Check your connection and try again.',
			animateIn: false,
			primaryButton: { label: 'Try again', onClick: fn() }
		},
		argTypes: {
			variant: { control: 'inline-radio', options: ['error', 'information', 'success'] },
			animateIn: { control: 'boolean' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
		await expect(args.primaryButton?.onClick).toHaveBeenCalledTimes(1);
	}}
>
	{#snippet template(args)}
		<div class="flex min-h-80 w-full max-w-xl rounded-card border border-line bg-surface">
			<StatusPanel {...args} />
		</div>
	{/snippet}
</Story>

<Story name="Variants">
	{#snippet template()}
		<div class="grid max-w-4xl gap-4 md:grid-cols-3">
			<div class="flex rounded-card border border-line bg-surface">
				<StatusPanel
					variant="error"
					header="Could not load words"
					description="Check your connection and try again."
					primaryButton={{ label: 'Try again' }}
				/>
			</div>
			<div class="flex rounded-card border border-line bg-surface">
				<StatusPanel
					variant="information"
					header="No conversations yet"
					description="Start one to see your progress here."
					primaryButton={{ label: 'Start conversation' }}
					secondaryButton={{ label: 'Learn more' }}
				/>
			</div>
			<div class="flex rounded-card border border-line bg-surface">
				<StatusPanel
					variant="success"
					header="All caught up"
					description="No words are due for review today."
				/>
			</div>
		</div>
	{/snippet}
</Story>
