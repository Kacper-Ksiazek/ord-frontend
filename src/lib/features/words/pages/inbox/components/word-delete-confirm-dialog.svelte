<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { Button } from '$lib/components/buttons/button';
	import { E2E_TEST_IDS } from '$words/testing/test-ids';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		open?: boolean;
		sourceWord: string;
		isDeleting?: boolean;
		onConfirm: () => void;
		onCloseAutoFocus?: (event: Event) => void;
	}

	let {
		open = $bindable(false),
		sourceWord,
		isDeleting = false,
		onConfirm,
		onCloseAutoFocus
	}: Props = $props();
</script>

<Dialog.Root bind:open>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-scrim" />
		<Dialog.Content
			{onCloseAutoFocus}
			class="overlay-surface fixed top-1/2 left-1/2 z-50 w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 p-6"
			data-testid={E2E_TEST_IDS.inbox.deleteConfirmDialog}
		>
			<Dialog.Title class="text-lg font-medium text-ink">
				{m['features.words.inbox.delete_confirm.title']()}
			</Dialog.Title>
			<Dialog.Description class="mt-2 text-sm text-ink-muted">
				{m['features.words.inbox.delete_confirm.description']({ word: sourceWord })}
			</Dialog.Description>

			<div class="mt-6 flex justify-end gap-2">
				<Button type="OUTLINED" variant="TEXT" disabled={isDeleting} onClick={() => (open = false)}>
					{m['features.words.inbox.delete_confirm.cancel']()}
				</Button>
				<Button
					type="FILLED"
					variant="DELETE"
					disabled={isDeleting}
					dataTestId={E2E_TEST_IDS.inbox.deleteConfirmButton}
					onClick={onConfirm}
				>
					{m['features.words.inbox.delete_confirm.confirm']()}
				</Button>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
