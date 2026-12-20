<script lang="ts">
	import { onMount } from 'svelte';
	import type { OtpInputProps } from './otp-input.interface';
	import { E2E_TEST_IDS } from '$auth/testing/test-ids';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';

	let {
		value = $bindable(''),
		onchange,
		oncomplete,
		disabled = false,
		error = false,
		ariaDescribedBy
	}: OtpInputProps = $props();

	const LENGTH = 6;
	let inputs: HTMLInputElement[] = [];
	let digits = $state<string[]>(Array(LENGTH).fill(''));

	$effect(() => {
		const valueArray = value.split('').slice(0, LENGTH);
		digits = [...valueArray, ...Array(LENGTH - valueArray.length).fill('')];
	});

	$effect(() => {
		const newValue = digits.join('');
		if (newValue !== value) {
			value = newValue;
			onchange?.(newValue);
		}
	});

	onMount(() => {
		if (inputs[0] && !disabled) {
			inputs[0].focus();
		}
	});

	function handleInput(index: number, event: Event) {
		const target = event.target as HTMLInputElement;
		const inputValue = target.value;

		if (inputValue && !/^\d$/.test(inputValue)) {
			target.value = digits[index] || '';

			return;
		}

		digits[index] = inputValue;

		if (inputValue && index < LENGTH - 1) {
			inputs[index + 1]?.focus();
		}
	}

	function handleKeyDown(index: number, event: KeyboardEvent) {
		switch (true) {
			case event.key === 'Backspace':
				if (!digits[index] && index > 0) {
					event.preventDefault();
					digits[index - 1] = '';
					inputs[index - 1]?.focus();
				} else if (digits[index]) {
					digits[index] = '';
				}
				break;

			case event.key === 'ArrowLeft':
				if (index > 0) {
					event.preventDefault();
					inputs[index - 1]?.focus();
				}
				break;

			case event.key === 'ArrowRight':
				if (index < LENGTH - 1) {
					event.preventDefault();
					inputs[index + 1]?.focus();
				}
				break;

			case event.key === 'Enter': {
				const currentValue = digits.join('');
				if (currentValue.length === LENGTH) {
					oncomplete?.(currentValue);
				}
				break;
			}

			case /^\d$/.test(event.key):
				event.preventDefault();
				digits[index] = event.key;
				if (index < LENGTH - 1) {
					inputs[index + 1]?.focus();
				}
				break;
		}
	}

	function handlePaste(event: ClipboardEvent) {
		event.preventDefault();
		const pastedData = event.clipboardData?.getData('text') || '';
		const pastedDigits = pastedData.replace(/\D/g, '').slice(0, LENGTH).split('');

		if (pastedDigits.length > 0) {
			digits = [...pastedDigits, ...Array(LENGTH - pastedDigits.length).fill('')];
			const nextEmptyIndex = Math.min(pastedDigits.length, LENGTH - 1);
			inputs[nextEmptyIndex]?.focus();
		}
	}

	function handleFocus(event: FocusEvent) {
		const target = event.target as HTMLInputElement;
		target.select();
	}
</script>

<div
	class="flex justify-center gap-2"
	role="group"
	aria-label={m['auth.login.otp_group_label']()}
	aria-describedby={ariaDescribedBy}
	data-testid={E2E_TEST_IDS.login.otpInput}
>
	{#each digits as digit, index (index)}
		<input
			bind:this={inputs[index]}
			data-testid={E2E_TEST_IDS.login.otpDigit(index + 1)}
			type="text"
			inputmode="numeric"
			maxlength={1}
			value={digit}
			oninput={(e) => handleInput(index, e)}
			onkeydown={(e) => handleKeyDown(index, e)}
			onpaste={index === 0 ? handlePaste : undefined}
			onfocus={handleFocus}
			{disabled}
			class={cn(
				'h-14 w-12 min-w-0 flex-1 max-w-12 rounded-control border text-center text-2xl font-medium transition-colors',
				'text-ink focus-visible:outline-2 focus-visible:outline-offset-2',
				error
					? 'border-danger focus-visible:outline-danger'
					: 'border-line focus:border-ink focus-visible:outline-ink',
				disabled && 'cursor-not-allowed bg-accent-soft opacity-60',
				!disabled && (digit ? 'bg-surface' : 'bg-accent-soft'),
				digit && !error && 'border-ink/40'
			)}
			aria-label={m['auth.login.otp_digit_label']({ index: index + 1 })}
			aria-invalid={error ? true : undefined}
		/>
	{/each}
</div>
