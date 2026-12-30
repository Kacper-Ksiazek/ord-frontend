<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import LearningTipTextHighlight from './learning-tip-text-highlight.svelte';

	const { Story } = defineMeta({
		title: 'Features/Conversations/Learning tip highlight/Evidence',
		component: LearningTipTextHighlight,
		tags: ['!visual'],
		parameters: {
			layout: 'padded',
			viewport: { defaultViewport: 'desktop1440' }
		},
		args: {
			id: 'highlight-evidence',
			highlightType: 'VOCABULARY',
			highlightedText: 'have a chance to',
			learningTips: {
				vocabularyTips: [
					{
						word: 'have a chance to',
						definition: 'to be able to do something',
						wordType: 'PHRASE',
						exampleSentences: ['We **have a chance to** win.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'mieć okazję'
					}
				],
				phraseTips: [
					{
						phrase: 'have a chance to',
						phraseType: 'LITERAL',
						meaning: 'an opportunity to do something',
						exampleSentences: ['You **have a chance to** unwind.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'mieć okazję'
					}
				],
				grammarTips: []
			}
		}
	});
</script>

<!-- Mocked tip data for local evidence only — not production. -->
<Story name="Mocked dual-hint phrase" parameters={{ chromatic: { disableSnapshot: false } }}>
	<p class="message-body max-w-2xl text-base leading-relaxed text-ink">
		You might
		<LearningTipTextHighlight
			id="highlight-evidence"
			highlightType="VOCABULARY"
			highlightedText="have a chance to"
			learningTips={{
				vocabularyTips: [
					{
						word: 'have a chance to',
						definition: 'to be able to do something',
						wordType: 'PHRASE',
						exampleSentences: ['We **have a chance to** win.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'mieć okazję'
					}
				],
				phraseTips: [
					{
						phrase: 'have a chance to',
						phraseType: 'LITERAL',
						meaning: 'an opportunity to do something',
						exampleSentences: ['You **have a chance to** unwind.'],
						register: 'NEUTRAL',
						nativeLanguageEquivalent: 'mieć okazję'
					}
				],
				grammarTips: []
			}}
		/>
		relax ?
	</p>
</Story>
