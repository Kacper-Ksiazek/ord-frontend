<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { TabsProps } from './tabs.types';

	let {
		tabs,
		activeTab = $bindable(),
		variant = 'underline',
		class: className = '',
		dataTestId
	}: TabsProps = $props();

	// Initialize activeTab if not provided
	$effect(() => {
		if (activeTab === undefined && tabs.length > 0) {
			activeTab = tabs[0].id;
		}
	});

	const currentActiveTab = $derived(activeTab ?? tabs[0]?.id);

	const TAB_BASE =
		'flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors';
</script>

{#snippet tabContent(tab: TabsProps['tabs'][number])}
	{#if tab.icon}
		<tab.icon class="size-4" aria-hidden="true" />
	{/if}
	<span>{tab.label}</span>
	{#if tab.count !== undefined && tab.count >= 0}
		<span class="text-xs tabular-nums">({tab.count})</span>
	{/if}
{/snippet}

{#if tabs.length > 1}
	{#if variant === 'underline'}
		<!-- Segmented pill control: one bordered track, the active tab is a solid ink pill. -->
		<div
			role="tablist"
			data-testid={dataTestId}
			class={cn('inline-flex gap-1 rounded-full border border-line bg-surface p-1', className)}
		>
			{#each tabs as tab (tab.id)}
				<button
					type="button"
					role="tab"
					aria-selected={currentActiveTab === tab.id}
					data-testid={dataTestId ? `${dataTestId}-tab-${tab.id}` : undefined}
					onclick={() => !tab.disabled && (activeTab = tab.id)}
					disabled={tab.disabled}
					class={cn(
						TAB_BASE,
						'px-4 py-1.5',
						tab.disabled
							? 'cursor-not-allowed text-ink-subtle opacity-50'
							: currentActiveTab === tab.id
								? 'bg-ink text-on-ink'
								: 'text-ink-muted hover:bg-accent-soft hover:text-ink'
					)}
				>
					{@render tabContent(tab)}
				</button>
			{/each}
		</div>
	{:else if variant === 'outlined'}
		<!-- Separate equal-width pills, each with its own border. -->
		<div role="tablist" data-testid={dataTestId} class={cn('flex gap-2', className)}>
			{#each tabs as tab (tab.id)}
				<button
					type="button"
					role="tab"
					aria-selected={currentActiveTab === tab.id}
					data-testid={dataTestId ? `${dataTestId}-tab-${tab.id}` : undefined}
					onclick={() => !tab.disabled && (activeTab = tab.id)}
					disabled={tab.disabled}
					class={cn(
						TAB_BASE,
						'flex-1 border px-4 py-2',
						tab.disabled
							? 'cursor-not-allowed border-line text-ink-subtle opacity-50'
							: currentActiveTab === tab.id
								? 'border-ink bg-accent-soft text-ink'
								: 'border-line bg-surface text-ink-muted hover:bg-accent-soft hover:text-ink'
					)}
				>
					{@render tabContent(tab)}
				</button>
			{/each}
		</div>
	{/if}
{/if}
