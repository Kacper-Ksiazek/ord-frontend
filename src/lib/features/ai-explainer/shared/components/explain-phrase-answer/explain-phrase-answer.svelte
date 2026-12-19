<script lang="ts">
	import { fade } from 'svelte/transition';
	import { Lightbulb, ListChecks, Repeat2, Sparkles } from 'lucide-svelte';
	import { Button } from '$lib/components/buttons/button';
	import { SectionHeader } from '$lib/components/layout';
	import { StreamingCaret } from '$lib/components/utils/ai-text-skeleton';
	import * as m from '$lib/paraglide/messages.js';
	import type { ExplainPhraseFollowUpAction } from '$aiExplainer/types';
	import type { ExplainPhraseFlow } from '$aiExplainer/shared/services/use-explain-phrase-flow.svelte';
	import type { ExplainPanelTestIds } from '$aiExplainer/testing/test-ids';
	import { ExplainPhraseStreamSkeleton } from '../explain-phrase-stream-skeleton';
	import EmphasizedText from './components/emphasized-text.svelte';
	import FollowUpTextSection from './components/follow-up-text-section.svelte';
	import ExampleListItem from '../explain-phrase-example-item.svelte';
	import SimilarExpressionsList from './components/similar-expressions-list.svelte';

	interface Props {
		flow: ExplainPhraseFlow;
		testIds: ExplainPanelTestIds;
		/** Heading level of the phrase title; sections sit one level below it. */
		titleTag?: 'h1' | 'h2' | 'h3';
	}

	let { flow, testIds, titleTag = 'h3' }: Props = $props();

	const sectionLevel = $derived(titleTag === 'h1' ? 'h2' : 'h3');

	const phrase = $derived(flow.explainedPhrase || flow.phrase.trim());
	const isStreamingExplanation = $derived(flow.isStreaming && flow.streamTarget === 'explanation');
	const isStreamingSimpler = $derived(flow.isStreaming && flow.streamTarget === 'simpler');
	const showExamples = $derived(
		flow.view.examples.length > 0 ||
			flow.view.examplePartial.length > 0 ||
			flow.showMoreExamplesContent
	);
	function sectionLabelFor(action: ExplainPhraseFollowUpAction): string {
		switch (action) {
			case 'COMMON_MISTAKES':
				return m['features.ai-explainer.explain-popover.common_mistakes_section']();
			case 'IN_MY_LANGUAGE':
				return m['features.ai-explainer.explain-popover.in_my_language_section']();
			case 'USED_WITH':
				return m['features.ai-explainer.explain-popover.used_with_section']();
			default:
				return actionLabel(action);
		}
	}

	function actionLabel(action: ExplainPhraseFollowUpAction): string {
		switch (action) {
			case 'SIMPLER':
				return m['features.ai-explainer.explain-popover.actions.SIMPLER']();
			case 'MORE_EXAMPLES':
				return m['features.ai-explainer.explain-popover.actions.MORE_EXAMPLES']();
			case 'SIMILAR_EXPRESSIONS':
				return m['features.ai-explainer.explain-popover.actions.SIMILAR_EXPRESSIONS']();
			case 'COMMON_MISTAKES':
				return m['features.ai-explainer.explain-popover.actions.COMMON_MISTAKES']();
			case 'IN_MY_LANGUAGE':
				return m['features.ai-explainer.explain-popover.actions.IN_MY_LANGUAGE']();
			case 'USED_WITH':
				return m['features.ai-explainer.explain-popover.actions.USED_WITH']();
		}
	}
</script>

