<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { Heart } from 'lucide-svelte';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import SelectableCard from '$lib/components/utils/selectable-card.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import type { ConversationAITone } from '$conversations/types';
	import ConversationToneIcon from '$conversations/shared/components/conversation-tone-icon.svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

	type ToneCardProps = {
		isSelected: boolean;
		isPreferredDefault?: boolean;
		onToggleDefault?: () => void;
		tone: ConversationAITone;
		label: string;
		description: string;
		/** Hides the description visually (kept for screen readers) for a denser card. */
		compact?: boolean;
		onclick: () => void;
	};

	const {
		onclick,
		isSelected,
		isPreferredDefault = false,
		onToggleDefault,
		tone,
		label,
		description,
		compact = false
	}: ToneCardProps = $props();
</script>

<div class="relative w-full min-w-0">
	<SelectableCard
		{onclick}
		{isSelected}
		ariaLabel={label}
		data-testid={E2E_TEST_IDS.createConversation.toneCard(tone)}
		class={cn('w-full', !isSelected && 'bg-accent-soft/50 hover:border-ink hover:bg-surface')}
	>
		<div class={cn('flex min-w-0 items-center gap-3', onToggleDefault && 'pr-10')}>
			<ConversationToneIcon
				{tone}
				class={cn('size-6 shrink-0 text-ink-muted', isSelected && 'text-ink')}
			/>
			<h3 class="heading-6 min-w-0">{label}</h3>
		</div>
		<p class={cn('text-sm leading-snug text-ink-muted', compact && 'sr-only')}>{description}</p>
	</SelectableCard>

	{#if onToggleDefault}
		<IconButton
			icon={Heart}
			ariaLabel={isPreferredDefault
				? m['features.conversation.create.step-2.default_tone_star_aria_label_remove']()
				: m['features.conversation.create.step-2.default_tone_star_aria_label']()}
			tooltip={isPreferredDefault
				? m['features.conversation.create.step-2.default_tone_star_tooltip_remove']()
				: m['features.conversation.create.step-2.default_tone_star_tooltip']()}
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
