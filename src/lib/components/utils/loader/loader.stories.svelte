<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Loader } from './index';

	const { Story } = defineMeta({
		title: 'Components/Feedback/Loader',
		component: Loader,
		tags: ['autodocs'],
		args: { barClass: '', wrapperClass: '' },
		argTypes: {
			barClass: { control: 'text', description: 'Merged onto each bar, e.g. `h-12 w-3`.' },
			wrapperClass: { control: 'text' }
		}
	});
</script>

<Story name="Playground" />

<Story name="Sizes">
	{#snippet template()}
		<div class="flex items-end gap-10">
			<Loader />
			<Loader barClass="h-16 w-4" wrapperClass="gap-1.5" />
			<Loader barClass="h-8 w-2" wrapperClass="gap-1" />
		</div>
	{/snippet}
</Story>
