<script lang="ts">
	import { tick } from 'svelte';
	import { Bookmark } from 'lucide-svelte';
	import { Tabs } from '$lib/components/navigation/tabs';
	import type { Tab } from '$lib/components/navigation/tabs';
	import { ScrollableWrapper } from '$lib/components/utils/scrollable-wrapper';
	import { StatusPanel } from '$lib/components/utils/status-panel';
	import Skeleton from '$lib/components/utils/skeleton.svelte';
	import TopicRow from './components/topic-row.svelte';
	import GenerateTopicsSuggestionsButton from './components/generate-topics-suggestions-button.svelte';
	import CustomTopicManagement from './components/custom-topic-management.svelte';
	import {
		getCreateConversationPayload,
		setCreateConversationPayload,
		topicPickerStore
	} from '$conversations/pages/create/stores';
	import * as m from '$lib/paraglide/messages.js';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';

	type TopicPickerTab = 'create' | 'saved';

	let amountOfSkeletons = $state(0);
	let topicListScrollEl = $state<HTMLDivElement | undefined>(undefined);
	let selectedTopicTab = $state<TopicPickerTab>('create');
	/** Saved topics frozen while the saved tab is open (un-bookmarking does not drop the row). */
	let savedTabTopicsSnapshot = $state<string[]>([]);

	async function scrollTopicListToEnd() {
		await tick();
		topicListScrollEl?.scrollTo({
			top: topicListScrollEl.scrollHeight,
			behavior: 'smooth'
		});
	}

	const topicBuckets = $derived.by(() => {
		const payload = getCreateConversationPayload();
		if (!payload.type) {
			return { pinned: [] as string[], unpinned: [] as string[], order: [] as string[] };
		}

		return topicPickerStore.topics.get(payload.type) ?? { pinned: [], unpinned: [], order: [] };
	});

	/** Suggested list in a stable order: bookmarking a topic never moves it. */
	const createTabTopics = $derived.by(() => {
		const payload = getCreateConversationPayload();

		return payload.type ? topicPickerStore.getTopicsInDisplayOrder(payload.type) : [];
	});

	const savedTabTopics = $derived(
		savedTabTopicsSnapshot.filter((topic) => createTabTopics.some((item) => item.topic === topic))
	);

	const hasSuggestedTopics = $derived(createTabTopics.length > 0 || amountOfSkeletons > 0);

	const topicPickerTabs = $derived<Tab<TopicPickerTab>[]>([
		{
			id: 'create',
			label: m['features.conversation.create.step-3.topic_picker.tabs.create']()
		},
		{
			id: 'saved',
			label: m['features.conversation.create.step-3.topic_picker.tabs.saved_for_later'](),
			icon: Bookmark,
			count: topicBuckets.pinned.length > 0 ? topicBuckets.pinned.length : undefined,
			disabled: topicBuckets.pinned.length === 0 && selectedTopicTab !== 'saved'
		}
	]);

	function selectTopic(topic: string) {
		topicPickerStore.useOwnTopic = false;
		setCreateConversationPayload({ topic });
	}

	$effect(() => {
		if (selectedTopicTab === 'saved') {
			return;
		}

		savedTabTopicsSnapshot = [...topicBuckets.pinned];
	});
</script>

<section
	class="flex min-h-0 flex-1 flex-col gap-4"
	data-testid={E2E_TEST_IDS.createConversation.topicPicker}
>
	<div class="shrink-0">
		<Tabs
			dataTestId={E2E_TEST_IDS.createConversation.topicPickerTabs}
			tabs={topicPickerTabs}
			bind:activeTab={selectedTopicTab}
			variant="underline"
			class="min-w-0"
		/>
	</div>

	<div class="relative min-h-0 flex-1">
		{#key selectedTopicTab}
			{#if selectedTopicTab === 'create'}
				<div
					class="absolute -inset-2 flex min-h-0 flex-col gap-2 overflow-hidden p-2"
					data-testid={E2E_TEST_IDS.createConversation.topicPickerCreatePanel}
				>
					<p class="shrink-0 text-xs font-medium tracking-wide text-ink-muted uppercase">
						{m['features.conversation.create.step-3.topic_picker.suggested_section_title']()}
					</p>

					<GenerateTopicsSuggestionsButton
						bind:amountOfSkeletons
						onStreamChunkReceive={scrollTopicListToEnd}
					/>

					<!-- The only scroll container of this tab: suggestions and the own-topic row scroll together. -->
					<ScrollableWrapper
						bind:scrollContainer={topicListScrollEl}
						wrapperClass="-m-2 min-h-0 flex-1"
						contentClass="gap-2 p-2"
					>
						{#if !hasSuggestedTopics}
							<StatusPanel
								variant="information"
								class="w-full shrink-0 rounded-control border border-dashed border-line bg-surface py-10"
								header={m['features.conversation.create.step-3.topic_picker.suggested_empty.header']()}
								description={m[
									'features.conversation.create.step-3.topic_picker.suggested_empty.description'
								]()}
								descriptionClass="content-long"
							/>
						{:else}
							{#each createTabTopics as item, i (item.topic)}
								<TopicRow
									index={i}
									topic={item.topic}
									isPinned={item.isPinned}
									isSelected={getCreateConversationPayload().topic === item.topic}
									onclick={() => selectTopic(item.topic)}
								/>
							{/each}

							{#if amountOfSkeletons > 0}
								{#each Array.from({ length: amountOfSkeletons })}
									<Skeleton class="h-12 shrink-0 rounded-control" />
								{/each}
							{/if}
						{/if}

						<CustomTopicManagement />
					</ScrollableWrapper>
				</div>
			{:else if selectedTopicTab === 'saved'}
				<div
					class="absolute -inset-2 flex min-h-0 flex-col gap-2 overflow-hidden p-2"
					data-testid={E2E_TEST_IDS.createConversation.topicPickerSavedPanel}
				>
					{#if savedTabTopics.length === 0}
						<StatusPanel
							variant="information"
							class="w-full shrink-0 rounded-control border border-dashed border-line bg-surface py-10"
							header={m['features.conversation.create.step-3.topic_picker.saved_empty.header']()}
							description={m['features.conversation.create.step-3.topic_picker.saved_empty.description']()}
							descriptionClass="content-long"
						/>
					{:else}
						<ScrollableWrapper wrapperClass="-m-2 min-h-0 flex-1" contentClass="gap-2 p-2">
							{#each savedTabTopics as topic, i (topic)}
								<TopicRow
									index={i}
									{topic}
									isPinned={topicBuckets.pinned.includes(topic)}
									isSelected={getCreateConversationPayload().topic === topic}
									onclick={() => selectTopic(topic)}
								/>
							{/each}
						</ScrollableWrapper>
					{/if}
				</div>
			{/if}
		{/key}
	</div>
</section>
