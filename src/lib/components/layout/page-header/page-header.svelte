<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { PageHeaderProps } from './page-header.types';

	let {
		title,
		subtitle,
		icon: Icon,
		actions,
		headingLevel = 1,
		headingTestId,
		class: className = ''
	}: PageHeaderProps = $props();
</script>

<header class={cn('flex flex-wrap items-center justify-between gap-x-4 gap-y-3', className)}>
	<div class="flex min-w-0 items-center gap-3">
		{#if Icon}
			<div
				class="hidden size-12 shrink-0 items-center justify-center rounded-control bg-accent-soft text-ink sm:flex"
				aria-hidden="true"
			>
				<Icon class="size-5 shrink-0" />
			</div>
		{/if}

		<div class="min-w-0">
			<svelte:element
				this={headingLevel === 1 ? 'h1' : 'h2'}
				class="heading-3"
				data-testid={headingTestId}
			>
				{title}
			</svelte:element>
			{#if subtitle}
				<p class="text-sm text-ink-muted tabular-nums">{subtitle}</p>
			{/if}
		</div>
	</div>

	{#if actions}
		<div class="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
			{@render actions()}
		</div>
	{/if}
</header>
