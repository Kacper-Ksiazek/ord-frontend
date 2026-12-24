<script lang="ts">
	import { detectPlatform, normalizeRegisterableHotkey } from '@tanstack/svelte-hotkeys';
	import { cn } from '$lib/utils/cn';
	import { HotkeyKbd } from '$lib/components/keyboard/hotkey-kbd';
	import type { ButtonProps } from './button.types';
	import '$lib/components/forms/forms.css';
	import {
		buttonShapeClasses,
		getButtonHotkeyChipClasses,
		getButtonTextColorClasses,
		getButtonTypeVariantClasses,
		isQuietDisabled
	} from '$lib/styles/control-appearance';

	let {
		type = 'FILLED',
		variant = 'PRIMARY',
		disabled = false,
		class: className = '',
		onClick,
		ariaLabel,
		title,
		pressed,
		href,
		target,
		rel,
		hotkey,
		dataTestId,
		children
	}: ButtonProps = $props();

	let buttonEl: HTMLElement | undefined = $state();

	const ariaKeyShortcuts = $derived(
		hotkey !== undefined ? normalizeRegisterableHotkey(hotkey, detectPlatform()) : undefined
	);

	function handleLinkClick(event: MouseEvent) {
		if (disabled) {
			event.preventDefault();

			return;
		}

		onClick?.(event);
	}

	function handleHotkeyActivate() {
		if (disabled) {
			return;
		}

		buttonEl?.click();
	}

	const baseClasses = $derived.by(() =>
		cn(
			buttonShapeClasses,
			'inline-flex items-center gap-1 px-4 whitespace-nowrap',
			'form-input-text',
			disabled && 'cursor-not-allowed',
			disabled && !isQuietDisabled(type, variant, disabled) && 'opacity-50',
			!disabled && 'cursor-pointer'
		)
	);

	const typeVariantClasses = $derived(getButtonTypeVariantClasses(type, variant, disabled));
	const textColorClasses = $derived(getButtonTextColorClasses(type, variant, disabled));
	/** Selected toggle: `border-ink` + accent-soft fill, same selection language as the cards. */
	const pressedClasses = $derived(pressed && type === 'OUTLINED' ? 'border-ink bg-accent-soft' : '');
	const resolvedRel = $derived(rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined));
	const hotkeyChipClasses = $derived(getButtonHotkeyChipClasses(type, variant, disabled));
</script>

{#snippet content()}
	<span class="flex min-h-0 grow items-center justify-center gap-2 self-stretch text-center">
		{@render children()}
	</span>

	{#if hotkey !== undefined}
		<HotkeyKbd
			{hotkey}
			{disabled}
			onActivate={handleHotkeyActivate}
			class="ml-2 max-sm:hidden"
			hotkeyClass={hotkeyChipClasses}
		/>
	{/if}
{/snippet}

{#if href !== undefined}
	<!--
		A disabled link is not navigable: no `href`, `role="link"` keeps the semantics, and it stays
		out of the tab order. Clicks are swallowed so `onClick` never fires.
	-->
	<a
		bind:this={buttonEl}
		data-testid={dataTestId}
		href={disabled ? undefined : href}
		role={disabled ? 'link' : undefined}
		tabindex={disabled ? -1 : undefined}
		{target}
		rel={resolvedRel}
		aria-label={ariaLabel}
		aria-disabled={disabled ? 'true' : undefined}
		aria-keyshortcuts={ariaKeyShortcuts}
		{title}
		class={cn(baseClasses, typeVariantClasses, textColorClasses, className)}
		onclick={handleLinkClick}
	>
		{@render content()}
	</a>
{:else}
	<button
		bind:this={buttonEl}
		data-testid={dataTestId}
		{disabled}
		type="button"
		aria-label={ariaLabel}
		aria-pressed={pressed}
		aria-keyshortcuts={ariaKeyShortcuts}
		{title}
		class={cn(baseClasses, typeVariantClasses, pressedClasses, textColorClasses, className)}
		onclick={onClick}
	>
		{@render content()}
	</button>
{/if}
