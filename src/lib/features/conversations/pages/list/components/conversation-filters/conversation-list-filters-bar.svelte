<script lang="ts">
	import Input from '$lib/components/forms/input/input.svelte';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { DropdownSelect, type DropdownSelectOption } from '$lib/components/forms/dropdown-select';
	import { ConversationListFiltersState } from '../../state/conversation-list-state.svelte';
	import { ClockIcon, MessageSquare, RotateCcw, SearchIcon } from 'lucide-svelte';
	import type { ConversationListFilters } from '../../state/conversation-list-state.svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import { getConversationTypeLabel } from '$conversations/shared/utils';
	import type { ConversationType } from '$conversations/types';

	interface Props {
		filtersState: ConversationListFiltersState;
		hideClearButton?: boolean;
	}

	let { filtersState, hideClearButton = false }: Props = $props();

	const CONVERSATION_TYPE_VALUES: ConversationType[] = [
		'SMALL_TALK',
		'SCENARIO_ROLEPLAY',
		'EXAM_PRACTICE',
		'TOPIC_EXPLORATION',
		'OXFORD_DEBATE'
	];

	const RECENCY_BUCKETS: DropdownSelectOption<ConversationListFilters['recencyBucket']>[] = [
		{ label: m['features.conversation.list.filters.all'](), value: null },
		{ label: m['features.conversation.list.filters.recency.TODAY'](), value: 'TODAY' },
		{ label: m['features.conversation.list.filters.recency.YESTERDAY'](), value: 'YESTERDAY' },
		{ label: m['features.conversation.list.filters.recency.THIS_WEEK'](), value: 'THIS_WEEK' },
		{ label: m['features.conversation.list.filters.recency.THIS_MONTH'](), value: 'THIS_MONTH' },
		{ label: m['features.conversation.list.filters.recency.LATER'](), value: 'LATER' }
	];

	const CONVERSATION_TYPES: DropdownSelectOption<ConversationListFilters['type']>[] = [
		{ label: m['features.conversation.list.filters.all'](), value: null },
		...CONVERSATION_TYPE_VALUES.map((type) => ({
			label: getConversationTypeLabel(type),
			value: type
		}))
	];
</script>

<div
	class="mb-4 flex min-w-0 flex-wrap items-center gap-2"
	data-testid={E2E_TEST_IDS.conversations.filters}
>
	<Input
		dataTestId={E2E_TEST_IDS.conversations.filterSearch}
		debounced
		bind:value={filtersState.filters.search}
		type="search"
		placeholder={m['features.conversation.list.filters.search_placeholder']()}
		class="w-full sm:min-w-[12rem] sm:flex-1 sm:basis-[16rem]"
		leftAdornment={SearchIcon}
	/>

	<div class="min-w-0 flex-1 basis-[7rem] sm:w-[220px] sm:flex-none">
		<DropdownSelect
			dataTestId={E2E_TEST_IDS.conversations.filterRecency}
			bind:value={filtersState.filters.recencyBucket}
			options={RECENCY_BUCKETS}
			ariaLabel={m['features.conversation.list.filters.recency_aria']()}
			buttonClass="w-full min-w-0"
		>
			{#snippet icon()}
				<ClockIcon class="size-4 text-ink-muted" />
			{/snippet}
		</DropdownSelect>
	</div>

	<div class="min-w-0 flex-1 basis-[7rem] sm:w-[320px] sm:flex-none">
		<DropdownSelect
			dataTestId={E2E_TEST_IDS.conversations.filterType}
			bind:value={filtersState.filters.type}
			options={CONVERSATION_TYPES}
			ariaLabel={m['features.conversation.list.filters.type_aria']()}
			buttonClass="w-full min-w-0"
		>
			{#snippet icon()}
				<MessageSquare class="size-4 text-ink-muted" />
			{/snippet}
		</DropdownSelect>
	</div>

	{#if !hideClearButton}
		<IconButton
			dataTestId={E2E_TEST_IDS.conversations.filterClear}
			onClick={() => filtersState.clearFilters()}
			icon={RotateCcw}
			ariaLabel={m['features.conversation.list.filters.clear']()}
			tooltip={m['features.conversation.list.filters.clear']()}
			variant="TEXT"
			type="OUTLINED"
			disabled={!filtersState.hasActiveFilters}
		/>
	{/if}
</div>
