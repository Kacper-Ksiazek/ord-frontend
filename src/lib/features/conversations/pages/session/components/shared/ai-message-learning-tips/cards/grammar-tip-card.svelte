<script lang="ts">
	import type { AIMessageGrammarTip } from '$conversations/types';
	import { sanitizeLearningTipNativeEquivalent } from '$conversations/shared/utils/sanitize-learning-tip-native-equivalent';
	import type { AiAdviceBaseBlock } from '../../ai-advice-base/ai-advice.types';
	import AiAdviceBase from '../../ai-advice-base/ai-advice-base.svelte';

	interface Props {
		tip: AIMessageGrammarTip;
	}

	const { tip }: Props = $props();

	function toBlocks(tip: AIMessageGrammarTip): {
		headerBlocks: AiAdviceBaseBlock[];
		bodyBlocks: AiAdviceBaseBlock[];
	} {
		const register = tip.register ?? 'NEUTRAL';

		return {
			headerBlocks: [
				{
					type: 'translation',
					label: 'Phrase',
					translation: {
						text: tip.phrase ?? '',
						badges: [
							{
								text: register,
								register
							}
						]
					},
					nativeLanguage: {
						text: sanitizeLearningTipNativeEquivalent(
							tip.phrase ?? '',
							tip.exampleSentences,
							tip.nativeLanguageEquivalent
						)
					}
				}
			],
			bodyBlocks: [
				{
					type: 'text',
					label: 'Grammar Point',
					text: tip.grammarPoint ?? ''
				},
				{
					type: 'text',
					label: 'Explanation',
					text: tip.explanation ?? ''
				},
				{
					type: 'examples',
					label: 'Example Sentences',
					examples: tip.exampleSentences ?? [],
					parseBold: true,
					category: 'GRAMMAR'
				}
			]
		};
	}

	const color = 'green' as const;
	const { headerBlocks, bodyBlocks } = $derived(toBlocks(tip));
</script>

<AiAdviceBase {color} {headerBlocks} {bodyBlocks} />
