<script lang="ts">
	import type { Snippet } from 'svelte';
	import type {
		ConversationAIInterlocutorAvatarId,
		ConversationSummaryDTO,
		ConversationAITone,
		ConversationType
	} from '$conversations/types';

	type ConversationRow = {
		topic?: string | null;
		type?: ConversationType | null;
		aiTone?: ConversationAITone | null;
		aiInterlocutorName?: string | null;
		aiInterlocutorAvatarId?: string | null;
		updatedAt?: string | null;
		createdAt?: string | null;
	};
	import AiInterlocutorAvatar from '$conversations/shared/components/ai-interlocutor-avatar.svelte';
	import ConversationTypeIcon from '$conversations/shared/components/conversation-type-icon.svelte';
	import { getConversationToneLabel, getConversationTypeLabel } from '$conversations/shared/utils';
	import { Pill } from '$lib/components/data-display';
	import { formatRelativeOrMediumDate } from '$lib/utils/format-relative-or-medium-date';
	import { ChevronRight } from 'lucide-svelte';

	interface Props {
		conversation: ConversationRow | ConversationSummaryDTO;
		onclick: () => void;
		dataTestId?: string;
		showChevron?: boolean;
		trailing?: Snippet;
	}

	const { conversation, onclick, dataTestId, showChevron = true, trailing }: Props = $props();

	const interlocutorName = $derived(conversation.aiInterlocutorName?.trim() ?? '');
	const conversationType = $derived(conversation.type ?? undefined);

	const activityLabel = $derived(
		formatRelativeOrMediumDate(conversation.updatedAt ?? conversation.createdAt ?? new Date())
	);

	const ariaLabel = $derived.by(() => {
		const parts = [`Open conversation: ${conversation.topic}`];

		if (interlocutorName) {
			parts.push(`with ${interlocutorName}`);
		}

		return parts.join(' ');
	});
</script>

<div
	class="group flex w-full items-stretch gap-3 px-3 py-3 transition-colors hover:bg-accent-soft"
	data-testid={dataTestId}
>
	<div class="flex shrink-0 self-center">
		<span
			class="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-ink-muted transition-colors group-hover:bg-line [&_svg]:size-5 [&_svg]:shrink-0"
			aria-hidden="true"
		>
			<ConversationTypeIcon {conversationType} class="size-5" />
		</span>
	</div>

	<button
		type="button"
		class="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-control text-left"
		aria-label={ariaLabel}
		{onclick}
	>
		<div class="flex min-w-0 flex-1 flex-col gap-2">
			<div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5">
				<p class="min-w-0 text-sm leading-snug sm:text-base">
					<span class="font-semibold text-ink">{conversation.topic}</span>
				</p>

				{#if interlocutorName}
					<span
						class="inline-flex min-w-0 max-w-full items-center gap-1.5 text-sm leading-snug text-ink-muted sm:text-base"
					>
						<span class="text-ink-subtle max-sm:hidden" aria-hidden="true">·</span>
						<span class="relative size-5 shrink-0 overflow-hidden rounded-full ring-1 ring-line">
							<AiInterlocutorAvatar
								avatarId={conversation.aiInterlocutorAvatarId as ConversationAIInterlocutorAvatarId}
								size="fullsize"
								class="h-full w-full object-cover"
							/>
						</span>
						<span class="truncate">{interlocutorName}</span>
					</span>
				{/if}
			</div>

			<div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5">
				<Pill class="transition-colors group-hover:bg-line">
					{getConversationTypeLabel(conversationType)}
				</Pill>
				{#if conversation.aiTone}
					<Pill class="transition-colors group-hover:bg-line">
						{getConversationToneLabel(conversation.aiTone)}
					</Pill>
				{/if}
				<span class="text-xs text-ink-muted">{activityLabel}</span>
			</div>
		</div>

		{#if showChevron}
			<ChevronRight
				class="size-4 shrink-0 self-center text-ink-subtle transition-colors group-hover:text-ink-muted"
				aria-hidden="true"
			/>
		{/if}
	</button>

	{#if trailing}
		<div class="flex shrink-0 items-center self-center pr-0.5">
			{@render trailing()}
		</div>
	{/if}
</div>
