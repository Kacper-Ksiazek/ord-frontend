<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import type { AggregatedAnalysisItem } from '../utils/aggregate-analysis';
	import ReviewItem from './review-item.svelte';

	const base = { searchableText: '', createdAt: new Date('2026-01-01'), messageOrder: 0 };

	const mistake: AggregatedAnalysisItem = {
		...base,
		type: 'MISTAKES',
		phrase: 'have went',
		explanation: 'With “last weekend” use the simple past.',
		data: {
			phrase: 'have went',
			correctForm: 'went',
			errorType: 'GRAMMAR',
			severity: 'MODERATE',
			explanation: 'With “last weekend” use the simple past.'
		}
	};
	const strength: AggregatedAnalysisItem = {
		...base,
		type: 'STRENGTHS',
		phrase: 'It was well worth the climb.',
		explanation: 'A natural way to say that the effort paid off.',
		data: { phrase: 'It was well worth the climb.', strengthType: 'FLUENCY' }
	};
	const suggestion: AggregatedAnalysisItem = {
		...base,
		type: 'SUGGESTIONS',
		phrase: 'I like mountains very much.',
		explanation: 'Both sound more natural in a chat.',
		data: {
			original: 'I like mountains very much.',
			alternatives: ['I love the mountains.', 'I’m really into the mountains.'],
			suggestionType: 'STRUCTURE'
		}
	};

	const { Story } = defineMeta({
		title: 'Features/Conversations/Review item',
		component: ReviewItem,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { item: mistake, showKind: true, defaultExpandState: false }
	});
</script>

{#snippet template(args: {
	item: AggregatedAnalysisItem;
	showKind: boolean;
	defaultExpandState: boolean;
})}
	<ul class="max-w-xl"><ReviewItem {...args} /></ul>
{/snippet}

<Story
	name="Mistake"
	{template}
	play={async ({ canvas, userEvent }) => {
		const row = canvas.getByRole('button', { name: /have went/ });

		await expect(row).toHaveAttribute('aria-expanded', 'false');
		await userEvent.click(row);
		await expect(row).toHaveAttribute('aria-expanded', 'true');
		await expect(await canvas.findByText(/use the simple past/)).toBeInTheDocument();
	}}
/>

<Story name="Strength" args={{ item: strength }} {template} />

<Story name="Suggestion" args={{ item: suggestion, defaultExpandState: true }} {template} />
