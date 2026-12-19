<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { ChevronRight } from 'lucide-svelte';
	import type { BreadcrumbProps } from './breadcrumb.types';

	let { crumbs, class: className = '' }: BreadcrumbProps = $props();
</script>

<nav aria-label="Breadcrumb" class={cn('flex items-center gap-1', className)}>
	{#each crumbs as crumb, i (crumb.label)}
		{@const isInteractive = crumb.onClick != null || crumb.href != null}

		{#if i > 0}
			<ChevronRight class="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
		{/if}

		{#if isInteractive && crumb.href}
			<a
				href={crumb.href}
				class="label flex cursor-pointer items-center gap-1.5 text-ink-muted transition-colors hover:text-ink"
			>
				{#if crumb.icon}
					{@const Icon = crumb.icon}
					<Icon class="size-4 shrink-0" aria-hidden="true" />
				{/if}
				{crumb.label}
			</a>
		{:else if isInteractive && crumb.onClick}
			<button
				type="button"
				onclick={crumb.onClick}
				class="label flex cursor-pointer items-center gap-1.5 text-ink-muted transition-colors hover:text-ink"
			>
				{#if crumb.icon}
					{@const Icon = crumb.icon}
					<Icon class="size-4 shrink-0" aria-hidden="true" />
				{/if}
				{crumb.label}
			</button>
		{:else}
			<span
				class="flex items-center gap-1.5 text-sm font-medium text-ink"
				aria-current={i === crumbs.length - 1 ? 'page' : undefined}
			>
				{#if crumb.icon}
					{@const Icon = crumb.icon}
					<Icon class="size-4 shrink-0" aria-hidden="true" />
				{/if}
				{crumb.label}
			</span>
		{/if}
	{/each}
</nav>
