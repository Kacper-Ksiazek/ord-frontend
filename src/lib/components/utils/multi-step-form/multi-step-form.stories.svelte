<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn, waitFor } from 'storybook/test';
	import { MultiStepForm } from './index';

	const steps = [
		{ id: 'type', header: 'Choose a type' },
		{ id: 'tone', header: 'Pick a tone' },
		{ id: 'summary', header: 'Review and start' }
	];

	const { Story } = defineMeta({
		title: 'Components/Layout/Multi step form',
		component: MultiStepForm,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			steps,
			currentStep: 0,
			finalStepButtonText: 'Start',
			finalStepPending: false,
			dataTestIdPrefix: 'wizard',
			onStepChange: fn(),
			onFinalStepClick: fn()
		},
		argTypes: {
			currentStep: { control: { type: 'number', min: 0, max: 2 } },
			finalStepPending: { control: 'boolean' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		await expect(canvas.getByRole('heading', { name: 'Choose a type' })).toBeVisible();
		await expect(canvas.getByText('Step 1 of 3')).toBeVisible();

		await userEvent.click(canvas.getByTestId('wizard-next'));
		await waitFor(() => expect(canvas.getByRole('heading', { name: 'Pick a tone' })).toBeVisible());
		await expect(args.onStepChange).toHaveBeenLastCalledWith(1);

		await userEvent.click(canvas.getByTestId('wizard-previous'));
		await waitFor(() => expect(canvas.getByRole('heading', { name: 'Choose a type' })).toBeVisible());
	}}
>
	{#snippet template(args)}
		<div class="flex h-96 max-w-3xl flex-col">
			<MultiStepForm {...args}>
				{#snippet children(step)}
					<div class="rounded-card border border-line bg-surface p-5 text-sm text-ink-body">
						Content for step {step + 1}
					</div>
				{/snippet}
			</MultiStepForm>
		</div>
	{/snippet}
</Story>

<Story
	name="Last step"
	args={{ currentStep: 2 }}
	play={async ({ canvas, userEvent, args }) => {
		await userEvent.click(canvas.getByTestId('wizard-start'));
		await expect(args.onFinalStepClick).toHaveBeenCalledTimes(1);
	}}
>
	{#snippet template(args)}
		<div class="flex h-96 max-w-3xl flex-col">
			<MultiStepForm {...args}>
				{#snippet children(step)}
					<div class="rounded-card border border-line bg-surface p-5 text-sm text-ink-body">
						Content for step {step + 1}
					</div>
				{/snippet}
			</MultiStepForm>
		</div>
	{/snippet}
</Story>

<Story
	name="Blocked by validation"
	args={{ steps: [{ ...steps[0], validate: () => false }, ...steps.slice(1)] }}
>
	{#snippet template(args)}
		<div class="flex h-96 max-w-3xl flex-col">
			<MultiStepForm
				steps={args.steps}
				finalStepButtonText={args.finalStepButtonText}
				dataTestIdPrefix={args.dataTestIdPrefix}
			>
				<div class="rounded-card border border-line bg-surface p-5 text-sm text-ink-body">
					Next stays disabled until the step validates.
				</div>
			</MultiStepForm>
		</div>
	{/snippet}
</Story>
