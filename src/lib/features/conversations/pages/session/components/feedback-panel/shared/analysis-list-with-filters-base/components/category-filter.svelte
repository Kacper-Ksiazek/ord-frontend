<!--
@component
Filters written as plain words with a count. The chosen one is darker and bolder.
-->
<script lang="ts" generics="TId extends string | null">
	import { cn } from '$lib/utils/cn';
	import type { FilterOption } from '../types/utility-types';

	interface Props {
		options: FilterOption<TId>[];
		selected: TId;
		ariaLabel: string;
		onSelect: (id: TId) => void;
		class?: string;
	}

	const { options, selected, ariaLabel, onSelect, class: className = '' }: Props = $props();
</script>

<div role="group" aria-label={ariaLabel} class={cn('flex flex-wrap gap-x-5', className)}>
	{#each options as option (option.id)}
		{@const isSelected = option.id === selected}

		<button
			type="button"
			aria-pressed={isSelected}
			disabled={option.count === 0}
			class={cn(
				'flex items-baseline gap-1.5 rounded-control py-1.5 transition-colors',
				'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
				'disabled:cursor-not-allowed disabled:opacity-50',
				isSelected ? 'font-semibold text-ink' : 'text-ink-muted enabled:hover:text-ink'
			)}
			onclick={() => onSelect(option.id)}
		>
			{option.title}
			<span class="text-xs font-normal text-ink-muted tabular-nums">{option.count}</span>
		</button>
	{/each}
</div>
