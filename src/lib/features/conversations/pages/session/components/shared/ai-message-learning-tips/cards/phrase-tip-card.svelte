<script lang="ts">
	import type { AIMessagePhraseTip } from '$conversations/types';
	import { sanitizeLearningTipNativeEquivalent } from '$conversations/shared/utils/sanitize-learning-tip-native-equivalent';
	import type { AiAdviceBaseBlock } from '../../ai-advice-base/ai-advice.types';
	import { PHRASE_TYPE_ICONS_MAP } from '$conversations/pages/session/constants/ai-message-learning-tips/subcategory-icons';
	import AiAdviceBase from '../../ai-advice-base/ai-advice-base.svelte';

	interface Props {
		tip: AIMessagePhraseTip;
	}

	const { tip }: Props = $props();

	function getPhraseTypeLabel(phraseType: 'LITERAL' | 'IDIOMATIC'): string {
		return phraseType === 'IDIOMATIC' ? 'Idiomatic' : 'Literal';
	}

	function toBlocks(tip: AIMessagePhraseTip): {
		headerBlocks: AiAdviceBaseBlock[];
		bodyBlocks: AiAdviceBaseBlock[];
	} {
		const phraseType = tip.phraseType ?? 'LITERAL';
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
								text: getPhraseTypeLabel(phraseType),
								Icon: PHRASE_TYPE_ICONS_MAP[phraseType]
							},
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
					label: 'Meaning',
					text: tip.meaning ?? ''
				},
				{
					type: 'examples',
					label: 'Example Sentences',
					examples: tip.exampleSentences ?? [],
					parseBold: true,
					category: 'PHRASES'
				}
			]
		};
	}

	const color = 'purple' as const;
	const { headerBlocks, bodyBlocks } = $derived(toBlocks(tip));
</script>

<AiAdviceBase {color} {headerBlocks} {bodyBlocks} />
