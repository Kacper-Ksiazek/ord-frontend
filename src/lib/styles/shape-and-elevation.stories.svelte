<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';

	const { Story } = defineMeta({
		title: 'Foundations/Shape & Elevation',
		tags: ['autodocs'],
		parameters: { layout: 'padded' }
	});

	// Radius and shadow scales from the `@theme` blocks in `src/app.css`.
	const radii = [
		{
			className: 'rounded-full',
			usage: 'Actions, pills, chips, progress bars',
			shape: 'h-10 w-full'
		},
		{ className: 'rounded-control', usage: 'Fields, selects, menus', shape: 'h-24' },
		{ className: 'rounded-card', usage: 'Panels, cards, dialogs', shape: 'h-24' },
		{ className: 'rounded-chip', usage: 'kbd and tiny inline marks', shape: 'h-10 w-16' }
	];

	// Elevation is only for layers that float above the page; resting surfaces use `border-line`.
	const shadows = [
		{ className: 'shadow-raised', usage: 'Menus, popovers', legacy: false },
		{ className: 'shadow-overlay', usage: 'Dialogs, toasts', legacy: false },
		{ className: 'shadow-soft', usage: 'Legacy: use border-line instead', legacy: true }
	];
</script>

<Story name="Radius">
	<div class="grid w-full max-w-4xl grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-6">
		{#each radii as radius (radius.className)}
			<div class="flex flex-col gap-3">
				<div class="flex h-24 items-center">
					<div class={['border border-line bg-surface', radius.shape, radius.className]}></div>
				</div>
				<code class="label-bold">.{radius.className}</code>
				<span class="caption">{radius.usage}</span>
			</div>
		{/each}
	</div>
</Story>

<Story name="Elevation">
	<!-- Resting panels are separated by borders, not shadows; the shadows below are for floating layers. -->
	<div class="grid w-full max-w-4xl grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-6">
		{#each shadows as shadow (shadow.className)}
			<div class="flex flex-col gap-3">
				<div class={['h-24 rounded-card bg-surface', shadow.className]}></div>
				<code class="label-bold">
					.{shadow.className}
					{#if shadow.legacy}<span class="caption">(legacy)</span>{/if}
				</code>
				<span class="caption">{shadow.usage}</span>
			</div>
		{/each}
	</div>
</Story>
