<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { mergeProps } from 'svelte-toolbelt';
	import type { IconButtonProps } from './icon-button.types';
	import { cn } from '$lib/utils/cn';
	import {
		buttonShapeClasses,
		getButtonTypeVariantClasses,
		getButtonTextColorClasses,
		isQuietDisabled
	} from '$lib/styles/control-appearance';

	let {
		icon: Icon,
		ariaLabel,
		type = 'FILLED',
		variant = 'PRIMARY',
		tooltip,
		disabled = false,
		class: className = '',
		iconClass = 'size-4',
		onClick,
		ariaExpanded,
		dataTestId
	}: IconButtonProps = $props();

	let buttonElement: HTMLButtonElement | undefined = $state();

	export function focus() {
		buttonElement?.focus();
	}

	const baseClasses = $derived.by(() =>
		cn(
			buttonShapeClasses,
			'inline-flex size-10 shrink-0 items-center justify-center p-0',
			disabled && 'cursor-not-allowed',
			disabled && !isQuietDisabled(type, variant, disabled) && 'opacity-50',
			!disabled && 'cursor-pointer'
		)
	);

	const typeVariantClasses = $derived(getButtonTypeVariantClasses(type, variant, disabled));
	const iconColorClasses = $derived(getButtonTextColorClasses(type, variant, disabled));
</script>

{#snippet button()}
	<button
		bind:this={buttonElement}
		data-testid={dataTestId}
		{disabled}
		aria-label={ariaLabel}
		aria-expanded={ariaExpanded}
		type="button"
		class={cn(baseClasses, typeVariantClasses, className)}
		onclick={onClick}
	>
		<Icon class={cn(iconColorClasses, iconClass)} />
	</button>
{/snippet}

{#if tooltip}
	<Tooltip.Root>
		<Tooltip.Trigger>
			{#snippet child({ props: triggerProps })}
				<button
					bind:this={buttonElement}
					{...mergeProps(triggerProps, {
						'data-testid': dataTestId,
						disabled,
						'aria-label': ariaLabel,
						'aria-expanded': ariaExpanded,
						type: 'button',
						class: cn(
							typeof triggerProps.class === 'string' ? triggerProps.class : '',
							baseClasses,
							typeVariantClasses,
							className
						),
						onclick: onClick
					}) as HTMLButtonAttributes}
				>
					<Icon class={cn(iconColorClasses, iconClass)} />
				</button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Portal>
			<Tooltip.Content class="overlay-surface z-50 px-2 py-1 text-xs" sideOffset={6}>
				{tooltip}
			</Tooltip.Content>
		</Tooltip.Portal>
	</Tooltip.Root>
{:else}
	{@render button()}
{/if}
