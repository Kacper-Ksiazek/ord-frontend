<script lang="ts">
	import { Sparkles } from 'lucide-svelte';
	import { focusOnMount } from '$games/shared/utils/focus-on-mount';
	import { E2E_TEST_IDS } from '$games/testing/test-ids';
	import AiSkeleton from '$lib/components/utils/ai-skeleton.svelte';

	interface Props {
		title: string;
		description: string;
	}

	let { title, description }: Props = $props();
</script>

<div class="mx-auto flex w-full max-w-2xl flex-col gap-4" data-testid={E2E_TEST_IDS.shell.loading}>
	<!-- Focused, because it replaces the button that was just pressed; this also reads it out. -->
	<div
		tabindex="-1"
		class="flex flex-col items-center gap-2 py-4 text-center outline-none"
		{@attach focusOnMount}
	>
		<Sparkles class="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<div class="min-w-0">
			<p class="heading-6">{title}</p>
			<p class="text-sm text-ink-muted">{description}</p>
		</div>
	</div>

	<div class="flex flex-col" aria-hidden="true">
		{#each ['h-4 w-3/5', 'h-4 w-4/5', 'h-4 w-1/2', 'h-4 w-2/3'] as textLine (textLine)}
			<div class="flex flex-col items-center gap-3 py-4">
				<AiSkeleton class={textLine} />
				<AiSkeleton class="h-10 w-full rounded-control" />
			</div>
		{/each}
	</div>
</div>
