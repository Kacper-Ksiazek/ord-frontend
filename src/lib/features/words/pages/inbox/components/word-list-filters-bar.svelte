<script lang="ts">
	import { Popover } from 'bits-ui';
	import { Button } from '$lib/components/buttons/button';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { Pill } from '$lib/components/data-display';
	import {
		buttonShapeClasses,
		getButtonTextColorClasses,
		getButtonTypeVariantClasses
	} from '$lib/styles/control-appearance';
	import Input from '$lib/components/forms/input/input.svelte';
	import { Divider } from '$lib/components/utils/divider';
	import { DropdownMultiSelect } from '$lib/components/forms/dropdown-multi-select';
	import { WordsListFiltersState } from '../state/words-list-filters-state.svelte';
	import { createBanksQuery } from '$words/api-client';
	import {
		WORD_EXTRA_MARK_OPTIONS,
		getWordTypeSelectOptions
	} from '$words/shared/constants/enum-values';
	import { getWordTypeSwatchDotClasses } from '$words/shared/constants/word-type-styles';
	import { getWordExtraMarkIcon } from '$words/shared/constants/word-extra-mark-styles';
	import BankGroupColorDot from '$words/shared/components/bank-group-color-dot.svelte';
	import type { WordExtraMark, WordType } from '$words/types';
	import type { DropdownMultiSelectOption } from '$lib/components/forms/dropdown-multi-select';
	import { Bookmark, Heart, ListFilter, RotateCcw, SearchIcon, Tag, Type } from 'lucide-svelte';
	import { E2E_TEST_IDS } from '$words/testing/test-ids';
	import * as m from '$lib/paraglide/messages.js';
	import { cn } from '$lib/utils/cn';

	interface Props {
		filtersState: WordsListFiltersState;
		isSplitView?: boolean;
		bookmarkedCount?: number;
	}

	let { filtersState, isSplitView = false, bookmarkedCount = 0 }: Props = $props();

	let filtersPopoverOpen = $state(false);

	const banksQuery = createBanksQuery();

	const bankOptions = $derived(
		(banksQuery.data ?? []).map((bank) => ({
			label: bank.name,
			value: bank.id
		}))
	);

	const bankColorById = $derived.by(() => {
		const colors: Record<string, string> = {};

		for (const bank of banksQuery.data ?? []) {
			const color = bank.bankGroup?.color;
			if (color) {
				colors[bank.id] = color;
			}
		}

		return colors;
	});

	function formatCount(count: number): string {
		return count > 99 ? '99+' : String(count);
	}

	function bookmarkedHeartClass(isActive: boolean): string {
		return isActive ? 'fill-current text-score-low' : 'text-ink-muted';
	}

	type WordTypeOption = DropdownMultiSelectOption<WordType>;
	type ExtraMarkOption = DropdownMultiSelectOption<WordExtraMark>;
	type BankOption = DropdownMultiSelectOption<string>;

	const wordTypeOptions = $derived(getWordTypeSelectOptions());
</script>

