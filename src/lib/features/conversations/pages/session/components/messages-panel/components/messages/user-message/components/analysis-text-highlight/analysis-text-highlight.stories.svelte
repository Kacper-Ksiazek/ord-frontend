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
