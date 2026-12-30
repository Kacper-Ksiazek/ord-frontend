<script lang="ts">
	import type { ConversationMessageSuggestion } from '$conversations/types';
	import type { AiAdviceBaseBlock } from '../../ai-advice-base/ai-advice.types';
	import { SUGGESTION_TYPE_ICONS_MAP } from '$conversations/pages/session/constants/user-message-analysis/subcategory-icons';
	import { ArrowRight } from 'lucide-svelte';
	import AiAdviceBase from '../../ai-advice-base/ai-advice-base.svelte';

	interface Props {
		suggestion: ConversationMessageSuggestion;
	}

	const { suggestion }: Props = $props();

	function toBlocks(suggestion: ConversationMessageSuggestion): {
		headerBlocks: AiAdviceBaseBlock[];
		bodyBlocks: AiAdviceBaseBlock[];
	} {
		const suggestionType = suggestion.suggestionType;

		return {
			headerBlocks: [
				{
					type: 'translation',
					label: 'Original',
					translation: {
						text: suggestion.original ?? '',
						badges: suggestionType
							? [
									{
										text: suggestionType,
										Icon: SUGGESTION_TYPE_ICONS_MAP[suggestionType]
									}
								]
							: []
					}
				},
				{
					type: 'examples',
					label: 'Alternatives',
					examples: suggestion.alternatives ?? [],
					Icon: ArrowRight
				}
			],
			bodyBlocks: [
				{
					type: 'text',
					label: 'Explanation',
					text: suggestion.explanation ?? ''
				}
			]
		};
	}

	const color = 'blue' as const;
	const { headerBlocks, bodyBlocks } = $derived(toBlocks(suggestion));
</script>

<AiAdviceBase {color} {headerBlocks} {bodyBlocks} />
