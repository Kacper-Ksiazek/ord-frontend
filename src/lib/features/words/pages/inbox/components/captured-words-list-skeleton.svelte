<script lang="ts">
	import Skeleton from '$lib/components/utils/skeleton.svelte';
	import { Panel } from '$lib/components/layout';
	import { E2E_TEST_IDS } from '$words/testing/test-ids';
	import { cn } from '$lib/utils/cn';

	interface Props {
		compact?: boolean;
		rowCount?: number;
	}

	let { compact = false, rowCount = 5 }: Props = $props();

	const rowWidths = ['w-36', 'w-44', 'w-32', 'w-40', 'w-28', 'w-36', 'w-42'];
</script>

<div
	class="flex flex-col gap-6"
	data-testid={E2E_TEST_IDS.inbox.listSkeleton}
	aria-busy="true"
	aria-hidden="true"
>
	<section class="min-w-0">
		<Skeleton class="mb-2 h-3 w-16 rounded-chip bg-accent-soft" />
		<Panel padding="none" gap="sm" as="div" class="overflow-hidden">
			<ul class="flex flex-col divide-y divide-line-subtle p-0">
				{#each Array.from({ length: rowCount }, (_, index) => index) as index (index)}
					<li class="list-none">
						<div
							class={cn(
								'flex w-full items-stretch gap-2 border-l-2 border-transparent pr-3 pl-2',
								compact ? 'py-2.5' : 'py-3'
							)}
						>
							<Skeleton class="size-9 shrink-0 rounded-full bg-accent-soft" />

							<div class={cn('min-w-0 flex-1', compact ? 'flex flex-col gap-1' : 'flex flex-col gap-2.5')}>
								<div class="flex min-w-0 items-center gap-2">
									<Skeleton
										class={cn(
											'h-4 rounded-chip bg-accent-soft',
											rowWidths[index % rowWidths.length],
											compact && 'h-3.5'
										)}
									/>
									<Skeleton class="h-5 w-12 shrink-0 rounded-full bg-accent-soft" />
								</div>

								{#if compact}
									<Skeleton class="h-3.5 w-28 rounded-chip bg-accent-soft" />
								{:else}
									<Skeleton class="h-3.5 w-[88%] rounded-chip bg-accent-soft" />
									<Skeleton class="h-3.5 w-[72%] rounded-chip bg-accent-soft" />
								{/if}
							</div>
						</div>
					</li>
				{/each}
			</ul>
		</Panel>
	</section>
</div>
