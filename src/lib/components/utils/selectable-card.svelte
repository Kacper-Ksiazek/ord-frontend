<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		class?: string;
		isSelected?: boolean;
		disabled?: boolean;
		/** Accessible name when visible label is not exposed to assistive tech. */
		ariaLabel?: string;
		onclick: () => void;
		children: Snippet;
	}

	const {
		class: customClass = '',
		onclick,
		isSelected,
		disabled = false,
		ariaLabel,
		children,
		...restProps
	}: Props = $props();

	function isFromNestedButton(target: EventTarget | null): boolean {
		if (!target || typeof (target as { closest?: (sel: string) => unknown }).closest !== 'function') {
			return false;
		}

		return Boolean((target as unknown as { closest: (sel: string) => unknown }).closest('button'));
	}
</script>

<!--
	Toggle-button card (`aria-pressed`): selected = `border-ink`, focus ring identical to Button and
	IconCard. Content alignment is up to the consumer; unavailable ("coming soon") options are not
	cards at all, see the forms-and-actions pattern.
-->
<div
	class={cn(
		'flex flex-col gap-1 rounded-control border border-line bg-surface p-4 text-left text-ink-muted transition-colors',
		'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink',
		!disabled && !isSelected && 'cursor-pointer hover:bg-accent-soft',
		isSelected && 'cursor-default border-ink text-ink',
		disabled && !isSelected && 'cursor-not-allowed opacity-50',
		customClass
	)}
	role="button"
	tabindex={disabled ? -1 : 0}
	aria-label={ariaLabel}
	aria-disabled={disabled}
	aria-pressed={isSelected}
	onclick={(e) => {
		if (disabled || isFromNestedButton(e.target)) return;
		onclick();
	}}
	onkeydown={(e) => {
		if (disabled) return;
		if (e.key === 'Enter' || e.key === ' ') {
			if (isFromNestedButton(e.target)) return;
			e.preventDefault();
			onclick();
		}
	}}
	{...restProps}
>
	{@render children()}
</div>
