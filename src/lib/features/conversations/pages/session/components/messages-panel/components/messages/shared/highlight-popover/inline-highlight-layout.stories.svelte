<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import InlineHighlightLayoutHost from './inline-highlight-layout-host.svelte';

	function assertPunctuationAttachedToHighlight(
		sentence: HTMLElement,
		highlightWord: string,
		punctuation: string
	) {
		const collapsed = sentence.textContent?.replace(/\s+/g, ' ') ?? '';

		expect(collapsed).toContain(`${highlightWord}${punctuation}`);
		expect(collapsed).not.toContain(`${highlightWord} ${punctuation}`);

		const trigger = [...sentence.querySelectorAll<HTMLElement>('[role="button"]')].find((el) =>
			(el.textContent ?? '').includes(highlightWord)
		);

		expect(trigger).toBeTruthy();
		if (!trigger) return;

		let highlightRoot: HTMLElement = trigger;
		while (highlightRoot.parentElement && highlightRoot.parentElement !== sentence) {
			highlightRoot = highlightRoot.parentElement;
		}

		const rootRect = highlightRoot.getBoundingClientRect();
		const probeX = rootRect.right + 0.5;
		const probeY = rootRect.top + rootRect.height / 2;
		const after = document.elementFromPoint(probeX, probeY);

		if (after && sentence.contains(after)) {
			const afterRect = after.getBoundingClientRect();
			expect(afterRect.left - rootRect.right).toBeLessThan(4);
		}
	}

	const { Story } = defineMeta({
		title: 'Features/Conversations/Inline highlight layout',
		tags: ['!visual'],
		parameters: { layout: 'padded' }
	});
</script>

<Story
	name="AI unwind exclamation attached"
	play={async ({ canvas }) => {
		const message = await canvas.findByTestId('ai-message-0');
		const sentence = message.querySelector('.message-body') as HTMLElement;
		assertPunctuationAttachedToHighlight(sentence, 'unwind', '!');
	}}
>
	<InlineHighlightLayoutHost variant="ai" />
</Story>

<Story
	name="AI disappointing question attached"
	play={async ({ canvas }) => {
		const message = await canvas.findByTestId('ai-message-0');
		const sentence = message.querySelector('.message-body') as HTMLElement;
		assertPunctuationAttachedToHighlight(sentence, 'disappointing', '?');
	}}
>
	<InlineHighlightLayoutHost variant="ai" />
</Story>

<Story
	name="User highlights share a line"
	play={async ({ canvas }) => {
		const sentence = canvas
			.getByTestId('user-message-1')
			.querySelector('.message-body') as HTMLElement;
		const mistake = [...sentence.querySelectorAll('[role="button"]')].find((el) =>
			/have saw/i.test(el.textContent ?? '')
		) as HTMLElement;
		const strength = [...sentence.querySelectorAll('[role="button"]')].find((el) =>
			/very good movie/i.test(el.textContent ?? '')
		) as HTMLElement;

		expect(mistake).toBeTruthy();
		expect(strength).toBeTruthy();
		expect(
			Math.abs(mistake.getBoundingClientRect().top - strength.getBoundingClientRect().top)
		).toBeLessThan(6);
	}}
>
	<InlineHighlightLayoutHost variant="user" />
</Story>
