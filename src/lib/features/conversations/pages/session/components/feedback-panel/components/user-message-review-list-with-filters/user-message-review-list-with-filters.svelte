<script lang="ts">
	import type { CompactConversationMessage } from '$conversations/types';
	import type {
		ConversationMessageMistakeSeverity,
		ConversationMessageSuggestionType
	} from '$conversations/types';
	import type { MessageAnalysisCriteria } from '$conversations/types';
	import * as m from '$lib/paraglide/messages.js';
	import type {
		CategoryOption,
		FilterableItem,
		FilterBase
	} from '../../shared/analysis-list-with-filters-base/types/utility-types';
	import { aggregateAnalysis, type AggregatedAnalysisItem } from './utils/aggregate-analysis';
	import AnalysisListWithFiltersBase from '../../shared/analysis-list-with-filters-base/analysis-list-with-filters-base.svelte';
	import { getSidepanelContext } from '$conversations/pages/session/contexts/sidepanel-context.svelte';
	import { SEVERITY_LABELS, TOPIC_LABELS } from '../../shared/browse-labels';
	import ReviewItem from './components/review-item.svelte';

	type Data = AggregatedAnalysisItem;
	type Category = MessageAnalysisCriteria | 'ALL';
	type Subcategory = ConversationMessageMistakeSeverity | ConversationMessageSuggestionType | null;

	interface Props {
		data: CompactConversationMessage | CompactConversationMessage[];
	}

	const { data }: Props = $props();

	const sidepanelContext = getSidepanelContext();

	const defaultFilters: FilterBase<Category, Subcategory> = {
		category: 'ALL',
		subcategory: null,
		searchQuery: '',
		defaultExpandState: false
	};

	let filters = $state({ ...defaultFilters });

	const aggregatedAnalyses = $derived.by<FilterableItem<Data, Category, Subcategory>[]>(() => {
		const messageOrderFilter =
			sidepanelContext.summaryTab === 'analysis' ? sidepanelContext.filterMessageOrder : null;

		return aggregateAnalysis(Array.isArray(data) ? data : [data])
			.filter((item) => messageOrderFilter == null || item.messageOrder === messageOrderFilter)
			.map((item: AggregatedAnalysisItem) => {
				const subcategory: Subcategory = (() => {
					if (item.type === 'MISTAKES') {
						return item.data.severity ?? null;
					}
					if (item.type === 'SUGGESTIONS') {
						return item.data.suggestionType ?? null;
					}

					return null;
				})();

				return {
					data: item,
					category: item.type,
					subcategory,
					searchableText: item.searchableText
				} satisfies FilterableItem<Data, Category, Subcategory>;
			});
	});

	const { categoriesCounter, subcategoriesCounter } = $derived.by(() => {
		const categoriesCounter: Record<Category, number> = {
			ALL: aggregatedAnalyses.length,
			MISTAKES: 0,
			STRENGTHS: 0,
			SUGGESTIONS: 0
		};

		const subcategoriesCounter: Record<NonNullable<Subcategory>, number> = {
			MINOR: 0,
			MODERATE: 0,
			CRITICAL: 0,
			VOCABULARY: 0,
			STRUCTURE: 0
		};

		for (const item of aggregatedAnalyses) {
			categoriesCounter[item.category]++;

			if (item.subcategory) {
				subcategoriesCounter[item.subcategory]++;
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
			id: 'MISTAKES',
			title: m['features.conversation.session.summary.browse.filters.mistakes'](),
			count: categoriesCounter.MISTAKES,
			subcategories: [
				{ id: 'MINOR', title: SEVERITY_LABELS.MINOR(), count: subcategoriesCounter.MINOR },
				{ id: 'MODERATE', title: SEVERITY_LABELS.MODERATE(), count: subcategoriesCounter.MODERATE },
				{ id: 'CRITICAL', title: SEVERITY_LABELS.CRITICAL(), count: subcategoriesCounter.CRITICAL }
			]
		},
		{
			id: 'STRENGTHS',
			title: m['features.conversation.session.summary.browse.filters.strengths'](),
			count: categoriesCounter.STRENGTHS
		},
		{
			id: 'SUGGESTIONS',
			title: m['features.conversation.session.summary.browse.filters.suggestions'](),
			count: categoriesCounter.SUGGESTIONS,
			subcategories: [
				{ id: 'VOCABULARY', title: TOPIC_LABELS.VOCABULARY(), count: subcategoriesCounter.VOCABULARY },
				{ id: 'STRUCTURE', title: TOPIC_LABELS.STRUCTURE(), count: subcategoriesCounter.STRUCTURE }
			]
		}
	]);
</script>

<AnalysisListWithFiltersBase
	items={aggregatedAnalyses}
	{categories}
	bind:filters
	{defaultFilters}
	itemKey={(item) =>
		`${item.data.messageOrder}-${item.data.type}-${item.data.phrase}-${item.searchableText.slice(0, 24)}`}
	emptyTitle={m['features.conversation.session.summary.browse.empty.review_title']()}
	emptyDescription={m['features.conversation.session.summary.browse.empty.review']()}
>
	{#snippet listItem({ item, defaultExpandState })}
		<ReviewItem item={item.data} showKind={filters.category === 'ALL'} {defaultExpandState} />
	{/snippet}
</AnalysisListWithFiltersBase>
