<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import type { AggregatedLearningTip } from '../utils/aggregate-learning-tips';
	import TipItem from './tip-item.svelte';

	const base = { searchableText: '', createdAt: new Date('2026-01-01'), messageOrder: 0 };

	const phrase: AggregatedLearningTip = {
		...base,
		type: 'PHRASES',
		phrase: 'right up my street',
		register: 'COLLOQUIAL',
		data: {
			phrase: 'right up my street',
			phraseType: 'IDIOMATIC',
			register: 'COLLOQUIAL',
			nativeLanguageEquivalent: 'w moim guście',
			meaning: 'Exactly the kind of thing you like.',
			exampleSentences: ['A quiet hike is **right up my street**.']
		}
	};
	const grammar: AggregatedLearningTip = {
		...base,
		type: 'GRAMMAR',
		phrase: 'we were walking all day',
		register: 'NEUTRAL',
		data: {
			phrase: 'we were walking all day',
			register: 'NEUTRAL',
			nativeLanguageEquivalent: 'chodziliśmy przez cały dzień',
			grammarPoint: 'Past continuous',
			explanation: 'It stresses how long the walk took.',
			exampleSentences: ['It **was raining** all morning.']
		}
	};

	const { Story } = defineMeta({
		title: 'Features/Conversations/Tip item',
		component: TipItem,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { tip: phrase, showKind: true, defaultExpandState: false }
	});
</script>

{#snippet template(args: {
	tip: AggregatedLearningTip;
	showKind: boolean;
	defaultExpandState: boolean;
})}
	<ul class="max-w-xl"><TipItem {...args} /></ul>
{/snippet}

<Story name="Phrase" {template} />

<Story name="Grammar, open" args={{ tip: grammar, defaultExpandState: true }} {template} />
