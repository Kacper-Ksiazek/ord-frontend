<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { Button } from '$lib/components/buttons/button';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		open: boolean;
		title: string;
		description: string;
		confirmLabel: string;
		/** The confirmed action throws something away. */
		isDestructive?: boolean;
		onStay: () => void;
		onConfirm: () => void;
		testIds: { dialog: string; stay: string; confirm: string };
	}

	let {
		open,
		title,
		description,
		confirmLabel,
		isDestructive = false,
		onStay,
		onConfirm,
		testIds
	}: Props = $props();
</script>

<Dialog.Root bind:open={() => open, (isOpen) => !isOpen && onStay()}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-scrim" />
		<Dialog.Content
			data-testid={testIds.dialog}
			class="overlay-surface fixed top-1/2 left-1/2 z-50 w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 p-6"
		>
			<Dialog.Title class="text-lg font-medium text-ink">{title}</Dialog.Title>
			<Dialog.Description class="mt-2 text-sm text-ink-muted">{description}</Dialog.Description>

			<div class="mt-6 flex flex-wrap justify-end gap-2">
				<Button type="OUTLINED" variant="TEXT" onClick={onStay} dataTestId={testIds.stay}>
					{m['features.games.shared.leave_confirm.stay']()}
				</Button>
				<Button
					type="FILLED"
					variant={isDestructive ? 'DELETE' : 'PRIMARY'}
					onClick={onConfirm}
					dataTestId={testIds.confirm}
				>
					{confirmLabel}
				</Button>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
