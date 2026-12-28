<script lang="ts">
	import type { ConversationMessageMistake } from '$conversations/types';
	import type { AiAdviceBaseBlock } from '../../ai-advice-base/ai-advice.types';
	import AiAdviceBase from '../../ai-advice-base/ai-advice-base.svelte';
	import { Check, X } from 'lucide-svelte';

	interface Props {
		mistake: ConversationMessageMistake;
	}

	const { mistake }: Props = $props();

	function toBlocks(mistake: ConversationMessageMistake): {
		headerBlocks: AiAdviceBaseBlock[];
		bodyBlocks: AiAdviceBaseBlock[];
	} {
		return {
			headerBlocks: [
				{
					type: 'badges',
					badges: [
						{
							text: mistake.errorType ?? ''
						}
					],
					severity: mistake.severity
						? {
								value: mistake.severity
							}
						: undefined
				},
				{
					type: 'text',
					label: 'Phrase',
					text: mistake.phrase ?? '',
					Icon: X,
					iconClass: 'text-danger',
					iconBgClass: 'bg-danger/10'
				},
				{
					type: 'text',
					label: 'Correct form',
					text: mistake.correctForm ?? '',
					Icon: Check,
					iconClass: 'text-score-perfect',
					iconBgClass: 'bg-score-perfect/10'
				}
			],
			bodyBlocks: [
				{
					type: 'text',
					label: 'Explanation',
					text: mistake.explanation ?? ''
				}
			]
		};
	}

	const color = 'red' as const;
	const { headerBlocks, bodyBlocks } = $derived(toBlocks(mistake));
</script>

<AiAdviceBase {color} {headerBlocks} {bodyBlocks} />
