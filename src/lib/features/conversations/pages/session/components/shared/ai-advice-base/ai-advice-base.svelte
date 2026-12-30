<!--
@component
Details of one correction or tip, shown in the popovers of the chat. The Review and Tips lists use
`BrowseItem` instead.
-->
<script lang="ts">
	import './ai-advice-base.css';
	import type { AiAdviceBaseProps } from './ai-advice.types';
	import { getTailwindColorTheme } from '$conversations/shared/utils/get-tailwind-colors';
	import BlockRenderer from './blocks/block-renderer.svelte';

	const { headerBlocks, bodyBlocks, color }: AiAdviceBaseProps = $props();

	const baseTheme = $derived(getTailwindColorTheme(color));
	const theme = $derived({
		...baseTheme,
		iconColor: baseTheme.adviceIconColor
	});
</script>

<div class="analysis-card-container relative">
	{#each [headerBlocks, bodyBlocks] as blocks, index (index)}
		<div class="flex flex-col gap-4">
			{#each blocks as block (block)}
				<BlockRenderer {block} {theme} />
			{/each}
		</div>
	{/each}
</div>