{#snippet wordTypeOptionLeading(option: WordTypeOption)}
	<span class={getWordTypeSwatchDotClasses(option.value)} aria-hidden="true"></span>
{/snippet}

{#snippet extraMarkOptionLeading(option: ExtraMarkOption)}
	{@const Icon = getWordExtraMarkIcon(option.value)}
	<Icon class="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
{/snippet}

{#snippet bankOptionLeading(option: BankOption)}
	<BankGroupColorDot color={bankColorById[option.value]} />
{/snippet}

{#snippet wordTypeFilter(buttonClass: string)}
	<DropdownMultiSelect
		dataTestId={E2E_TEST_IDS.inbox.filterWordType}
		values={filtersState.filters.wordTypes}
		onValuesChange={(next) => {
			filtersState.filters.wordTypes = next;
		}}
		options={wordTypeOptions}
		placeholder={m['features.words.inbox.filters.word_type_placeholder']()}
		ariaLabel={m['features.words.inbox.filters.word_type_aria']()}
		{buttonClass}
		optionLeading={wordTypeOptionLeading}
	>
		{#snippet icon()}
			<Type class="size-4 text-ink-muted" />
		{/snippet}
	</DropdownMultiSelect>
{/snippet}

{#snippet extraMarkFilter(buttonClass: string)}
	<DropdownMultiSelect
		dataTestId={E2E_TEST_IDS.inbox.filterExtraMark}
		values={filtersState.filters.wordExtraMarks}
		onValuesChange={(next) => {
			filtersState.filters.wordExtraMarks = next;
		}}
		options={WORD_EXTRA_MARK_OPTIONS}
		placeholder={m['features.words.inbox.filters.extra_mark_placeholder']()}
		ariaLabel={m['features.words.inbox.filters.extra_mark_aria']()}
		{buttonClass}
		optionLeading={extraMarkOptionLeading}
	>
		{#snippet icon()}
			<Tag class="size-4 text-ink-muted" />
		{/snippet}
	</DropdownMultiSelect>
{/snippet}

{#snippet bankFilter(buttonClass: string)}
	{#if bankOptions.length > 0}
		<DropdownMultiSelect
			dataTestId={E2E_TEST_IDS.inbox.filterBank}
			menuAlign="end"
			values={filtersState.filters.bankIds}
			onValuesChange={(next) => {
				filtersState.filters.bankIds = next;
			}}
			options={bankOptions}
			placeholder={m['features.words.inbox.filters.bank_placeholder']()}
			ariaLabel={m['features.words.inbox.filters.bank_aria']()}
			{buttonClass}
			optionLeading={bankOptionLeading}
		>
			{#snippet icon()}
				<Bookmark class="size-4 text-ink-muted" />
			{/snippet}
		</DropdownMultiSelect>
	{/if}
{/snippet}

{#snippet bookmarkedOnlyToggle(fullWidth = false)}
	<Button
		type="OUTLINED"
		variant="TEXT"
		pressed={filtersState.filters.bookmarkedOnly}
		ariaLabel={m['features.words.inbox.filters.bookmarked_only_aria']()}
		dataTestId={E2E_TEST_IDS.inbox.filterBookmarkedOnly}
		class={fullWidth ? 'w-full justify-between' : 'shrink-0'}
		onClick={() => {
			filtersState.filters.bookmarkedOnly = !filtersState.filters.bookmarkedOnly;
		}}
	>
		<Heart
			class={cn('size-4 shrink-0', bookmarkedHeartClass(filtersState.filters.bookmarkedOnly))}
			aria-hidden="true"
		/>
		{m['features.words.inbox.filters.bookmarked_only']()}
		{#if bookmarkedCount > 0}
			<span data-testid={E2E_TEST_IDS.inbox.filterBookmarkedCount}>
				<Pill
					class={cn(
						'min-w-5 justify-center tabular-nums',
						filtersState.filters.bookmarkedOnly && 'bg-surface'
					)}
				>
					{formatCount(bookmarkedCount)}
				</Pill>
			</span>
		{/if}
	</Button>
{/snippet}

{#snippet clearFiltersButton()}
	<IconButton
		type="OUTLINED"
		variant="TEXT"
		icon={RotateCcw}
		ariaLabel={m['features.words.inbox.filters.clear']()}
		tooltip={m['features.words.inbox.filters.clear']()}
		dataTestId={E2E_TEST_IDS.inbox.filterClear}
		disabled={!filtersState.hasActiveFilters}
		onClick={() => filtersState.clearFilters()}
	/>
{/snippet}

{#snippet clearFiltersTextButton()}
	<Button
		type="OUTLINED"
		variant="DELETE"
		class="w-full"
		dataTestId={E2E_TEST_IDS.inbox.filterClear}
		disabled={!filtersState.hasActiveFilters}
		onClick={() => filtersState.clearFilters()}
	>
		<RotateCcw class="size-4 shrink-0" aria-hidden="true" />
		{m['features.words.inbox.filters.clear']()}
	</Button>
{/snippet}

{#if isSplitView}
	<div class="mb-4 flex min-w-0 flex-col gap-2" data-testid={E2E_TEST_IDS.inbox.filters}>
		<div class="flex items-center gap-2">
			<Input
				dataTestId={E2E_TEST_IDS.inbox.filterSearch}
				debounced
				bind:value={filtersState.filters.search}
				type="search"
				placeholder={m['features.words.inbox.filters.search_placeholder']()}
				class="min-w-0 flex-1"
				leftAdornment={SearchIcon}
			/>

			<Popover.Root bind:open={filtersPopoverOpen}>
				<Popover.Trigger>
					{#snippet child({ props })}
						<button
							{...props}
							type="button"
							data-testid={E2E_TEST_IDS.inbox.filterPopoverTrigger}
							aria-label={m['features.words.inbox.filters.open_aria']()}
							title={m['features.words.inbox.filters.open_aria']()}
							class={cn(
								buttonShapeClasses,
								'inline-flex size-10 shrink-0 cursor-pointer items-center justify-center p-0',
								getButtonTypeVariantClasses('OUTLINED', 'TEXT', false),
								filtersState.hasActiveFilters && 'border-ink bg-accent-soft'
							)}
						>
							<ListFilter
								class={cn('size-4 shrink-0', getButtonTextColorClasses('OUTLINED', 'TEXT', false))}
								aria-hidden="true"
							/>
						</button>
					{/snippet}
				</Popover.Trigger>

				<Popover.Portal>
					<Popover.Content
						data-testid={E2E_TEST_IDS.inbox.filterPopover}
						side="bottom"
						align="end"
						sideOffset={8}
						collisionPadding={16}
						class="overlay-surface z-50 w-[min(20rem,calc(100vw-2rem))] border border-line p-3"
					>
						<h2 class="heading-6 mb-3">
							{m['features.words.inbox.filters.popover_title']()}
						</h2>

						<div class="flex flex-col gap-2">
							{@render wordTypeFilter('w-full min-w-0')}
							{@render extraMarkFilter('w-full min-w-0')}
							{@render bankFilter('w-full min-w-0')}
							{@render bookmarkedOnlyToggle(true)}
						</div>

						<Divider class="!my-3" />
						{@render clearFiltersTextButton()}
					</Popover.Content>
				</Popover.Portal>
			</Popover.Root>
		</div>
	</div>
{:else}
	<div
		class="mb-4 flex min-w-0 flex-wrap items-center gap-2"
		data-testid={E2E_TEST_IDS.inbox.filters}
	>
		<Input
			dataTestId={E2E_TEST_IDS.inbox.filterSearch}
			debounced
			bind:value={filtersState.filters.search}
			type="search"
			placeholder={m['features.words.inbox.filters.search_placeholder']()}
			class="w-full sm:min-w-[12rem] sm:flex-1 sm:basis-[16rem]"
			leftAdornment={SearchIcon}
		/>

		<div class="min-w-0 flex-1 basis-[10rem] sm:w-[180px] sm:flex-none">
			{@render wordTypeFilter('w-full min-w-0')}
		</div>

		<div class="min-w-0 flex-1 basis-[10rem] sm:w-[200px] sm:flex-none">
			{@render extraMarkFilter('w-full min-w-0')}
		</div>

		<div class="min-w-0 flex-1 basis-[10rem] sm:w-[180px] sm:flex-none">
			{@render bankFilter('w-full min-w-0')}
		</div>

		<div class="flex shrink-0 items-center gap-2">
			{@render bookmarkedOnlyToggle()}
			{@render clearFiltersButton()}
		</div>
	</div>
{/if}
