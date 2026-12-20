<script lang="ts">
	import { formatForDisplay, getHotkeyManager } from '@tanstack/svelte-hotkeys';
	import { cn } from '$lib/utils/cn';
	import type { HotkeyKbdProps } from './hotkey-kbd.types';

	let {
		hotkey,
		disabled = false,
		onActivate,
		class: className = '',
		hotkeyClass = ''
	}: HotkeyKbdProps = $props();

	const hotkeyDisplay = $derived(formatForDisplay(hotkey));

	$effect(() => {
		if (onActivate === undefined || typeof document === 'undefined') return;

		const handle = getHotkeyManager().register(
			hotkey,
			() => {
				onActivate();
			},
			{ enabled: !disabled }
		);

		return () => handle.unregister();
	});

	/** A lone symbol glyph (e.g. the Mac command key) is drawn larger; any longer label stays text-sized. */
	function isSingleSymbol(part: string) {
		return [...part].length === 1 && !/^[a-zA-Z0-9]$/.test(part);
	}
</script>

<kbd
	class={cn('inline-flex shrink-0 items-center justify-center gap-1', className)}
	aria-hidden="true"
	data-disabled={disabled || undefined}
>
	{#each hotkeyDisplay.split(' ') as part, index (index)}
		<span
			class={cn(
				hotkeyClass
					? hotkeyClass
					: cn(
							'h-5 min-w-5 px-1 rounded-chip flex items-center justify-center font-light leading-none whitespace-nowrap border border-current/50',
							'bg-accent-soft',
							disabled ? 'text-ink-muted' : 'text-ink'
						),
				isSingleSymbol(part) ? 'text-lg' : 'text-xs'
			)}>{part}</span
		>
	{/each}
</kbd>
