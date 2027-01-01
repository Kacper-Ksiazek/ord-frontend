<script lang="ts">
	import { isMobile } from '$lib/utils/breakpoints.svelte';
	import { MobileTopBar, Sidebar } from './components';

	const { children } = $props();

	let mainScrollEl = $state<HTMLElement | null>(null);

	/** Prevent horizontal drift when crossing the mobile breakpoint with a scrolled wide layout. */
	$effect(() => {
		void isMobile.current;
		mainScrollEl?.scrollTo({ left: 0 });
		if (typeof document !== 'undefined') {
			document.documentElement.scrollLeft = 0;
			document.body.scrollLeft = 0;
		}
	});
</script>

<div class="flex h-dvh min-w-0 max-w-full overflow-x-hidden bg-canvas">
	<Sidebar />

	<div
		bind:this={mainScrollEl}
		class="flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto"
	>
		<MobileTopBar />

		<!-- Phones: subtract the h-14 top bar so full-height screens (session) fit the viewport. -->
		<main class="min-h-[calc(100%-3.5rem)] w-full min-w-0 md:min-h-full">
			{@render children()}
		</main>
	</div>
</div>
