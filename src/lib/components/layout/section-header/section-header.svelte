<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { SectionHeaderProps } from './section-header.types';

	let {
		icon: Icon,
		title,
		subtitle,
		level = 'h2',
		titleId,
		action,
		class: className = ''
	}: SectionHeaderProps = $props();
</script>

<div class={cn('flex flex-wrap items-center justify-between gap-3', className)}>
	<div class={cn('flex min-w-0 gap-2', subtitle ? 'items-start' : 'items-center')}>
		<Icon class={cn('size-5 shrink-0 text-ink-muted', subtitle && 'mt-0.5')} aria-hidden="true" />
		<div class="min-w-0">
			<svelte:element this={level} id={titleId} class="heading-6">{title}</svelte:element>
			{#if subtitle}
				<p class="text-sm text-ink-muted tabular-nums">{subtitle}</p>
			{/if}
		</div>
	</div>

	{#if action}
		<div class="shrink-0">
			{@render action()}
		</div>
	{/if}
</div>
