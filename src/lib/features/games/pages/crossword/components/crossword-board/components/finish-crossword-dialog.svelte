<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { CROSSWORD_TEST_IDS } from '$games/testing/crossword.test-ids';
	import { Button } from '$lib/components/buttons/button';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		open: boolean;
		incompleteCount: number;
		isFinalWordComplete: boolean;
		onStay: () => void;
		onFinish: () => void;
	}

	let { open, incompleteCount, isFinalWordComplete, onStay, onFinish }: Props = $props();
</script>

<Dialog.Root bind:open={() => open, (isOpen) => !isOpen && onStay()}>
	<Dialog.Portal>
		<Dialog.Overlay class="fixed inset-0 z-50 bg-scrim" />
		<Dialog.Content
			data-testid={CROSSWORD_TEST_IDS.finishDialog}
			class="overlay-surface fixed top-1/2 left-1/2 z-50 w-[min(420px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 p-6"
		>
			<Dialog.Title class="text-lg font-medium text-ink">
				{m['features.games.crossword.finish_confirm.title']()}
			</Dialog.Title>
			<Dialog.Description class="mt-2 text-sm text-ink-muted">
				{#if incompleteCount === 0}
					{m['features.games.crossword.finish_confirm.only_final_word']()}
				{:else}
					{m['features.games.crossword.finish_confirm.incomplete_words']({
						count: incompleteCount
					})}
					{#if !isFinalWordComplete}
						{m['features.games.crossword.finish_confirm.incomplete_final_word']()}
					{/if}
				{/if}
			</Dialog.Description>

			<div class="mt-6 flex flex-wrap justify-end gap-2">
				<Button
					type="OUTLINED"
					variant="TEXT"
					onClick={onStay}
					dataTestId={CROSSWORD_TEST_IDS.finishStay}
				>
					{m['features.games.crossword.finish_confirm.stay']()}
				</Button>
				<Button onClick={onFinish} dataTestId={CROSSWORD_TEST_IDS.finishConfirm}>
					{m['features.games.crossword.finish_confirm.confirm']()}
				</Button>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
