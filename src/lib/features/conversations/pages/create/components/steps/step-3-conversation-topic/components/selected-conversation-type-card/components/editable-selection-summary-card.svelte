<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Panel } from '$lib/components/layout';

	interface Props {
		label: string;
		/** The inline editor, normally a `DropdownSelect` (replaces #75's modal editing). */
		children: Snippet;
	}

	let { label, children }: Props = $props();
</script>

<Panel as="div" padding="none" gap="sm" class="min-w-0 flex-1 justify-center px-4 py-3">
	<p class="caption">{label}</p>
	{@render children()}
</Panel>
