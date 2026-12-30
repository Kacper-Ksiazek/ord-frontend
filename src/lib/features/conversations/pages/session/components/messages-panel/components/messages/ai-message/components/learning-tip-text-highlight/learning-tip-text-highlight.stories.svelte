<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, screen, waitFor } from 'storybook/test';
	import LearningTipTextHighlight from './learning-tip-text-highlight.svelte';

	const { Story } = defineMeta({
		title: 'Features/Conversations/Learning tip highlight',
		component: LearningTipTextHighlight,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			id: 'highlight',
			highlightType: 'PHRASES',
			highlightedText: 'fresh air',
			learningTips: {
				phraseTips: [
					{
						phrase: 'fresh air',
						phraseType: 'LITERAL',
						register: 'NEUTRAL',
						meaning: 'Clean, pleasant outdoor air.'
					}
				]
			}
		}
	});
</script>

<Story
	name="Flows inline in sentence"
	tags={['!visual']}
	parameters={{ layout: 'padded' }}
	play={async ({ canvas }) => {
		const lead = canvas.getByText(/That sounds like a lovely way to/);
		const highlight = canvas.getByRole('button', { name: /fresh air/ });
		const leadBox = lead.getBoundingClientRect();
		const hiBox = highlight.getBoundingClientRect();

		expect(Math.abs(leadBox.top - hiBox.top)).toBeLessThan(6);
		expect(hiBox.left).toBeGreaterThan(leadBox.left);
	}}
>
	<p class="max-w-3xl text-base leading-relaxed text-ink">
		That sounds like a lovely way to
		<LearningTipTextHighlight
			id="inline-flow"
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
	name="Opens on hover"
	play={async ({ canvas, userEvent }) => {
		const highlight = canvas.getByRole('button', { name: /fresh air/ });

		await userEvent.hover(highlight);
		await expect(await screen.findByText('Clean, pleasant outdoor air.')).toBeInTheDocument();
		await userEvent.unhover(highlight);
		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
	}}
/>

<Story
	name="Opens on click and Enter"
	play={async ({ canvas, userEvent }) => {
		const highlight = canvas.getByRole('button', { name: /fresh air/ });
		const expectClosed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

		await userEvent.click(highlight);
		await expect(await screen.findByText('Clean, pleasant outdoor air.')).toBeInTheDocument();
		await userEvent.keyboard('{Escape}');
		await expectClosed();

		highlight.focus();
		await userEvent.keyboard('{Enter}');
		await expect(await screen.findByText('Clean, pleasant outdoor air.')).toBeInTheDocument();
		await userEvent.keyboard('{Escape}');
		await expectClosed();
	}}
/>
