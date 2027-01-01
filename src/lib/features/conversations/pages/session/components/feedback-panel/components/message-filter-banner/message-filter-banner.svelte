<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { Button } from '$lib/components/buttons/button';
	import { X } from 'lucide-svelte';
	import {
		clearSummaryMessageFilter,
		getActiveSummaryMessageFilter,
		getSidepanelContext
	} from '$conversations/pages/session/contexts/sidepanel-context.svelte';
	import { getMessagesContext } from '$conversations/pages/session/contexts/messages-context.svelte';

	const sidepanelContext = getSidepanelContext();
	const messagesContext = getMessagesContext();

	const filterIndex = $derived(getActiveSummaryMessageFilter(sidepanelContext));

	const filteredPreview = $derived.by(() => {
		if (filterIndex == null) {
			return null;
		}

		const message = messagesContext.messages[filterIndex];

		if (!message) {
			return null;
		}

		const label =
			message.sender === 'USER'
				? m['features.conversation.session.message_toolbar.filter_user_message']()
				: m['features.conversation.session.message_toolbar.filter_ai_message']();
		const preview =
			message.content.length > 72 ? `${message.content.slice(0, 72)}…` : message.content;

		return { label, preview };
	});
</script>

{#if filterIndex != null && filteredPreview}
	<div class="flex shrink-0 items-start gap-3 px-1 pb-5" role="status">
		<div class="min-w-0 flex-1">
			<p class="text-xs text-ink-muted">
				{m['features.conversation.session.message_toolbar.filter_prefix']({
					label: filteredPreview.label
				})}
			</p>
			<p class="text-sm text-ink">{filteredPreview.preview}</p>
		</div>

		<Button
			type="OUTLINED"
			variant="TEXT"
			ariaLabel={m['features.conversation.session.message_toolbar.filter_clear']()}
			onClick={() => clearSummaryMessageFilter(sidepanelContext)}
			class="h-8! min-h-8 shrink-0 border-none px-2 hover:bg-accent-soft"
		>
			<X class="size-4" />
		</Button>
	</div>
{/if}
