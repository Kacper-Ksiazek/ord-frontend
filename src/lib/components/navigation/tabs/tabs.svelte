<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { isMobile } from '$lib/utils/breakpoints.svelte';
	import type { TabsProps } from './tabs.types';
	import { getTabId, getTabPanelId } from './tab-ids';

	let {
		tabs,
		activeTab = $bindable(),
		variant = 'underline',
		class: className = '',
		dataTestId,
		idPrefix,
		ariaLabel,
		iconsOnlyOnNarrow = false
	}: TabsProps = $props();

	const iconsOnly = $derived(iconsOnlyOnNarrow && isMobile.current);

	// Initialize activeTab if not provided
	$effect(() => {
		if (activeTab === undefined && tabs.length > 0) {
			activeTab = tabs[0].id;
		}
	});

	const currentActiveTab = $derived(activeTab ?? tabs[0]?.id);

	/** ARIA tabs pattern: arrows/Home/End move focus and select, skipping disabled tabs. */
	function handleKeydown(event: KeyboardEvent) {
		const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

		if (!keys.includes(event.key)) return;

		const enabled = tabs.filter((tab) => !tab.disabled);

		if (enabled.length === 0) return;

		const index = enabled.findIndex((tab) => tab.id === currentActiveTab);
		let next = index;

		if (event.key === 'ArrowRight') next = (index + 1) % enabled.length;
		else if (event.key === 'ArrowLeft') next = (index - 1 + enabled.length) % enabled.length;
		else if (event.key === 'Home') next = 0;
		else next = enabled.length - 1;

		event.preventDefault();
		activeTab = enabled[next].id;

		const buttons =
			event.currentTarget instanceof HTMLElement
				? event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)')
				: [];

		buttons[next]?.focus();
	}

	const TAB_BASE =
		'flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors';
</script>

{#snippet tabContent(tab: TabsProps['tabs'][number])}
	{#if tab.icon}
		<tab.icon class="size-4" aria-hidden="true" />
	{/if}
	{#if !iconsOnly}
		<span class="whitespace-nowrap">{tab.label}</span>
	{/if}
	{#if tab.count !== undefined && tab.count >= 0}
		<span class="text-xs tabular-nums">({tab.count})</span>
	{/if}
{/snippet}

{#if tabs.length > 1}
	{#if variant === 'underline'}
		<!-- Segmented pill control: one bordered track, the active tab is a solid ink pill. -->
		<div
			role="tablist"
			aria-label={ariaLabel}
			tabindex="-1"
			onkeydown={handleKeydown}
			data-testid={dataTestId}
			class={cn(
				'inline-flex w-full min-w-0 max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-fit sm:self-start',
				className
			)}
		>
			{#each tabs as tab (tab.id)}
				<button
					type="button"
					role="tab"
					id={idPrefix ? getTabId(idPrefix, tab.id) : undefined}
					aria-controls={idPrefix && currentActiveTab === tab.id
						? getTabPanelId(idPrefix, tab.id)
						: undefined}
					aria-selected={currentActiveTab === tab.id}
					tabindex={currentActiveTab === tab.id ? 0 : -1}
					data-testid={dataTestId ? `${dataTestId}-tab-${tab.id}` : undefined}
					aria-label={iconsOnly ? tab.label : undefined}
					onclick={() => !tab.disabled && (activeTab = tab.id)}
					disabled={tab.disabled}
					class={cn(
						TAB_BASE,
						'shrink-0 px-3 py-1.5 sm:px-4',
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
		<div
			role="tablist"
			aria-label={ariaLabel}
			tabindex="-1"
			onkeydown={handleKeydown}
			data-testid={dataTestId}
			class={cn('flex gap-2', className)}
		>
			{#each tabs as tab (tab.id)}
				<button
					type="button"
					role="tab"
					id={idPrefix ? getTabId(idPrefix, tab.id) : undefined}
					aria-controls={idPrefix && currentActiveTab === tab.id
						? getTabPanelId(idPrefix, tab.id)
						: undefined}
					aria-selected={currentActiveTab === tab.id}
					tabindex={currentActiveTab === tab.id ? 0 : -1}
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
	{:else if variant === 'plain'}
		<!-- Text on the page: no track, no icons, only the active tab is underlined. -->
		<div
			role="tablist"
			aria-label={ariaLabel}
			tabindex="-1"
			onkeydown={handleKeydown}
			data-testid={dataTestId}
			class={cn(
				'flex min-w-0 gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
				className
			)}
		>
			{#each tabs as tab (tab.id)}
				<button
					type="button"
					role="tab"
					id={idPrefix ? getTabId(idPrefix, tab.id) : undefined}
					aria-controls={idPrefix && currentActiveTab === tab.id
						? getTabPanelId(idPrefix, tab.id)
						: undefined}
					aria-selected={currentActiveTab === tab.id}
					tabindex={currentActiveTab === tab.id ? 0 : -1}
					data-testid={dataTestId ? `${dataTestId}-tab-${tab.id}` : undefined}
					onclick={() => !tab.disabled && (activeTab = tab.id)}
					disabled={tab.disabled}
					class={cn(
						'flex shrink-0 items-baseline gap-1.5 border-b-2 py-2 text-sm font-medium transition-colors',
						tab.disabled
							? 'cursor-not-allowed border-transparent text-ink-subtle opacity-50'
							: currentActiveTab === tab.id
								? 'border-ink text-ink'
								: 'border-transparent text-ink-muted hover:text-ink'
					)}
				>
					<span>{tab.label}</span>
					{#if tab.count !== undefined}
						<span class="text-xs font-normal text-ink-muted tabular-nums">{tab.count}</span>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
{/if}
