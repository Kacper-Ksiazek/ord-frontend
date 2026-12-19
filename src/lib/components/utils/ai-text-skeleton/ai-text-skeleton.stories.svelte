<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { AiTextSkeleton, StreamingCaret } from './index';

	const { Story } = defineMeta({
		title: 'Components/Feedback/AI text skeleton',
		component: AiTextSkeleton,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { label: 'Explaining…', size: 'md', lines: ['100%', '94%', '68%'] },
		argTypes: {
			size: { control: 'inline-radio', options: ['sm', 'md'] },
			lines: { control: 'object' },
			label: { control: 'text' }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		const status = canvas.getByRole('status', { name: 'Explaining…' });

		await expect(status).toHaveAttribute('aria-busy', 'true');
	}}
>
	{#snippet template(args)}
		<div class="w-96">
			<AiTextSkeleton {...args} />
		</div>
	{/snippet}
</Story>

<Story name="Variants">
	{#snippet template()}
		<div class="grid w-full max-w-2xl gap-6 sm:grid-cols-2">
			<AiTextSkeleton label="Body size" size="md" />
			<AiTextSkeleton label="Secondary size" size="sm" lines={['100%', '80%']} />
			<AiTextSkeleton lines={['90%', '55%']} />
			<p class="text-base text-ink-body">
				Text that is still streaming in<StreamingCaret />
			</p>
		</div>
	{/snippet}
</Story>
