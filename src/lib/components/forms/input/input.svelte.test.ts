import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import InputDebouncedClearHarness from './input-debounced-clear.harness.svelte';

describe('Input debounced bindable', () => {
	it('clears the visible value when the parent resets while the field is focused', async () => {
		render(InputDebouncedClearHarness, { value: '' });

		const input = page.getByTestId('debounced-input');

		await userEvent.fill(input, 'zzzznotfound999');
		await new Promise((resolve) => setTimeout(resolve, 350));

		expect(input.element()).toHaveValue('zzzznotfound999');

		await userEvent.click(page.getByTestId('clear-value'));

		await expect.element(input).toHaveValue('');
	});
});
