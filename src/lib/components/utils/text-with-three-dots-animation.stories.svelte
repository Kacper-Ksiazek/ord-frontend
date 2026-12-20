<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import TextWithThreeDotsAnimation from './text-with-three-dots-animation.svelte';

	const { Story } = defineMeta({
		title: 'Components/Feedback/Text with three dots',
		component: TextWithThreeDotsAnimation,
		tags: ['autodocs'],
		args: { text: 'Thinking', dotsWrapperClass: '' },
		argTypes: {
			text: { control: 'text' },
			dotsWrapperClass: { control: 'text' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByText('Thinking')).toBeVisible();
	}}
/>

<Story name="Examples">
	{#snippet template()}
		<div class="flex flex-col gap-3 text-sm text-ink-muted">
			<TextWithThreeDotsAnimation text="Generating feedback" />
			<TextWithThreeDotsAnimation text="Listening" dotsWrapperClass="bg-ink" />
		</div>
	{/snippet}
</Story>
