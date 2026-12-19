<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Dialog } from 'bits-ui';
	import { Pencil } from 'lucide-svelte';
	import { Panel } from '$lib/components/layout';
	import { Button } from '$lib/components/buttons/button';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import * as m from '$lib/paraglide/messages.js';

	const summaryIconClass = 'size-6 shrink-0 text-ink-muted';

	interface Props {
		label: string;
		title: string;
		icon: Snippet<[className: string]>;
		editAriaLabel: string;
		editTooltip: string;
		modalTitle: string;
		modalBody: Snippet;
	}

	let { label, title, icon, editAriaLabel, editTooltip, modalTitle, modalBody }: Props = $props();

	let modalOpen = $state(false);
</script>

<div class="flex min-w-0 flex-1 flex-col">
	<Panel
		as="div"
		padding="none"
		gap="sm"
		class="flex-1 flex-row items-center justify-between px-4 py-3"
	>
		<div class="flex min-w-0 flex-1 items-center gap-3">
			{@render icon(summaryIconClass)}

			<div class="min-w-0">
				<p class="caption">{label}</p>
				<h3 class="truncate text-base font-semibold text-ink">
					{title}
				</h3>
			</div>
		</div>

		<IconButton
			icon={Pencil}
			ariaLabel={editAriaLabel}
			tooltip={editTooltip}
			type="OUTLINED"
			variant="TEXT"
			class="size-8 shrink-0"
			onClick={(e) => {
				e.stopPropagation();
				modalOpen = true;
			}}
		/>
	</Panel>

	<Dialog.Root bind:open={modalOpen}>
		<Dialog.Portal>
			<Dialog.Overlay class="fixed inset-0 z-50 bg-scrim" />
			<Dialog.Content
				class="overlay-surface fixed top-1/2 left-1/2 z-50 w-[min(720px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 p-6"
			>
				<Dialog.Title class="heading-5">{modalTitle}</Dialog.Title>
				<div class="mt-4">
					{@render modalBody()}
				</div>
				<div class="mt-6 flex w-full justify-end">
					<Button
						type="FILLED"
						variant="PRIMARY"
						onClick={() => {
							modalOpen = false;
						}}
					>
						{m['features.conversation.create.step-3.summary_cards.done_button']()}
					</Button>
				</div>
			</Dialog.Content>
		</Dialog.Portal>
	</Dialog.Root>
</div>
