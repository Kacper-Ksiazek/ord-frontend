<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, waitFor } from 'storybook/test';
	import { Carousel } from './index';

	interface Lesson {
		id: string;
		title: string;
		level: string;
	}

	const lessons: Lesson[] = Array.from({ length: 9 }, (_, index) => ({
		id: `lesson-${index + 1}`,
		title: `Lesson ${index + 1}`,
		level: ['Beginner', 'Intermediate', 'Advanced'][index % 3]
	}));

	const { Story } = defineMeta({
		title: 'Components/Navigation/Carousel',
		component: Carousel<Lesson>,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: {
			items: lessons,
			getKey: (item: Lesson) => item.id,
			ariaLabel: 'Lessons',
			previousLabel: 'Previous lessons',
			nextLabel: 'Next lessons',
			controls: 'arrows'
		},
		argTypes: {
			controls: { control: 'inline-radio', options: ['arrows', 'indicators'] }
		}
	});
</script>

{#snippet lessonSlide(item: Lesson)}
	<div class="flex w-full flex-col gap-1 rounded-card border border-line bg-surface p-5">
		<span class="heading-6">{item.title}</span>
		<span class="caption">{item.level}</span>
		<!-- Focusable slide content keeps the scrollable track keyboard reachable (axe). -->
		<a href="/lessons/{item.id}" class="link mt-2 text-sm">Open lesson</a>
	</div>
{/snippet}

{#snippet sectionHeader()}
	<h3 class="heading-5">Continue learning</h3>
{/snippet}

<Story
	name="Playground"
	tags={['!visual']}
	play={async ({ canvas, userEvent }) => {
		const next = await canvas.findByRole('button', { name: 'Next lessons' });
		const previous = canvas.getByRole('button', { name: 'Previous lessons' });

		await expect(previous).toBeDisabled();
		await userEvent.click(next);
		await waitFor(() => expect(previous).toBeEnabled());
	}}
>
	{#snippet template(args)}
		<Carousel {...args} slide={lessonSlide} header={sectionHeader} />
	{/snippet}
</Story>

<Story
	name="Indicators"
	args={{
		controls: 'indicators',
		pageLabel: (page: number, total: number) => `Page ${page} of ${total}`
	}}
	play={async ({ canvas, userEvent }) => {
		const second = await canvas.findByRole('button', { name: /Page 2 of/ });

		await userEvent.click(second);
		await waitFor(() => expect(second).toHaveAttribute('aria-current', 'true'));
	}}
>
	{#snippet template(args)}
		<Carousel {...args} slide={lessonSlide} />
	{/snippet}
</Story>
