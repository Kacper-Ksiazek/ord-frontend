<script lang="ts">
	import { createGenerateAiInterlocutorMutation } from '$conversations/api-client';
	import {
		getCreateConversationPayload,
		getShownAvatarIdsInCreateFlow,
		setCreateConversationPayload,
		setShownAvatarIdsInCreateFlow
	} from '$conversations/pages/create/stores';
	import AIInterlocutorAvatar from '$conversations/shared/components/ai-interlocutor-avatar.svelte';
	import type { ConversationAIInterlocutorAvatarId } from '$conversations/types';
	import Skeleton from '$lib/components/utils/skeleton.svelte';
	import { Button } from '$lib/components/buttons/button';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { Panel } from '$lib/components/layout';
	import {
		CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE,
		buildExcludeAvatarIdsForRequest,
		getRecentInterlocutorsFromLocalStorage,
		recordAvatarShownInCreateFlow,
		saveNewInterlocutorToLocalStorage
	} from './utils';
	import { RefreshCw } from 'lucide-svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { cn } from '$lib/utils/cn';

	let isGenerating = $state(false);
	let hasAutoFetched = $state(false);
	let generationFailed = $state(false);

	const { mutateAsync: handleGenerateInterlocutor } = createGenerateAiInterlocutorMutation();

	const payload = getCreateConversationPayload();
	const hasGeneratedInterlocutor = $derived(
		!!(payload.aiInterlocutorName && payload.aiInterlocutorAvatarId)
	);

	const canGenerate = $derived(!!(payload.type && payload.topic && payload.language));

	async function generateInterlocutor() {
		if (!canGenerate || !payload.type || !payload.topic || !payload.language) {
			return;
		}

		generationFailed = false;
		isGenerating = true;

		try {
			const shownAvatarIdsInFlow = getShownAvatarIdsInCreateFlow();
			const poolExhaustedForRequest =
				shownAvatarIdsInFlow.length >= CONVERSATION_INTERLOCUTOR_AVATAR_POOL_SIZE;
			const excludeAvatarIds = buildExcludeAvatarIdsForRequest(
				shownAvatarIdsInFlow,
				payload.aiInterlocutorAvatarId
			);

			const result = await handleGenerateInterlocutor({
				topic: payload.topic,
				conversationType: payload.type,
				language: payload.language,
				additionalContext: undefined,
				recentInterlocutors: getRecentInterlocutorsFromLocalStorage(),
				...(excludeAvatarIds.length > 0 ? { excludeAvatarIds } : {})
			});

			if (!result.avatarId || !result.name) {
				generationFailed = true;

				return;
			}

			setShownAvatarIdsInCreateFlow(
				recordAvatarShownInCreateFlow(
					shownAvatarIdsInFlow,
					result.avatarId,
					poolExhaustedForRequest
				)
			);

			saveNewInterlocutorToLocalStorage({
				avatarId: result.avatarId,
				name: result.name
			});

			setCreateConversationPayload({
				aiInterlocutorName: result.name,
				aiInterlocutorAvatarId: result.avatarId
			});
		} catch (error) {
			console.error('Failed to generate AI interlocutor:', error);
			generationFailed = true;
		} finally {
			isGenerating = false;
		}
	}

	// Restore flow memory when returning to step 4 with an existing interlocutor.
	$effect(() => {
		if (payload.aiInterlocutorAvatarId && getShownAvatarIdsInCreateFlow().length === 0) {
			setShownAvatarIdsInCreateFlow([payload.aiInterlocutorAvatarId]);
		}
	});

	// Auto-fetch on mount, but only if not already generated and requirements are met
	$effect(() => {
		if (!hasAutoFetched && canGenerate && !hasGeneratedInterlocutor) {
			hasAutoFetched = true;
			generateInterlocutor();
		}
	});
</script>

{#snippet generated_avatar()}
	<div class="flex w-full items-center gap-4 md:flex-col md:text-center">
		<div
			class={cn(
				'avatar-regen-shell relative size-24 shrink-0 overflow-hidden rounded-full sm:size-28 md:size-40',
				isGenerating && 'avatar-regen-shell--busy'
			)}
			aria-busy={isGenerating}
		>
			<AIInterlocutorAvatar
				avatarId={payload.aiInterlocutorAvatarId as ConversationAIInterlocutorAvatarId}
				size="fullsize"
				class="size-full rounded-full"
			/>
		</div>

		{#if isGenerating}
			<div class="flex min-w-0 flex-1 md:w-full md:flex-none md:justify-center">
				{@render name_skeleton()}
			</div>
		{:else}
			<h3 class="heading-5 min-w-0 flex-1 truncate md:w-full md:flex-none">
				{payload.aiInterlocutorName}
			</h3>
		{/if}

		<IconButton
			icon={RefreshCw}
			ariaLabel={m['features.conversation.create.step-4.ai_interlocutor.regenerate_aria_label']()}
			tooltip={m['features.conversation.create.step-4.ai_interlocutor.regenerate_tooltip']()}
			disabled={!canGenerate || isGenerating}
			onClick={generateInterlocutor}
			variant="TEXT"
			type="OUTLINED"
			dataTestId={E2E_TEST_IDS.createConversation.regenerateInterlocutor}
			class="shrink-0"
		/>
	</div>
{/snippet}

{#snippet name_skeleton()}
	<Skeleton class="h-7 w-48 max-w-full" aria-hidden="true" />
{/snippet}

{#snippet generating_in_progress()}
	<div class="flex w-full items-center gap-4 md:flex-col" role="status" aria-busy="true">
		<span class="sr-only">
			{m['features.conversation.create.step-4.ai_interlocutor.generating']()}
		</span>
		<Skeleton class="size-24 shrink-0 rounded-full sm:size-28 md:size-40" aria-hidden="true" />
		<div class="flex min-w-0 flex-1 md:w-full md:flex-none md:justify-center">
			{@render name_skeleton()}
		</div>
	</div>
{/snippet}

{#snippet generation_error_screen()}
	<div class="flex w-full flex-wrap items-center justify-between gap-3">
		<p class="text-sm text-danger">
			{m['features.conversation.create.step-4.ai_interlocutor.failed']()}
		</p>
		{#if canGenerate}
			<Button
				type="OUTLINED"
				variant="TEXT"
				disabled={isGenerating}
				onClick={() => generateInterlocutor()}
			>
				{m['features.conversation.create.step-4.ai_interlocutor.retry']()}
			</Button>
		{/if}
	</div>
{/snippet}

<Panel as="section" gap="sm">
	{#if hasGeneratedInterlocutor}
		{@render generated_avatar()}
	{:else if isGenerating}
		{@render generating_in_progress()}
	{:else if generationFailed || !canGenerate}
		{@render generation_error_screen()}
	{/if}
</Panel>

<style>
	@keyframes avatar-regen-pulse {
		0%,
		100% {
			opacity: 0.42;
		}
		50% {
			opacity: 0.88;
		}
	}

	.avatar-regen-shell--busy {
		filter: grayscale(1);
		animation: avatar-regen-pulse 1.15s ease-in-out infinite;
		pointer-events: none;
	}
</style>
