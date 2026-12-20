<script lang="ts" generics="T">
	import { DropdownMenu } from 'bits-ui';
	import { ChevronDown } from 'lucide-svelte';
	import type { DropdownSelectProps } from './dropdown-select.types';
	import { cn } from '$lib/utils/cn';
	import '../forms.css';

	let {
		value = $bindable(),
		options,
		onValueChange,
		ariaLabel = 'Select option',
		buttonClass = '',
		dropdownClass = '',
		icon,
		optionLeading,
		dataTestId
	}: DropdownSelectProps<T> = $props();

	const selectedOption = $derived(options.find((opt) => opt.value === value) ?? options[0]);
	const isPlaceholder = $derived(value == null);

	function handleSelect(selectedValue: typeof value) {
		if (onValueChange) {
			onValueChange(selectedValue);
		} else {
			value = selectedValue;
		}
	}

	function optionTestId(optionValue: T): string | undefined {
		if (!dataTestId) {
			return undefined;
		}

		return `${dataTestId}-option-${optionValue == null ? 'all' : String(optionValue)}`;
	}
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger
		data-testid={dataTestId}
		class={cn('form-input-base form-input-container w-full justify-between', buttonClass)}
		aria-label={ariaLabel}
	>
		<div class="form-input-container">
			{#if icon}
				{@render icon({ selectedOption })}
			{:else if optionLeading && selectedOption}
				{@render optionLeading(selectedOption)}
			{:else if selectedOption?.icon}
				{@const Icon = selectedOption.icon}
				<Icon class="size-4" />
			{/if}

			<span class={cn('text-sm font-medium', isPlaceholder ? 'text-ink-muted' : 'text-ink')}>
				{selectedOption?.label ?? ''}
			</span>
		</div>
		<ChevronDown class={cn('h-3 w-3 shrink-0', isPlaceholder ? 'text-ink-muted' : 'text-ink')} />
	</DropdownMenu.Trigger>

	<DropdownMenu.Portal>
		<DropdownMenu.Content
			class={cn('overlay-surface z-50 mt-1 min-w-(--bits-floating-anchor-width) p-1', dropdownClass)}
			align="start"
			sideOffset={4}
		>
			{#each options as option (option.value)}
				{@const Icon = option.icon}
				{@const isSelected = value === option.value}

				<DropdownMenu.Item
					onSelect={() => handleSelect(option.value)}
					class={cn(
						'flex w-full cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-sm',
						'text-ink outline-none hover:bg-accent-soft data-highlighted:bg-accent-soft',
						isSelected && 'bg-accent-soft font-medium',
						'form-input-text'
					)}
				>
					<span class="flex w-full items-center gap-2" data-testid={optionTestId(option.value)}>
						{#if optionLeading}
							{@render optionLeading(option)}
						{:else if Icon}
							<Icon class="size-4" />
						{/if}
						{option.label}
					</span>
				</DropdownMenu.Item>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Portal>
</DropdownMenu.Root>
