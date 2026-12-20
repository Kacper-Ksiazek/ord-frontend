<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect } from 'storybook/test';
	import { OrdLogo } from './index';

	const { Story } = defineMeta({
		title: 'Components/Brand/ORD logo',
		component: OrdLogo,
		tags: ['autodocs'],
		args: { size: 'lg', mode: 'mark', animate: false, ariaLabel: 'ORD' },
		argTypes: {
			size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
			mode: { control: 'inline-radio', options: ['mark', 'lockup'] },
			animate: {
				control: 'boolean',
				description: 'Plays the draw-in once on mount. Reduced motion shows the final state.'
			}
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('img', { name: 'ORD' })).toBeInTheDocument();
	}}
/>

<Story name="Mark and lockup">
	{#snippet template()}
		<div class="flex items-end gap-8">
			<OrdLogo size="md" mode="mark" ariaLabel="ORD mark" />
			<OrdLogo size="md" mode="lockup" ariaLabel="ORD lockup" />
			<OrdLogo size="lg" mode="mark" ariaLabel="ORD mark, large" />
			<OrdLogo size="lg" mode="lockup" ariaLabel="ORD lockup, large" />
		</div>
	{/snippet}
</Story>

<Story name="Animated" args={{ animate: true, mode: 'lockup' }} />