{#snippet sectionLabel(text: string, icon: typeof Sparkles)}
	<SectionHeader {icon} title={text} level={sectionLevel} />
{/snippet}

<article class="flex flex-col gap-6">
	<!-- Streaming text is not a live region (it would re-announce on every token); this announces start and end once. -->
	<p class="sr-only" role="status">
		{#if flow.isStreaming}
			{m['features.ai-explainer.explain-popover.explaining']()}
		{:else if flow.view.explanation}
			{m['features.ai-explainer.explain-popover.answer_ready']()}
		{/if}
	</p>

	{#if phrase}
		<header>
			<svelte:element this={titleTag} class="heading-3 min-w-0 break-words">
				{phrase}
			</svelte:element>
		</header>
	{/if}

	<section>
		{#if flow.showExplanationSkeleton}
			<ExplainPhraseStreamSkeleton variant="explanation" {testIds} />
		{:else if flow.view.explanation || isStreamingExplanation}
			<p
				data-testid={testIds.explanation}
				class="message-body text-base whitespace-pre-wrap text-ink"
				aria-busy={isStreamingExplanation}
			>
				<EmphasizedText
					content={flow.view.explanation}
				/>{#if isStreamingExplanation && !flow.view.examplePartial && flow.view.examples.length === 0}<StreamingCaret
					/>{/if}
			</p>
		{:else}
			<p class="message-body text-base text-ink-muted">
				{m['features.ai-explainer.explain-popover.answer_empty']()}
			</p>
		{/if}
	</section>

	{#if showExamples}
		<section class="flex flex-col gap-2.5">
			{@render sectionLabel(m['features.ai-explainer.explain-popover.examples_label'](), ListChecks)}
			<ul class="flex flex-col gap-3">
				{#each flow.view.examples as example, index (index)}
					<ExampleListItem
						{example}
						{phrase}
						language={flow.language}
						audioId={`explain-example-${index}`}
						dataTestId={testIds.example(index)}
					/>
				{/each}
				{#if flow.view.examplePartial}
					<ExampleListItem
						example={flow.view.examplePartial}
						{phrase}
						language={flow.language}
						audioId={`explain-example-partial-${flow.view.examples.length}`}
						streaming={isStreamingExplanation}
					/>
				{/if}
				{#each flow.extraExamples.examples as example, index (`more-${index}-${example}`)}
					<ExampleListItem
						{example}
						{phrase}
						language={flow.language}
						audioId={`explain-more-example-${flow.view.examples.length + index}`}
					/>
				{/each}
				{#if flow.extraExamples.partial}
					<ExampleListItem
						example={flow.extraExamples.partial}
						{phrase}
						language={flow.language}
						audioId={`explain-more-example-partial-${flow.view.examples.length + flow.extraExamples.examples.length}`}
						streaming={flow.isStreaming && flow.streamTarget === 'examples'}
					/>
				{/if}
				{#if flow.isStreaming && flow.streamTarget === 'examples' && !flow.extraExamples.partial}
					<ExplainPhraseStreamSkeleton variant="more-examples" {testIds} />
				{/if}
			</ul>
		</section>
	{/if}

	{#if flow.showSimplerContent}
		<section
			class="flex flex-col gap-1.5 rounded-card bg-accent-soft p-4"
			in:fade={{ duration: 200 }}
		>
			{@render sectionLabel(m['features.ai-explainer.explain-popover.simpler_section'](), Lightbulb)}
			{#if isStreamingSimpler && !flow.simplerText}
				<ExplainPhraseStreamSkeleton variant="simpler" {testIds} />
			{:else}
				<p class="message-body text-base whitespace-pre-wrap text-ink">
					<EmphasizedText content={flow.simplerText} />{#if isStreamingSimpler}<StreamingCaret />{/if}
				</p>
			{/if}
		</section>
	{/if}

	{#if flow.showSimilarContent}
		<section class="flex flex-col gap-2.5" in:fade={{ duration: 200 }}>
			{@render sectionLabel(m['features.ai-explainer.explain-popover.similar_section'](), Repeat2)}
			{#if flow.showSimilarSkeleton}
				<ExplainPhraseStreamSkeleton variant="similar" {testIds} />
			{:else}
				<SimilarExpressionsList {flow} />
			{/if}
		</section>
	{/if}

	{#each flow.textSections as section (section.action)}
		<FollowUpTextSection
			action={section.action}
			label={sectionLabelFor(section.action)}
			level={sectionLevel}
			text={section.text}
			isStreaming={section.isStreaming}
		/>
	{/each}

	{#if flow.availableFollowUps.length > 0}
		<footer
			class="flex flex-wrap items-center gap-3 border-t border-line-subtle pt-4"
			in:fade={{ delay: 150, duration: 200 }}
		>
			<span class="mr-1 text-sm text-ink-muted">
				{m['features.ai-explainer.explain-popover.follow_up_label']()}
			</span>
			{#each flow.availableFollowUps as action (action)}
				<Button
					type="OUTLINED"
					variant="TEXT"
					class="gap-2"
					dataTestId={testIds.followUp(action)}
					disabled={!flow.canTriggerFollowUp}
					onClick={() => flow.handleFollowUp(action)}
				>
					<Sparkles class="size-3.5 shrink-0" aria-hidden="true" />
					{actionLabel(action)}
				</Button>
			{/each}
		</footer>
	{/if}
</article>
