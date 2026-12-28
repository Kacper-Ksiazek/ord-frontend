<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { BrowseItem } from '../../../shared/browse-item';
	import { SEVERITY_LABELS, TOPIC_LABELS } from '../../../shared/browse-labels';
	import type { AggregatedAnalysisItem } from '../utils/aggregate-analysis';

	interface Props {
		item: AggregatedAnalysisItem;
		/** Off when the list already shows one kind only. */
		showKind: boolean;
		defaultExpandState: boolean;
	}

	const { item, showKind, defaultExpandState }: Props = $props();

	const meta = $derived.by(() => {
		const labels: (string | false | undefined)[] = [];

		if (item.type === 'MISTAKES') {
			const { errorType, severity } = item.data;
			labels.push(
				showKind && m['features.conversation.session.summary.browse.kinds.mistake'](),
				errorType && TOPIC_LABELS[errorType](),
				severity && SEVERITY_LABELS[severity]()
			);
		} else if (item.type === 'STRENGTHS') {
			const { strengthType } = item.data;
			labels.push(
				showKind && m['features.conversation.session.summary.browse.kinds.strength'](),
				strengthType && TOPIC_LABELS[strengthType]()
			);
		} else {
			const { suggestionType } = item.data;
			labels.push(
				showKind && m['features.conversation.session.summary.browse.kinds.suggestion'](),
				suggestionType && TOPIC_LABELS[suggestionType]()
			);
		}

		return labels.filter((label) => typeof label === 'string');
	});
</script>

<BrowseItem {meta} {defaultExpandState}>
	{#snippet heading()}
		{#if item.type === 'MISTAKES'}
			<span class="sr-only">{m['features.conversation.session.summary.browse.item.wrong']()}</span>
			<del class="text-ink-muted decoration-danger">{item.phrase}</del>
			<span class="sr-only">{m['features.conversation.session.summary.browse.item.correct']()}</span>
			<strong class="font-semibold underline decoration-score-high decoration-2 underline-offset-4"
				>{item.data.correctForm}</strong
			>
		{:else if item.type === 'SUGGESTIONS'}
			<span class="sr-only">{m['features.conversation.session.summary.browse.item.you_wrote']()}</span>
			<span class="block text-ink-muted">{item.phrase}</span>
			<span class="sr-only"
				>{m['features.conversation.session.summary.browse.item.try_instead']()}</span
			>
			{#each item.data.alternatives ?? [] as alternative, index (index)}
				<span class="block font-medium">{alternative}</span>
			{/each}
		{:else}
			<span class="font-medium">{item.phrase}</span>
		{/if}
	{/snippet}

	{#snippet details()}
		<p>{item.explanation}</p>
	{/snippet}
</BrowseItem>
