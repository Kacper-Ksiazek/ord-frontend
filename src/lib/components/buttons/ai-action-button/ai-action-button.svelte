<script lang="ts">
	import { CircleCheck, CircleX, Sparkles } from 'lucide-svelte';
	import type { AiActionButtonProps } from './ai-action-button.types';
	import Stage from './components/stage.svelte';
	import { Spinner } from '$lib/components/utils/spinner';
	import * as m from '$lib/paraglide/messages.js';
	import { cn } from '$lib/utils/cn';

	let {
		status = $bindable('default'),
		disabled = false,
		labels,
		class: className = '',
		dataTestId,
		...rest
	}: AiActionButtonProps = $props();

	const defaultLabel = $derived(
		labels?.default ?? m['components.utils.generate-with-ai.button_label']()
	);
	const loadingLabel = $derived(
		labels?.loading ?? m['components.utils.generate-with-ai.generating']()
	);
	const successLabel = $derived(labels?.success ?? m['components.utils.generate-with-ai.success']());
	const failedLabel = $derived(labels?.failed ?? m['components.utils.generate-with-ai.failed']());

	$effect(() => {
		if (status === 'success' || status === 'failed') {
			setTimeout(() => {
				status = 'default';
			}, 2000);
		}
	});
</script>

<div class={cn('relative h-10 overflow-hidden rounded-full', className)}>
	{#snippet aiButtonMeasure()}
		<div
			aria-hidden="true"
			class={cn(
				'flex h-full w-full items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink',
				disabled && 'border-line bg-accent-soft text-ink-subtle'
			)}
		>
			<Sparkles class="size-4 shrink-0 text-accent" aria-hidden="true" />
			<span>{defaultLabel}</span>
		</div>
	{/snippet}

	{#snippet aiButton()}
		<button
			type="button"
			data-testid={dataTestId}
			class={cn(
				'flex h-full w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors',
				!disabled && 'hover:bg-accent-soft',
				disabled && 'cursor-not-allowed border-line bg-accent-soft text-ink-subtle'
			)}
			{disabled}
			onclick={disabled ? undefined : rest.onclick}
		>
			<Sparkles class="size-4 shrink-0 text-accent" aria-hidden="true" />
			<span>{defaultLabel}</span>
		</button>
	{/snippet}

	<Stage class="relative opacity-0! pointer-events-none">
		{@render aiButtonMeasure()}
	</Stage>

	{#if status === 'default'}
		<Stage>
			{@render aiButton()}
		</Stage>
	{:else if status === 'loading'}
		<Stage class="bg-accent-soft text-ink">
			<Spinner class="text-ink" />
			<span>{loadingLabel}</span>
		</Stage>
	{:else if status === 'success'}
		<Stage class="bg-score-perfect-soft/30">
			<CircleCheck class="size-4 text-score-perfect" aria-hidden="true" />
			<span>{successLabel}</span>
		</Stage>
	{:else if status === 'failed'}
		<Stage class="bg-danger/10">
			<CircleX class="size-4 text-danger" aria-hidden="true" />
			<span>{failedLabel}</span>
		</Stage>
	{/if}
</div>
