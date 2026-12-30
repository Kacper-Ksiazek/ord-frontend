<script lang="ts">
	import type {
		CompactConversationMessage,
		LearningTipCategory,
		PhraseType,
		TipRegister
	} from '$conversations/types';
	import * as m from '$lib/paraglide/messages.js';
	import { DropdownSelect } from '$lib/components/forms/dropdown-select';
	import type { DropdownSelectOption } from '$lib/components/forms/dropdown-select';
	import type {
		CategoryOption,
		FilterableItem,
		FilterBase
	} from '../../shared/analysis-list-with-filters-base/types/utility-types';
	import AnalysisListWithFiltersBase from '../../shared/analysis-list-with-filters-base/analysis-list-with-filters-base.svelte';
	import { getSidepanelContext } from '$conversations/pages/session/contexts/sidepanel-context.svelte';
	import { PHRASE_TYPE_LABELS, REGISTER_LABELS } from '../../shared/browse-labels';
	import TipItem from './components/tip-item.svelte';
	import {
		aggregateLearningTips,
		type AggregatedLearningTip
	} from './utils/aggregate-learning-tips';

	type Data = AggregatedLearningTip;
	type Category = LearningTipCategory | 'ALL';
	type Subcategory = PhraseType | null;
	type LearningTipsFilters = FilterBase<Category, Subcategory> & {
		register: TipRegister | 'ALL';
	};

	interface Props {
		data: CompactConversationMessage | CompactConversationMessage[];
	}

	const { data }: Props = $props();

	const sidepanelContext = getSidepanelContext();

	const defaultLearningTipsFilters: LearningTipsFilters = {
		category: 'ALL',
		subcategory: null,
		searchQuery: '',
		defaultExpandState: false,
		register: 'ALL'
	};

	let filters = $state<LearningTipsFilters>({ ...defaultLearningTipsFilters });

	const registerOptions: DropdownSelectOption<TipRegister | 'ALL'>[] = [
		{ label: m['features.conversation.session.summary.browse.all_registers'](), value: 'ALL' },
		{ label: REGISTER_LABELS.FORMAL(), value: 'FORMAL' },
		{ label: REGISTER_LABELS.NEUTRAL(), value: 'NEUTRAL' },
		{ label: REGISTER_LABELS.COLLOQUIAL(), value: 'COLLOQUIAL' }
	];

	function evaluateCustomFilters(
		item: FilterableItem<Data, Category, Subcategory>,
		f: LearningTipsFilters
	): boolean {
		if (f.register === 'ALL') return true;

		return item.data.register === f.register;
	}

	const aggregatedTips = $derived.by<FilterableItem<Data, Category, Subcategory>[]>(() => {
		const messageOrderFilter =
			sidepanelContext.summaryTab === 'learning-tips' ? sidepanelContext.filterMessageOrder : null;

		return aggregateLearningTips(Array.isArray(data) ? data : [data])
			.filter((tip) => messageOrderFilter == null || tip.messageOrder === messageOrderFilter)
			.map((tip) => {
				const subcategory: Subcategory = tip.type === 'PHRASES' ? (tip.data.phraseType ?? null) : null;

				return {
					data: tip,
					category: tip.type,
					subcategory,
					searchableText: tip.searchableText
				} satisfies FilterableItem<Data, Category, Subcategory>;
			});
	});

	const { categoriesCounter, subcategoriesCounter } = $derived.by(() => {
		const categoriesCounter: Record<Category, number> = {
			ALL: aggregatedTips.length,
			GRAMMAR: 0,
			VOCABULARY: 0,
			PHRASES: 0
		};

		const subcategoriesCounter: Record<NonNullable<Subcategory>, number> = {
			LITERAL: 0,
			IDIOMATIC: 0
		};

		for (const tip of aggregatedTips) {
			categoriesCounter[tip.category]++;

			if (tip.subcategory) {
				subcategoriesCounter[tip.subcategory]++;
			}
		}

		return { categoriesCounter, subcategoriesCounter };
	});

	const categories = $derived<CategoryOption<Category, Subcategory>[]>([
		{
			id: 'ALL',
			title: m['features.conversation.session.summary.browse.all'](),
			count: categoriesCounter.ALL
		},
		{
			id: 'GRAMMAR',
			title: m['features.conversation.session.summary.browse.filters.grammar'](),
			count: categoriesCounter.GRAMMAR
		},
		{
			id: 'VOCABULARY',
			title: m['features.conversation.session.summary.browse.filters.vocabulary'](),
			count: categoriesCounter.VOCABULARY
		},
		{
			id: 'PHRASES',
			title: m['features.conversation.session.summary.browse.filters.phrases'](),
			count: categoriesCounter.PHRASES,
			subcategories: [
				{ id: 'LITERAL', title: PHRASE_TYPE_LABELS.LITERAL(), count: subcategoriesCounter.LITERAL },
				{
					id: 'IDIOMATIC',
					title: PHRASE_TYPE_LABELS.IDIOMATIC(),
					count: subcategoriesCounter.IDIOMATIC
				}
			]
		}
	]);
</script>

<AnalysisListWithFiltersBase
	items={aggregatedTips}
	{categories}
	bind:filters
	defaultFilters={defaultLearningTipsFilters}
	{evaluateCustomFilters}
	itemKey={(item) =>
		`${item.data.messageOrder}-${item.data.type}-${item.data.phrase}-${item.data.searchableText.slice(0, 24)}`}
	emptyTitle={m['features.conversation.session.summary.browse.empty.tips_title']()}
	emptyDescription={m['features.conversation.session.summary.browse.empty.tips']()}
>
	{#snippet customFilters()}
		<DropdownSelect
			value={filters.register}
			onValueChange={(v) => (filters.register = v as TipRegister | 'ALL')}
			options={registerOptions}
			ariaLabel={m['features.conversation.session.summary.browse.register_filter']()}
			buttonClass="w-auto shrink-0 border-0 bg-transparent px-0 hover:bg-transparent"
		/>
	{/snippet}

	{#snippet listItem({ item, defaultExpandState })}
		<TipItem tip={item.data} showKind={filters.category === 'ALL'} {defaultExpandState} />
	{/snippet}
</AnalysisListWithFiltersBase>
