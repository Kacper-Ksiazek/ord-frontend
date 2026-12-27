<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { E2E_TEST_IDS } from '$games/testing/test-ids';
	import { Button } from '$lib/components/buttons/button';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		open: boolean;
		onStay: () => void;
		onLeave: () => void;
	}

	let { open, onStay, onLeave }: Props = $props();
</script>

<Dialog.Root bind:open={() => open, (isOpen) => !isOpen && onStay()}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-scrim" />
		<Dialog.Content
			data-testid={E2E_TEST_IDS.shell.leaveDialog}
			class="overlay-surface fixed top-1/2 left-1/2 z-50 w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 p-6"
		>
			<Dialog.Title class="text-lg font-medium text-ink">
				{m['features.games.shared.leave_confirm.title']()}
			</Dialog.Title>
			<Dialog.Description class="mt-2 text-sm text-ink-muted">
				{m['features.games.shared.leave_confirm.description']()}
			</Dialog.Description>

			<div class="mt-6 flex flex-wrap justify-end gap-2">
				<Button
					type="OUTLINED"
					variant="TEXT"
					onClick={onStay}
					dataTestId={E2E_TEST_IDS.shell.leaveStay}
				>
					{m['features.games.shared.leave_confirm.stay']()}
				</Button>
				<Button
					type="FILLED"
					variant="DELETE"
					onClick={onLeave}
					dataTestId={E2E_TEST_IDS.shell.leaveConfirm}
				>
					{m['features.games.shared.leave_confirm.confirm']()}
				</Button>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
