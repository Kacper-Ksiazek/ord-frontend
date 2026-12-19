<script lang="ts">
	import { tick } from 'svelte';
	import { DropdownMenu } from 'bits-ui';
	import { ArrowDownToLine, MoreHorizontal, Trash2 } from 'lucide-svelte';
	import { E2E_TEST_IDS } from '$aiExplainer/testing/test-ids';
	import type { SavedExplanation } from '$aiExplainer/types';
	import { Panel } from '$lib/components/layout';
	import { groupByTimeBucket, type TimeBucket } from '$lib/utils/group-by-time-bucket';
	import { formatRelativeOrMediumDate } from '$lib/utils/format-relative-or-medium-date';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		items: SavedExplanation[];
		onSelect: (item: SavedExplanation) => void;
		onRemove: (ids: string[]) => void;
		/** The removal leaves no neighbouring row to focus; the list is about to give way to the empty state. */
		onEmptied?: () => void;
	}

	let { items, onSelect, onRemove, onEmptied }: Props = $props();

	let listEl = $state<HTMLElement | null>(null);

	/** The menu that held focus disappears with its row; move focus to the next row (or the list) instead. */
	async function remove(ids: string[], rowId: string) {
		const index = items.findIndex((item) => item.id === rowId);
		const nextId = items.find((item, i) => i > index && !ids.includes(item.id))?.id;
		const previousId = items.findLast((item, i) => i < index && !ids.includes(item.id))?.id;

		onRemove(ids);
		await tick();
		await new Promise((resolve) => setTimeout(resolve, 0));

		const targetId = nextId ?? previousId;
		const target = targetId
			? listEl?.querySelector<HTMLElement>(
					`[data-testid="${E2E_TEST_IDS.explainPage.historyItem(targetId)}"]`
				)
			: null;

		if (target) {
			target.focus();
		} else {
			listEl?.focus();
			onEmptied?.();
		}
	}

	const groups = $derived(groupByTimeBucket(items));

	/** "Remove all below" follows the on-screen order, which is the list order. */
	function idsBelow(id: string): string[] {
		const index = items.findIndex((item) => item.id === id);

		return items.slice(index + 1).map((below) => below.id);
	}

	const menuItemClass =
		'flex w-full cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-sm text-ink outline-none hover:bg-accent-soft data-[highlighted]:bg-accent-soft data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50';
</script>

{#snippet bucketLabel(bucket: TimeBucket)}
	{#if bucket === 'today'}
		{m['features.ai-explainer.explain-popover.history_buckets.today']()}
	{:else if bucket === 'yesterday'}
		{m['features.ai-explainer.explain-popover.history_buckets.yesterday']()}
	{:else if bucket === 'this_week'}
		{m['features.ai-explainer.explain-popover.history_buckets.this_week']()}
	{:else if bucket === 'last_week'}
		{m['features.ai-explainer.explain-popover.history_buckets.last_week']()}
	{:else}
		{m['features.ai-explainer.explain-popover.history_buckets.earlier']()}
	{/if}
{/snippet}

{#if items.length > 0}
	<div
		bind:this={listEl}
		tabindex="-1"
		class="flex flex-col gap-6 outline-none"
		data-testid={E2E_TEST_IDS.explainPage.history}
	>
		{#each groups as { bucket, items: bucketItems } (bucket)}
			<section class="min-w-0" aria-labelledby="explain-history-section-{bucket}">
				<h2 id="explain-history-section-{bucket}" class="heading-5 mb-2 text-ink-muted">
					{@render bucketLabel(bucket)}
				</h2>

				<Panel padding="none" gap="sm" as="div" class="overflow-hidden">
					<ul class="flex flex-col divide-y divide-line-subtle p-0">
						{#each bucketItems as item (item.id)}
							<li class="group flex items-center gap-1 pr-2 transition-colors hover:bg-accent-soft">
								<!-- Negative outline offset keeps the focus ring inside the Panel, whose overflow-hidden would clip it. -->
								<button
									type="button"
									class="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-control py-3 pr-2 pl-3 text-left focus-visible:outline-offset-[-3px]"
									data-testid={E2E_TEST_IDS.explainPage.historyItem(item.id)}
									onclick={() => onSelect(item)}
								>
									<!-- Emoji gets its own column so the text lines up across rows, with or without one. -->
									<span
										class="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xl leading-none transition-colors group-hover:bg-line"
										aria-hidden="true"
									>
										{item.emoji ?? ''}
									</span>
									<span class="flex min-w-0 flex-1 flex-col items-start gap-0.5">
										<span class="w-full min-w-0 font-semibold break-words text-ink">
											{item.phrase}
										</span>
										<span class="text-xs text-ink-muted">
											{formatRelativeOrMediumDate(item.createdAt)}
										</span>
									</span>
								</button>

								<DropdownMenu.Root>
									<DropdownMenu.Trigger
										aria-label={m['features.ai-explainer.explain-popover.history_menu_aria']()}
										data-testid={E2E_TEST_IDS.explainPage.historyMenu(item.id)}
										class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-line hover:text-ink"
									>
										<MoreHorizontal class="size-4" aria-hidden="true" />
									</DropdownMenu.Trigger>

									<DropdownMenu.Portal>
										<DropdownMenu.Content
											class="overlay-surface z-50 w-48 p-1"
											align="end"
											sideOffset={4}
											onCloseAutoFocus={(event) => event.preventDefault()}
										>
											<DropdownMenu.Item
												class={menuItemClass}
												onSelect={() => remove([item.id], item.id)}
												data-testid={E2E_TEST_IDS.explainPage.historyRemove(item.id)}
											>
												<Trash2 class="size-4 shrink-0" aria-hidden="true" />
												{m['features.ai-explainer.explain-popover.history_remove']()}
											</DropdownMenu.Item>
											<DropdownMenu.Item
												class={menuItemClass}
												disabled={items.at(-1)?.id === item.id}
												onSelect={() => remove(idsBelow(item.id), item.id)}
												data-testid={E2E_TEST_IDS.explainPage.historyRemoveBelow(item.id)}
											>
												<ArrowDownToLine class="size-4 shrink-0" aria-hidden="true" />
												{m['features.ai-explainer.explain-popover.history_remove_below']()}
											</DropdownMenu.Item>
										</DropdownMenu.Content>
									</DropdownMenu.Portal>
								</DropdownMenu.Root>
							</li>
						{/each}
					</ul>
				</Panel>
			</section>
		{/each}
	</div>
{/if}
