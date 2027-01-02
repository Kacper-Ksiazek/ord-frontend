<script lang="ts">
	import { useQueryClient } from '@tanstack/svelte-query';
	import { learningLanguageSwitchStore } from '$auth/stores';
	import { getLanguageSwitchQueryFetchCount } from '$auth/utils/is-language-switch-query-fetching';
	import { isMobile } from '$lib/utils/breakpoints.svelte';
	import { cn } from '$lib/utils/cn';
	import { E2E_TEST_IDS } from '$appLayouts/testing/test-ids';
	import { MobileTopBar, Sidebar } from './components';

	const { children } = $props();

	const queryClient = useQueryClient();
	let mainScrollEl = $state<HTMLElement | null>(null);

	const isMainContentBlocked = $derived(learningLanguageSwitchStore.isMainContentBlocked);

	/** Prevent horizontal drift when crossing the mobile breakpoint with a scrolled wide layout. */
	$effect(() => {
		void isMobile.current;
		mainScrollEl?.scrollTo({ left: 0 });
		if (typeof document !== 'undefined') {
			document.documentElement.scrollLeft = 0;
			document.body.scrollLeft = 0;
		}
	});

	$effect(() => {
		const phase = learningLanguageSwitchStore.phase;

		if (phase !== 'data') {
			return;
		}

		const tryFinish = () => {
			if (getLanguageSwitchQueryFetchCount(queryClient) === 0) {
				learningLanguageSwitchStore.finish();
			}
		};

		tryFinish();

		const unsubscribe = queryClient.getQueryCache().subscribe(tryFinish);

		return () => unsubscribe();
	});
</script>

<div class="flex h-dvh max-w-full overflow-x-hidden bg-canvas">
	<Sidebar />

	<div
		bind:this={mainScrollEl}
		class="flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto"
	>
		<MobileTopBar />

		<!-- Phones: subtract the h-14 top bar so full-height screens (session) fit the viewport. -->
		<main
			data-testid={E2E_TEST_IDS.privateLayout.mainContent}
			class={cn(
				'min-h-[calc(100%-3.5rem)] w-full min-w-0 transition-opacity md:min-h-full',
				isMainContentBlocked && 'pointer-events-none opacity-50'
			)}
			inert={isMainContentBlocked}
			aria-busy={isMainContentBlocked}
		>
			{@render children()}
		</main>
	</div>
</div>
