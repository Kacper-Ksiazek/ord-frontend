<script lang="ts">
	import { RefreshCw, X } from 'lucide-svelte';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { Button } from '$lib/components/buttons/button';
	import AiSkeleton from '$lib/components/utils/ai-skeleton.svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import type { SuggestedConversationReply } from '$conversations/types';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		replies: SuggestedConversationReply[];
		isLoading: boolean;
		hasFailed: boolean;
		onPick: (message: string) => void;
		onReload: () => void;
		onClose: () => void;
	}

	const { replies, isLoading, hasFailed, onPick, onReload, onClose }: Props = $props();

	const SKELETON_ROWS = 3;
</script>

<section
	class="flex flex-col gap-1 rounded-card border border-line bg-surface p-2"
	aria-label={m['features.conversation.session.composer.suggestions.title']()}
	aria-busy={isLoading}
	data-testid={E2E_TEST_IDS.session.replySuggestions}
>
	<div class="flex items-center gap-1 pl-3">
		<p class="min-w-0 flex-1 text-sm font-medium text-ink-muted">
			{m['features.conversation.session.composer.suggestions.title']()}
		</p>
		<IconButton
			icon={RefreshCw}
			type="OUTLINED"
			variant="TEXT"
			class="size-8 border-transparent bg-transparent"
			ariaLabel={m['features.conversation.session.composer.suggestions.reload']()}
			tooltip={m['features.conversation.session.composer.suggestions.reload']()}
			disabled={isLoading}
			onClick={onReload}
		/>
		<IconButton
			icon={X}
			type="OUTLINED"
			variant="TEXT"
			class="size-8 border-transparent bg-transparent"
			ariaLabel={m['features.conversation.session.composer.suggestions.close']()}
			onClick={onClose}
		/>
	</div>

	<p class="sr-only" role="status">
		{#if !isLoading && !hasFailed}
			{m['features.conversation.session.composer.suggestions.loaded']({ count: replies.length })}
		{/if}
	</p>

	{#if isLoading}
		<div class="flex flex-col" aria-hidden="true">
			{#each { length: SKELETON_ROWS }, index (index)}
				<div class="flex flex-col gap-2 px-3 py-2.5">
					<AiSkeleton class="h-3 w-24" />
					<AiSkeleton class="h-4 w-4/5" />
				</div>
			{/each}
		</div>
	{:else if hasFailed}
		<div class="flex flex-wrap items-center gap-3 px-3 pb-2" role="alert">
			<p class="text-sm text-ink-muted">
				{m['features.conversation.session.composer.suggestions.failed']()}
			</p>
			<Button type="OUTLINED" variant="TEXT" onClick={onReload}>
				{m['features.conversation.session.composer.suggestions.retry']()}
			</Button>
		</div>
	{:else}
		<ul class="flex flex-col">
			{#each replies as { idea, message }, index (index)}
				<li>
					<button
						type="button"
						class="flex w-full cursor-pointer flex-col gap-0.5 rounded-control px-3 py-2 text-left transition-colors hover:bg-accent-soft"
						data-testid={E2E_TEST_IDS.session.replySuggestion}
						onclick={() => onPick(message)}
					>
						<span class="text-xs font-medium text-ink-muted">{idea}</span>
						<span class="text-sm text-ink">{message}</span>
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</section>
