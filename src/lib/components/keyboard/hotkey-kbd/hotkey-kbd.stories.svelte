<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { HotkeyKbd } from './index';

	const { Story } = defineMeta({
		title: 'Components/Keyboard/Hotkey kbd',
		component: HotkeyKbd,
		tags: ['autodocs'],
		args: { hotkey: 'Mod+K', disabled: false },
		argTypes: {
			hotkey: { control: 'text' },
			disabled: { control: 'boolean' }
		}
	});
</script>

<Story name="Playground" />

<Story name="Variants">
	{#snippet template()}
		<div class="flex flex-col gap-3 text-sm text-ink-body">
			<div class="flex items-center gap-3">
				<span class="w-32">Modifier + letter</span>
				<HotkeyKbd hotkey="Mod+K" />
			</div>
			<div class="flex items-center gap-3">
				<span class="w-32">Modifier + arrow</span>
				<HotkeyKbd hotkey="Mod+ArrowRight" />
			</div>
			<div class="flex items-center gap-3">
				<span class="w-32">Single key</span>
				<HotkeyKbd hotkey="Escape" />
			</div>
			<div class="flex items-center gap-3">
				<span class="w-32">Disabled</span>
				<HotkeyKbd hotkey="Mod+Enter" disabled />
			</div>
		</div>
	{/snippet}
</Story>
