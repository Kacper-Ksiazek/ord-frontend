<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { AmbientBackground } from './index';

	const { Story } = defineMeta({
		title: 'Components/Media/Ambient background',
		component: AmbientBackground,
		tags: ['autodocs'],
		parameters: { layout: 'padded' },
		args: { contained: true },
		argTypes: {
			contained: {
				control: 'boolean',
				description: 'Fills the nearest positioned ancestor instead of the viewport.'
			}
		}
	});
</script>

<!-- Decorative and aria-hidden. The story keeps it contained so it does not cover the Storybook UI. -->
<Story name="Playground">
	{#snippet template()}
		<div
			class="relative flex h-80 w-full max-w-3xl items-center justify-center overflow-hidden rounded-card border border-line bg-canvas"
		>
			<AmbientBackground contained />
			<div class="relative z-10 rounded-card border border-line bg-surface p-5">
				<h3 class="heading-6">Welcome back</h3>
				<p class="caption">Content sits above the backdrop.</p>
			</div>
		</div>
	{/snippet}
</Story>
