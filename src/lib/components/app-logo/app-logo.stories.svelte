<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { AppLogo } from './index';

	const { Story } = defineMeta({
		title: 'Components/Brand/App logo',
		component: AppLogo,
		tags: ['autodocs'],
		args: { size: 'lg' },
		argTypes: {
			size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('img', { name: 'ORD' })).toBeInTheDocument();
	}}
/>

<Story name="Sizes">
	{#snippet template()}
		<div class="flex items-end gap-6">
			<AppLogo size="sm" />
			<AppLogo size="md" />
			<AppLogo size="lg" />
			<AppLogo size="xl" />
		</div>
	{/snippet}
</Story>
