<script lang="ts">
	import { Sparkles } from 'lucide-svelte';
	import { E2E_TEST_IDS } from '$games/testing/test-ids';
	import { Panel } from '$lib/components/layout';
	import AiSkeleton from '$lib/components/utils/ai-skeleton.svelte';

	interface Props {
		title: string;
		description: string;
	}

	let { title, description }: Props = $props();
</script>

<Panel padding="lg" dataTestId={E2E_TEST_IDS.shell.loading}>
	<div role="status" class="flex items-start gap-2">
		<Sparkles class="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden="true" />
		<div class="min-w-0">
			<p class="heading-6">{title}</p>
			<p class="text-sm text-ink-muted">{description}</p>
		</div>
	</div>

	<div class="flex flex-col divide-y divide-line-subtle" aria-hidden="true">
		{#each ['h-4 w-3/5', 'h-4 w-4/5', 'h-4 w-1/2', 'h-4 w-2/3'] as textLine (textLine)}
			<div class="flex flex-col gap-3 py-4">
				<AiSkeleton class={textLine} />
				<AiSkeleton class="h-10 rounded-control" />
			</div>
		{/each}
	</div>
</Panel>
