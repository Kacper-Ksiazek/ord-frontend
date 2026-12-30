<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import LearningTipTextHighlight from '../../ai-message/components/learning-tip-text-highlight/learning-tip-text-highlight.svelte';
	import AnalysisTextHighlight from '../../user-message/components/analysis-text-highlight/analysis-text-highlight.svelte';

	const { Story } = defineMeta({
		title: 'Features/Conversations/Inline highlight layout',
		tags: ['!visual'],
		parameters: { layout: 'padded' }
	});
</script>

<Story
	name="AI phrase flows inline"
	play={async ({ canvas }) => {
		const sentence = canvas.getByTestId('ai-inline-sentence');
		const highlight = canvas.getByRole('button', { name: /fresh air/ });
		const sentenceBox = sentence.getBoundingClientRect();
		const hiBox = highlight.getBoundingClientRect();

		expect(Math.abs(sentenceBox.top - hiBox.top)).toBeLessThan(24);
		expect(hiBox.bottom).toBeLessThanOrEqual(sentenceBox.bottom + 4);
	}}
>
	<p class="max-w-3xl text-base leading-relaxed text-ink" data-testid="ai-inline-sentence">
		That sounds like a lovely way to
		<LearningTipTextHighlight
			id="inline-flow-ai"
			highlightType="PHRASES"
			highlightedText="fresh air"
			learningTips={{
				phraseTips: [
					{
						phrase: 'fresh air',
						phraseType: 'LITERAL',
						register: 'NEUTRAL',
						meaning: 'Clean, pleasant outdoor air.'
					}
				]
			}}
		/>!
	</p>
</Story>

<Story
	name="User analysis highlights share a line"
	play={async ({ canvas }) => {
		const mistake = canvas.getByRole('button', { name: /have saw/i });
		const strength = canvas.getByRole('button', { name: /very good movie/i });
		const mistakeBox = mistake.getBoundingClientRect();
		const strengthBox = strength.getBoundingClientRect();

		expect(Math.abs(mistakeBox.top - strengthBox.top)).toBeLessThan(6);
	}}
>
	<p class="max-w-3xl text-base leading-relaxed text-ink" data-testid="user-inline-sentence">
		I
		<AnalysisTextHighlight
			id="inline-mistake"
			highlightType="MISTAKES"
			highlightedText="have saw"
			analysis={{
				mistakes: [
					{
						phrase: 'have saw',
						correctForm: 'saw',
						errorType: 'GRAMMAR',
						severity: 'MODERATE',
						explanation: 'Use the simple past.'
					}
				]
			}}
		/>
		a
		<AnalysisTextHighlight
			id="inline-strength"
			highlightType="STRENGTHS"
			highlightedText="very good movie"
			analysis={{
				strengths: [
					{
						phrase: 'very good movie',
						strengthType: 'VOCABULARY',
						explanation: 'Clear vocabulary.'
					}
				]
			}}
		/>
		yesterday.
	</p>
</Story>
