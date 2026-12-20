<script lang="ts">
	import { fade } from 'svelte/transition';
	import { CircleAlert, Languages, Link2, Sparkles } from 'lucide-svelte';
	import { SectionHeader } from '$lib/components/layout';
	import { StreamingCaret } from '$lib/components/utils/ai-text-skeleton';
	import {
		parseCommonMistakes,
		parseUsedWith
	} from '$aiExplainer/shared/utils/parse-follow-up-sections';
	import type { ExplainPhraseFollowUpAction } from '$aiExplainer/types';
	import CommonMistakesList from './common-mistakes-list.svelte';
	import EmphasizedText from './emphasized-text.svelte';
	import UsedWithList from './used-with-list.svelte';

	interface Props {
		action: ExplainPhraseFollowUpAction;
		label: string;
		level?: 'h2' | 'h3';
		text: string;
		isStreaming: boolean;
	}

	let { action, label, level = 'h3', text, isStreaming }: Props = $props();

	const ICONS: Partial<Record<ExplainPhraseFollowUpAction, typeof Sparkles>> = {
		COMMON_MISTAKES: CircleAlert,
		IN_MY_LANGUAGE: Languages,
		USED_WITH: Link2
	};

	/** Structured layouts when the text is in the expected format; anything else stays plain text. */
	const mistakes = $derived(action === 'COMMON_MISTAKES' ? parseCommonMistakes(text) : null);
	const usedWith = $derived(action === 'USED_WITH' ? parseUsedWith(text) : []);
</script>

<section class="flex flex-col gap-2.5" in:fade={{ duration: 200 }}>
	<SectionHeader icon={ICONS[action] ?? Sparkles} title={label} {level} />
	{#if mistakes}
		<CommonMistakesList items={mistakes} {isStreaming} />
	{:else if usedWith.length > 0}
		<UsedWithList items={usedWith} {isStreaming} />
	{:else}
		<p class="message-body text-base whitespace-pre-wrap text-ink">
			<EmphasizedText content={text} />{#if isStreaming}<StreamingCaret />{/if}
		</p>
	{/if}
</section>
