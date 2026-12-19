<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Spinner } from './index';

	const { Story } = defineMeta({
		title: 'Components/Feedback/Spinner',
		component: Spinner,
		tags: ['autodocs'],
		args: { size: 'md' },
		argTypes: {
			size: { control: 'inline-radio', options: ['sm', 'md'] }
		}
	});
</script>

<Story name="Playground" />

<Story name="Sizes and color">
	{#snippet template()}
		<div class="flex items-center gap-6">
			<Spinner size="sm" />
			<Spinner size="md" />
			<span class="text-ink-muted"><Spinner size="md" /></span>
			<span class="text-danger"><Spinner size="md" /></span>
		</div>
	{/snippet}
</Story>
