<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { RemoteImage } from './index';

	// Local fixtures only (no network): an inline SVG that loads, and a payload that cannot decode.
	const loadedSrc = `data:image/svg+xml;utf8,${encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="#d9d9d9"/><circle cx="80" cy="64" r="28" fill="#8c8c8c"/><rect x="36" y="104" width="88" height="40" rx="20" fill="#8c8c8c"/></svg>'
	)}`;
	const brokenSrc = 'data:image/png;base64,AAAA';

	const { Story } = defineMeta({
		title: 'Components/Media/Remote image',
		component: RemoteImage,
		tags: ['autodocs'],
		args: { src: loadedSrc, alt: 'Profile photo', class: 'size-24 rounded-full' },
		argTypes: {
			src: { control: 'text' },
			alt: { control: 'text' },
			class: { control: 'text', description: 'Sets the size and the radius the image is clipped to.' },
			loading: { control: 'inline-radio', options: ['eager', 'lazy'] }
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		const image = await canvas.findByRole('img', { name: 'Profile photo' });

		await expect(image).toBeVisible();
	}}
/>

<Story name="Shapes and failure">
	{#snippet template()}
		<div class="flex items-center gap-6">
			<RemoteImage src={loadedSrc} alt="Rounded control" class="size-20 rounded-control" />
			<RemoteImage src={loadedSrc} alt="Card" class="h-20 w-32 rounded-card" />
			<RemoteImage src={brokenSrc} alt="" class="size-20 rounded-control" />
		</div>
	{/snippet}
</Story>
