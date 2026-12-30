<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, screen, waitFor } from 'storybook/test';
	import AnalysisTextHighlight from './analysis-text-highlight.svelte';

	const { Story } = defineMeta({
		title: 'Features/Conversations/Analysis highlight',
		component: AnalysisTextHighlight,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			id: 'highlight',
			highlightType: 'MISTAKES',
			highlightedText: 'have went',
			analysis: {
				mistakes: [
					{
						phrase: 'have went',
						correctForm: 'went',
						errorType: 'GRAMMAR',
						severity: 'MODERATE',
						explanation: 'Use the simple past.'
					}
				],
				strengths: [
					{ phrase: 'have went', strengthType: 'FLUENCY', explanation: 'The story is easy to follow.' }
				]
			}
		}
	});
</script>

<Story
	name="Flows inline in sentence"
	parameters={{ layout: 'padded' }}
	play={async ({ canvas }) => {
		const highlights = canvas.getAllByRole('button', { name: /have saw|very good movie/ });
		expect(highlights.length).toBeGreaterThanOrEqual(2);

		const first = highlights[0].getBoundingClientRect();
		const second = highlights[1].getBoundingClientRect();

		expect(Math.abs(first.top - second.top)).toBeLessThan(4);
	}}
>
	<p class="max-w-3xl text-base leading-relaxed text-ink">
		<AnalysisTextHighlight
			id="inline-i"
			highlightType="MISTAKES"
			highlightedText="I"
			analysis={{
				mistakes: [
					{
						phrase: 'I',
						correctForm: 'I',
						errorType: 'GRAMMAR',
						severity: 'LOW',
						explanation: 'mock'
					}
				]
			}}
		/>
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

<Story
	name="Opens on click and Enter"
	play={async ({ canvas, userEvent }) => {
		const highlight = canvas.getByRole('button', { name: /have went/ });
		const expectClosed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

		await userEvent.click(highlight);
		await expect(await screen.findByText('Use the simple past.')).toBeInTheDocument();
		await userEvent.click(highlight);
		await expect(await screen.findByText('The story is easy to follow.')).toBeInTheDocument();
		await userEvent.keyboard('{Escape}');
		await expectClosed();

		highlight.focus();
		await userEvent.keyboard('{Enter}');
		await expect(await screen.findByText('Use the simple past.')).toBeInTheDocument();
		await userEvent.keyboard('{Escape}');
		await expectClosed();
	}}
/>
