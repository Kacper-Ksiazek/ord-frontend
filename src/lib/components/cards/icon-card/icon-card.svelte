<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { IconCardProps } from './icon-card.types';
	import { getVariantColors } from './icon-card.constants';

	let {
		title,
		value,
		class: customClass = '',
		variant = 'primary',
		isActive = true,
		disabled = false,
		icon,
		onclick,
		onkeydown,
		...restProps
	}: IconCardProps = $props();

	const colors = $derived(getVariantColors(variant, isActive));
	const isClickable = typeof onclick === 'function';

	function handleKeydown(e: KeyboardEvent & { currentTarget: EventTarget & HTMLDivElement }) {
		if (disabled) return;
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			// Trigger click handler when Enter or Space is pressed
			if (onclick && e.currentTarget) {
				const syntheticEvent = {
					...e,
					type: 'click',
					currentTarget: e.currentTarget
				} as unknown as MouseEvent & { currentTarget: EventTarget & HTMLDivElement };
				onclick(syntheticEvent);
			}
		}
		onkeydown?.(e);
	}

	function handleClick(e: MouseEvent & { currentTarget: EventTarget & HTMLDivElement }) {
		if (disabled) return;
		onclick?.(e);
	}
</script>

<div
	class={cn(
		'flex min-w-0 flex-1 flex-col gap-1 rounded-control border p-3 transition-colors',
		'focus:outline-none',
		colors.bg,
		colors.border,
		!isActive && !disabled && 'hover:bg-accent-soft',
		isActive && 'ring-0 focus:ring-0 focus-visible:ring-0',
		!isActive &&
			isClickable &&
			!disabled &&
			'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink/15',
		isClickable && 'cursor-pointer',
		disabled && 'opacity-50 cursor-not-allowed',
		customClass
	)}
	{...isClickable
		? {
				role: 'button',
				tabindex: disabled ? -1 : 0,
				'aria-disabled': disabled,
				onclick: handleClick,
				onkeydown: handleKeydown
			}
		: {}}
	{...restProps}
>
	<div class={cn('flex items-center gap-1.5 text-xs font-medium', colors.text)}>
		{@render icon({ className: cn('size-4 shrink-0 transition-colors', colors.icon) })}
		<span class="min-w-0 truncate">{title}</span>
	</div>
	<div class={cn('text-lg font-semibold tabular-nums', colors.valueText)}>{value}</div>
</div>
