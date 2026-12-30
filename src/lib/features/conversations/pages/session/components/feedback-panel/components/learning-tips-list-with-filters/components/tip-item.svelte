<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { parseBoldText } from '$lib/utils/text/parse-bold-text';
	import { BrowseItem } from '../../../shared/browse-item';
	import { PHRASE_TYPE_LABELS, REGISTER_LABELS } from '../../../shared/browse-labels';
	import type { AggregatedLearningTip } from '../utils/aggregate-learning-tips';
	import { sanitizeLearningTipNativeEquivalent } from '$conversations/shared/utils/sanitize-learning-tip-native-equivalent';

	interface Props {
		tip: AggregatedLearningTip;
		/** Off when the list already shows one kind only. */
		showKind: boolean;
		defaultExpandState: boolean;
	}

	const { tip, showKind, defaultExpandState }: Props = $props();

	const KIND_LABELS: Record<AggregatedLearningTip['type'], () => string> = {
		GRAMMAR: m['features.conversation.session.summary.browse.kinds.grammar'],
		VOCABULARY: m['features.conversation.session.summary.browse.kinds.word'],
		PHRASES: m['features.conversation.session.summary.browse.kinds.phrase']
	};

	const meta = $derived([
		...(showKind ? [KIND_LABELS[tip.type]()] : []),
		...(tip.type === 'PHRASES' && tip.data.phraseType
			? [PHRASE_TYPE_LABELS[tip.data.phraseType]()]
			: []),
		REGISTER_LABELS[tip.register]()
	]);

	const translation = $derived.by(() => {
		if (tip.type === 'VOCABULARY') {
			return tip.data.nativeLanguageEquivalent?.trim();
		}

		const phrase = tip.data.phrase;

		return sanitizeLearningTipNativeEquivalent(
			phrase ?? '',
			tip.data.exampleSentences,
			tip.data.nativeLanguageEquivalent
		);
	});

	const explanations = $derived.by(() => {
		if (tip.type === 'GRAMMAR') return [tip.data.grammarPoint, tip.data.explanation];
		if (tip.type === 'VOCABULARY') return [tip.data.definition, tip.data.usageNote];

		return [tip.data.meaning];
	});
</script>

<BrowseItem {meta} {defaultExpandState}>
	{#snippet heading()}
		<span class="block font-medium">{tip.phrase}</span>
		{#if translation}
			<span class="block text-sm text-ink-muted">{translation}</span>
		{/if}
	{/snippet}

	{#snippet details()}
		{#each explanations as explanation, index (index)}
			{#if explanation?.trim()}
				<p>{explanation}</p>
			{/if}
		{/each}

		{#if tip.data.exampleSentences?.length}
			<ul class="flex flex-col gap-1.5 text-ink">
				{#each tip.data.exampleSentences as sentence, sentenceIndex (sentenceIndex)}
					<li>
						{#each parseBoldText(sentence) as part, partIndex (partIndex)}{#if part.bold}<strong
									class="font-semibold">{part.text}</strong
								>{:else}{part.text}{/if}{/each}
					</li>
				{/each}
			</ul>
		{/if}
	{/snippet}
</BrowseItem>
