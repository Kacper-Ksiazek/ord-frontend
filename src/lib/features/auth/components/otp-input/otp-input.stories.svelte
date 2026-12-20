<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, fn } from 'storybook/test';
	import OtpInput from './otp-input.svelte';

	const { Story } = defineMeta({
		title: 'Features/Auth/OTP input',
		component: OtpInput,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { value: '', disabled: false, error: false, oncomplete: fn() },
		argTypes: {
			disabled: { control: 'boolean' },
			error: { control: 'boolean' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas, userEvent, args }) => {
		const first = canvas.getByRole('textbox', { name: 'Digit 1 of 6' });

		// Typing advances focus to the next digit.
		await userEvent.click(first);
		await userEvent.keyboard('12');
		await expect(canvas.getByRole('textbox', { name: 'Digit 3 of 6' })).toHaveFocus();

		// Backspace on an empty digit clears and moves back.
		await userEvent.keyboard('{Backspace}');
		await expect(canvas.getByRole('textbox', { name: 'Digit 2 of 6' })).toHaveFocus();
		await expect(canvas.getByRole('textbox', { name: 'Digit 2 of 6' })).toHaveValue('');

		// Pasting a code fills every digit and Enter completes it.
		await userEvent.click(first);
		await userEvent.paste('987654');
		await expect(canvas.getByRole('textbox', { name: 'Digit 6 of 6' })).toHaveValue('4');
		await userEvent.keyboard('{Enter}');
		await expect(args.oncomplete).toHaveBeenCalledWith('987654');
	}}
>
	{#snippet template(args)}
		<OtpInput {...args} />
	{/snippet}
</Story>

<Story name="States">
	{#snippet template()}
		<div class="flex max-w-sm flex-col gap-6">
			<OtpInput />
			<OtpInput value="123456" />
			<div class="flex flex-col gap-2">
				<OtpInput value="123456" error ariaDescribedBy="otp-story-error" />
				<p id="otp-story-error" class="text-center text-sm text-danger">
					Invalid code. Please try again.
				</p>
			</div>
			<OtpInput value="123" disabled />
		</div>
	{/snippet}
</Story>
