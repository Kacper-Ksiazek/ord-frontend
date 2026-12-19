<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { PanelProps } from './panel.types';

	let {
		as = 'section',
		padding = 'md',
		gap = 'md',
		contrast = false,
		class: className = '',
		dataTestId,
		children,
		...rest
	}: PanelProps = $props();
</script>

<!--
	Contrast panel: the local `dark` class re-scopes the theme tokens (they are `@theme inline`),
	so the block and everything inside renders with the dark palette in both app themes.
-->
<svelte:element
	this={as}
	{...rest}
	data-testid={dataTestId}
	class={cn(
		'flex flex-col rounded-card',
		padding === 'none' ? 'p-0' : 'p-5',
		gap === 'sm' ? 'gap-3' : 'gap-4',
		padding === 'lg' && 'sm:p-6',
		contrast ? 'dark border border-line bg-canvas text-ink' : 'border border-line bg-surface',
		className
	)}
>
	{@render children()}
</svelte:element>
