<script lang="ts">
	import { Button } from '$lib/components/buttons/button';
	import { cn } from '$lib/utils/cn';
	import { fade } from 'svelte/transition';
	import * as m from '$lib/paraglide/messages.js';
	import type { MultiStepFormProps } from './multi-step-form.types';
	import type { Snippet } from 'svelte';

	type Props = MultiStepFormProps & {
		children: Snippet<[number]>;
	};

	let {
		steps,
		currentStep: currentStepProp = $bindable(0),
		onStepChange,
		finalStepButtonText,
		onFinalStepClick,
		finalStepPending = false,
		dataTestIdPrefix,
		headingLevel = 2,
		finalStepNavigationInFooter = true,
		children
	}: Props = $props();

	const totalSteps = steps.length;
	const currentStep = $derived(currentStepProp);

	const canGoNext = $derived.by(() => {
		const stepConfig = steps[currentStep];
		if (!stepConfig?.validate) return true;

		return stepConfig.validate();
	});

	const canGoPrevious = $derived(currentStep > 0);
	const showFooterNavigation = $derived(currentStep < totalSteps - 1 || finalStepNavigationInFooter);

	function nextStep() {
		if (currentStep < totalSteps - 1 && canGoNext) {
			const newStep = currentStep + 1;
			currentStepProp = newStep;
			onStepChange?.(newStep);
		}
	}

	function previousStep() {
		if (currentStep > 0) {
			const newStep = currentStep - 1;
			currentStepProp = newStep;
			onStepChange?.(newStep);
		}
	}

	/** Cmd/Ctrl + ← / → — avoid bare arrows (text fields); Mod+Enter only on final action */
	const hotkeyPrevious = 'Mod+ArrowLeft';
	const hotkeyNext = 'Mod+ArrowRight';
	const hotkeyComplete = 'Mod+Enter';
</script>

<div class="flex min-h-0 flex-1 flex-col gap-6">
	<!-- Step header: compact, left-aligned, thin progress -->
	<div class="flex flex-col gap-3">
		<div class="flex flex-col gap-1">
			<svelte:element this={headingLevel === 1 ? 'h1' : 'h2'} class="heading-3">
				{steps[currentStep].header}
			</svelte:element>

			<p class="text-sm text-ink-muted tabular-nums">
				{m['components.utils.multi-step-form.step_indicator']({
					current: currentStep + 1,
					total: totalSteps
				})}
			</p>
		</div>

		<div
			class="flex h-1.5 w-full items-center gap-1.5"
			role="group"
			aria-label={m['components.utils.multi-step-form.step_indicator']({
				current: currentStep + 1,
				total: totalSteps
			})}
			data-testid={dataTestIdPrefix ? `${dataTestIdPrefix}-stepper` : undefined}
		>
			{#each steps as _step, index (index)}
				<div
					data-testid={dataTestIdPrefix ? `${dataTestIdPrefix}-step-${index}` : undefined}
					class={cn(
						'h-full flex-1 rounded-full transition-colors duration-300 ease-in-out',
						index <= currentStep ? 'bg-ink' : 'bg-accent-soft'
					)}
					role="img"
					aria-current={index === currentStep ? 'step' : undefined}
					aria-label={m['components.utils.multi-step-form.step_label']({
						step: index + 1,
						total: totalSteps
					})}
				></div>
			{/each}
		</div>
	</div>

	<!-- Step Content -->
	<div class="relative min-h-0 flex-1">
		{#key currentStep}
			<div class="absolute inset-0 min-h-0 w-full" transition:fade={{ duration: 200 }}>
				{@render children(currentStep)}
			</div>
		{/key}
	</div>

	<!--
		Navigation: one row on wide screens; on phones the primary action takes its own full-width
		row above Previous (col-reverse) so nothing overflows 390px.
	-->
	{#if showFooterNavigation}
		<div
			class="flex flex-col-reverse gap-2 border-t border-line-subtle pt-4 sm:flex-row sm:items-center sm:justify-between"
		>
			{#if canGoPrevious}
				<div class="w-full sm:w-auto" transition:fade={{ duration: 150 }}>
					<Button
						type="OUTLINED"
						variant="TEXT"
						onClick={previousStep}
						disabled={finalStepPending}
						hotkey={hotkeyPrevious}
						dataTestId={dataTestIdPrefix ? `${dataTestIdPrefix}-previous` : undefined}
						class="w-full sm:w-auto sm:min-w-40"
					>
						{m['components.utils.multi-step-form.previous']()}
					</Button>
				</div>
			{/if}

			<div class="w-full sm:ml-auto sm:w-auto">
				{#if currentStep < totalSteps - 1}
					<Button
						type="FILLED"
						variant="PRIMARY"
						onClick={nextStep}
						disabled={!canGoNext || finalStepPending}
						hotkey={hotkeyNext}
						dataTestId={dataTestIdPrefix ? `${dataTestIdPrefix}-next` : undefined}
						class="w-full sm:w-auto sm:min-w-40"
					>
						{m['components.utils.multi-step-form.next']()}
					</Button>
				{:else if finalStepButtonText}
					<Button
						type="FILLED"
						variant="PRIMARY"
						onClick={() => {
							if (onFinalStepClick) {
								onFinalStepClick();
							} else {
								nextStep();
							}
						}}
						disabled={!canGoNext || finalStepPending}
						hotkey={hotkeyComplete}
						dataTestId={dataTestIdPrefix ? `${dataTestIdPrefix}-start` : undefined}
						class="w-full sm:w-auto sm:min-w-40"
					>
						{finalStepButtonText}
					</Button>
				{/if}
			</div>
		</div>
	{/if}
</div>
