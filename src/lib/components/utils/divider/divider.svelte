<script lang="ts">
	import { cn } from '$lib/utils/cn';

	interface Props {
		class?: string;
		orientation?: 'horizontal' | 'vertical';
		color?: string;
	}

	let { class: customClass = '', orientation = 'horizontal', color = 'bg-line' }: Props = $props();
</script>

<div
	class={cn(
		orientation === 'horizontal' ? 'my-2 h-px w-full' : 'mx-2 h-full w-px',
		color,
		customClass
	)}
></div>
