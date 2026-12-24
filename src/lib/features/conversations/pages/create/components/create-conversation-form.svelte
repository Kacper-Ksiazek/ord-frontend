<script lang="ts">
	import { browser } from '$app/env';
	import { MessageSquare } from 'lucide-svelte';
	import { MultiStepForm } from '$lib/components/utils/multi-step-form';
	import type { StepConfig } from '$lib/components/utils/multi-step-form';
	import {
		getCreateConversationPayload,
		setCreateConversationPayload,
		topicPickerStore
	} from '$conversations/pages/create/stores';
	import {
		readDefaultConversationTypeFromStorage,
		readDefaultConversationToneFromStorage
	} from '$conversations/pages/create/utils';
	import { Breadcrumb } from '$lib/components/navigation/breadcrumb';
	import * as m from '$lib/paraglide/messages.js';
	import { createCreateConversationMutation } from '$conversations/api-client';
	import { goto } from '$app/navigation';
	import { AxiosError } from 'axios';
	import type { CreateConversationRequest } from '$conversations/types';
	import {
		Step1ConversationType,
		Step2ConversationTone,
		Step3ConversationTopic,
		Step4Summary
	} from './steps';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

	function hydrateStoredDefaultsAndGetInitialStep(): number {
		if (!browser) {
			return 0;
		}

		const typeDefault = readDefaultConversationTypeFromStorage();
		const toneDefault = readDefaultConversationToneFromStorage();
		const payload = getCreateConversationPayload();

		if (typeDefault && payload.type === undefined) {
			setCreateConversationPayload({ type: typeDefault });
			topicPickerStore.resetCustomState();
		}

		if (toneDefault && getCreateConversationPayload().tone === undefined) {
			setCreateConversationPayload({ tone: toneDefault });
		}

		if (typeDefault && toneDefault) {
			return 2;
		}
		if (typeDefault) {
			return 1;
		}

		return 0;
	}

	let currentStep = $state(hydrateStoredDefaultsAndGetInitialStep());
	let error = $state<string | null>(null);

	const createConversationMutation = createCreateConversationMutation();
	const isLoading = $derived(createConversationMutation.isPending);

	// Start stays disabled until the interlocutor exists (ported from #75).
	const canStartConversation = $derived.by(() => {
		const payload = getCreateConversationPayload();

		return !!(
			payload.type &&
			payload.topic &&
			payload.language &&
			payload.aiInterlocutorName &&
			payload.aiInterlocutorAvatarId
		);
	});

	const steps: StepConfig[] = [
		{
			id: 'select-type',
			header: m['features.conversation.create.step-1.header'](),
			validate: () => {
				const payload = getCreateConversationPayload();

				return !!payload.type;
			}
		},
		{
			id: 'select-tone',
			header: m['features.conversation.create.step-2.header'](),
			validate: () => {
				const payload = getCreateConversationPayload();

				return !!payload.tone;
			}
		},
		{
			id: 'select-topic',
			header: m['features.conversation.create.step-3.header'](),
			validate: () => {
				const payload = getCreateConversationPayload();

				return !!payload.topic && payload.topic.length <= 255;
			}
		},
		{
			id: 'generate-interlocutor',
			header: m['features.conversation.create.step-4.header'](),
			validate: () => canStartConversation
		}
	];

	function handleStepChange(stepIndex: number) {
		currentStep = stepIndex;
	}

	async function handleFinalStepClick() {
		if (!canStartConversation || isLoading) {
			return;
		}

		const payload = getCreateConversationPayload();
		error = null;

		// Validate required fields
		if (!payload.type || !payload.topic || !payload.language) {
			error = m['features.conversation.create.form.error.incomplete']();

			return;
		}

		// Transform payload to CreateConversationRequest
		const request = {
			type: payload.type,
			topic: payload.topic,
			language: payload.language,
			...(payload.tone && { tone: payload.tone }),
			...(payload.additionalContext && { additionalContext: payload.additionalContext }),
			...(payload.aiInterlocutorName && { aiInterlocutorName: payload.aiInterlocutorName }),
			...(payload.aiInterlocutorAvatarId && { aiInterlocutorAvatarId: payload.aiInterlocutorAvatarId })
		} as CreateConversationRequest;

		try {
			const conversation = await createConversationMutation.mutateAsync(request);
			// Navigate to the conversation detail page or conversations list
			if (conversation.id) {
				goto(`/conversations/${conversation.id}`);
			} else {
				goto('/conversations');
			}
		} catch (err: unknown) {
			if (err instanceof AxiosError) {
				error = err.response?.data?.message || m['features.conversation.create.form.error.failed']();
			} else {
				error = m['features.conversation.create.form.error.unexpected']();
			}
			console.error('Failed to create conversation:', err);
		}
	}
</script>

{#if error}
	<div
		class="mb-4 rounded-control border border-danger/20 bg-danger/5 p-4"
		role="alert"
		data-testid={E2E_TEST_IDS.createConversation.error}
	>
		<p class="text-sm text-danger">{error}</p>
	</div>
{/if}
<Breadcrumb
	class="mb-6"
	crumbs={[
		{ label: m['features.conversation.create.form.breadcrumb.home'](), href: '/' },
		{
			label: m['features.conversation.create.form.breadcrumb.conversations'](),
			href: '/conversations'
		},
		{ label: m['features.conversation.create.form.breadcrumb.create_new']() }
	]}
/>

<MultiStepForm
	{steps}
	bind:currentStep
	finalStepPending={isLoading}
	dataTestIdPrefix="create-conversation"
	headingLevel={1}
	finalStepNavigationInFooter={false}
	icon={MessageSquare}
	onStepChange={handleStepChange}
	finalStepButtonText={m['features.conversation.create.form.start_conversation_button']()}
	onFinalStepClick={handleFinalStepClick}
>
	{#snippet children(stepIndex)}
		{#if stepIndex === 0}
			<Step1ConversationType />
		{:else if stepIndex === 1}
			<Step2ConversationTone />
		{:else if stepIndex === 2}
			<Step3ConversationTopic />
		{:else if stepIndex === 3}
			<Step4Summary
				onEditTopic={() => {
					const newStep = 2;
					currentStep = newStep;
					handleStepChange(newStep);
				}}
				onPrevious={() => {
					const newStep = currentStep - 1;
					currentStep = newStep;
					handleStepChange(newStep);
				}}
				onStartConversation={handleFinalStepClick}
				startPending={isLoading}
				{canStartConversation}
			/>
		{/if}
	{/snippet}
</MultiStepForm>
