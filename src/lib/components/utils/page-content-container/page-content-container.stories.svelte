<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { PageContentContainer } from './index';

	const { Story } = defineMeta({
		title: 'Components/Layout/Page content container',
		component: PageContentContainer,
		tags: ['autodocs'],
		parameters: { layout: 'fullscreen' },
		args: { layout: 'narrow' },
		argTypes: {
			layout: { control: 'inline-radio', options: ['narrow', 'wide', 'superwide'] }
		}
	});
</script>

{#snippet pageHeader()}
	<h1 class="heading-3">Words</h1>
{/snippet}

<Story name="Playground">
	{#snippet template(args)}
		<PageContentContainer layout={args.layout} header={pageHeader}>
			<div class="flex-1 rounded-card border border-line bg-surface p-5 text-sm text-ink-body">
				Page content. The container centers it, caps the width per layout and adds the page padding.
			</div>
		</PageContentContainer>
	{/snippet}
</Story>

<Story name="Wide with side panel" args={{ layout: 'wide' }}>
	{#snippet template(args)}
		<PageContentContainer layout={args.layout} header={pageHeader}>
			<div class="flex-1 rounded-card border border-line bg-surface p-5 text-sm text-ink-body">
				Main column
			</div>
			<div class="w-72 rounded-card border border-line bg-surface p-5 text-sm text-ink-body">
				Side panel
			</div>
		</PageContentContainer>
	{/snippet}
</Story>
