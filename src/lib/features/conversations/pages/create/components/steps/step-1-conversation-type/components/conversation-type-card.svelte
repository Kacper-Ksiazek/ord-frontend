<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { Heart } from 'lucide-svelte';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { Pill } from '$lib/components/data-display';
	import SelectableCard from '$lib/components/utils/selectable-card.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import type { ConversationType } from '$conversations/types';
	import ConversationTypeIcon from '$conversations/shared/components/conversation-type-icon.svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

	type ConversationTypeCardProps = {
		isSelected: boolean;
		disabled?: boolean;
		isPreferredDefault?: boolean;
		onToggleDefault?: () => void;
		type: ConversationType;
		label: string;
		description: string;
		/** Hides the description visually (kept for screen readers) for a denser card. */
		compact?: boolean;
		onclick: () => void;
	};

	const {
		onclick,
		isSelected,
		disabled = false,
		isPreferredDefault = false,
		onToggleDefault,
		type,
		label,
		description,
		compact = false
	}: ConversationTypeCardProps = $props();
</script>

{#snippet heading()}
	<div class="flex min-w-0 items-center gap-3">
		<ConversationTypeIcon
			conversationType={type}
			class={cn('size-6 shrink-0 text-ink-muted', isSelected && !disabled && 'text-ink')}
		/>
		<h3 class="heading-6 min-w-0">{label}</h3>
	</div>
{/snippet}

{#if disabled}
	<!--
		Coming soon: a plain, non-interactive block (no role, no aria-disabled), per the
		forms-and-actions pattern. It stays readable as content and is skipped by the tab order.
	-->
	<div
		data-testid={E2E_TEST_IDS.createConversation.typeCard(type)}
		class="flex w-full min-w-0 flex-col gap-1 rounded-control border border-dashed border-line p-4 text-ink-muted"
	>
		<div class="flex flex-wrap items-center justify-between gap-2">
			{@render heading()}
			<Pill>{m['features.conversation.create.step-1.coming_soon_badge']()}</Pill>
		</div>
		<p class={cn('text-sm leading-snug', compact && 'sr-only')}>{description}</p>
	</div>
{:else}
	<div class="relative w-full min-w-0">
		<SelectableCard
			{onclick}
			{isSelected}
			ariaLabel={label}
			data-testid={E2E_TEST_IDS.createConversation.typeCard(type)}
			class={cn('w-full', !isSelected && 'bg-accent-soft/50 hover:border-ink hover:bg-surface')}
		>
			<div class={cn('flex items-center justify-between gap-2', onToggleDefault && 'pr-10')}>
				{@render heading()}
			</div>
			<p class={cn('text-sm leading-snug text-ink-muted', compact && 'sr-only')}>{description}</p>
		</SelectableCard>

		{#if onToggleDefault}
			<IconButton
				icon={Heart}
				ariaLabel={isPreferredDefault
					? m['features.conversation.create.step-1.default_type_star_aria_label_remove']()
					: m['features.conversation.create.step-1.default_type_star_aria_label']()}
				tooltip={isPreferredDefault
					? m['features.conversation.create.step-1.default_type_star_tooltip_remove']()
					: m['features.conversation.create.step-1.default_type_star_tooltip']()}
				type="OUTLINED"
				variant="TEXT"
				class="absolute top-3 right-3 z-10 size-8 shrink-0 border-none p-0"
				iconClass={cn('size-4', isPreferredDefault && 'fill-accent text-accent')}
				onClick={() => {
					onToggleDefault();
				}}
			/>
		{/if}
	</div>
{/if}
