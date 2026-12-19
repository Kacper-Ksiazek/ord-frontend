<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Home } from 'lucide-svelte';
	import { expect, fn } from 'storybook/test';
	import { Breadcrumb } from './index';

	const { Story } = defineMeta({
		title: 'Components/Navigation/Breadcrumb',
		component: Breadcrumb,
		tags: ['autodocs'],
		args: {
			crumbs: [
				{ label: 'Home', icon: Home, href: '/' },
				{ label: 'Conversations', href: '/conversations' },
				{ label: 'Ordering coffee' }
			]
		}
	});
</script>

<Story
	name="Playground"
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
		await expect(canvas.getByText('Ordering coffee')).toHaveAttribute('aria-current', 'page');
	}}
/>

<Story
	name="With click handlers"
	args={{
		crumbs: [
			{ label: 'Words', onClick: fn() },
			{ label: 'Inbox', onClick: fn() },
			{ label: 'ephemeral' }
		]
	}}
	play={async ({ canvas, userEvent, args }) => {
		await userEvent.click(canvas.getByRole('button', { name: 'Inbox' }));
		await expect(args.crumbs[1].onClick).toHaveBeenCalledTimes(1);
	}}
/>
