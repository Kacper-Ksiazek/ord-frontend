<script lang="ts">
	import ToastItem from './toast-item.svelte';
	import { toastStore } from './toast.store.svelte';
	import { toastViewportStore } from './toast-viewport.svelte';
</script>

<div
	class="pointer-events-none fixed z-[100] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2"
	style:right="{toastViewportStore.rightPx}px"
	style:bottom="{toastViewportStore.bottomPx}px"
	aria-live="polite"
	aria-relevant="additions"
>
	{#each toastStore.toasts as toast (toast.id)}
		<ToastItem {toast} />
	{/each}
</div>
