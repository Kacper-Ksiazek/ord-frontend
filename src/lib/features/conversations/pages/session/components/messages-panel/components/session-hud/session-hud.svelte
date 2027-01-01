<script lang="ts">
	import { Button } from '$lib/components/buttons/button';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { Pill } from '$lib/components/data-display';
	import { getConversationContext } from '$conversations/pages/session/contexts/conversation-context.svelte';
	import {
		clearSummaryMessageFilter,
		getSidepanelContext,
		openSummary
	} from '$conversations/pages/session/contexts/sidepanel-context.svelte';
	import { getMessagesContext } from '$conversations/pages/session/contexts/messages-context.svelte';
	import { getConversationTypeLabel, getConversationToneLabel } from '$conversations/shared/utils';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import { ChevronLeft, Columns2, PanelLeftClose } from 'lucide-svelte';
	import { goto } from '$app/navigation';

	const conversation = getConversationContext();
	const sidepanelContext = getSidepanelContext();
	const messagesContext = getMessagesContext();

	const summaryLabel = $derived(
		sidepanelContext.isOpened
			? m['features.conversation.session.hud.switch_to_full_width_layout']()
			: m['features.conversation.session.hud.switch_to_split_layout']()
	);

	const goBackLabel = $derived(m['features.conversation.session.hud.go_back']());

	function toggleSummary() {
		if (sidepanelContext.isOpened) {
			sidepanelContext.isOpened = false;
			clearSummaryMessageFilter(sidepanelContext);
		} else {
			openSummary(sidepanelContext, 'practice');
		}
	}
</script>

<div class="relative z-10 mb-3 w-full shrink-0">
	<div
		class="flex w-full flex-wrap items-center gap-x-2 gap-y-3 border-b border-line-subtle pb-3 md:flex-nowrap md:gap-y-0"
	>
		<div class="contents md:flex md:min-w-0 md:flex-wrap md:items-center md:gap-x-3 md:gap-y-2">
			<div class="order-1 md:order-none">
				{#if sidepanelContext.isOpened}
					<IconButton
						dataTestId={E2E_TEST_IDS.session.backButton}
						icon={ChevronLeft}
						ariaLabel={goBackLabel}
						tooltip={goBackLabel}
						type="OUTLINED"
						variant="TEXT"
						onClick={() => goto('/conversations')}
					/>
				{:else}
					<Button
						dataTestId={E2E_TEST_IDS.session.backButton}
						type="OUTLINED"
						variant="TEXT"
						ariaLabel={goBackLabel}
						title={goBackLabel}
						onClick={() => goto('/conversations')}
					>
						<ChevronLeft class="size-4 shrink-0" aria-hidden="true" />
						<span>{goBackLabel}</span>
					</Button>
				{/if}
			</div>

			<div
				class="order-3 flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 md:order-none md:w-auto"
			>
				<h1 class="heading-6 min-w-0 [overflow-wrap:anywhere]">{conversation.topic}</h1>

				<div
					class="flex flex-wrap items-center gap-1.5"
					aria-label={m['features.conversation.session.hud.settings_aria']()}
				>
					<Pill>{conversation.proficiencyLevel}</Pill>
					<Pill>{getConversationTypeLabel(conversation.type)}</Pill>
					<Pill>{getConversationToneLabel(conversation.aiTone)}</Pill>
				</div>
			</div>
		</div>

		<div class="order-1 min-w-0 flex-1 md:order-none" aria-hidden="true"></div>

		<div class="order-2 md:order-none">
			{#if sidepanelContext.isOpened}
				<IconButton
					dataTestId={E2E_TEST_IDS.session.summaryToggle}
					icon={PanelLeftClose}
					ariaLabel={summaryLabel}
					tooltip={summaryLabel}
					type="OUTLINED"
					variant="TEXT"
					disabled={messagesContext.messages.length < 2}
					onClick={toggleSummary}
				/>
			{:else}
				<Button
					dataTestId={E2E_TEST_IDS.session.summaryToggle}
					type="OUTLINED"
					variant="TEXT"
					ariaLabel={summaryLabel}
					title={summaryLabel}
					disabled={messagesContext.messages.length < 2}
					onClick={toggleSummary}
				>
					<Columns2 class="size-4 shrink-0" aria-hidden="true" />
					<span>{m['features.conversation.session.hud.view_summary']()}</span>
				</Button>
			{/if}
		</div>
	</div>
</div>
