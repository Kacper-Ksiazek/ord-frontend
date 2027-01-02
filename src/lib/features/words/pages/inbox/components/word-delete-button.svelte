<script lang="ts">
	import { Trash2 } from 'lucide-svelte';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import { createDeleteWordMutation } from '$words/api-client';
	import * as m from '$lib/paraglide/messages.js';
	import WordDeleteConfirmDialog from './word-delete-confirm-dialog.svelte';

	interface Props {
		wordId: string;
		sourceWord: string;
		ariaLabel?: string;
		dataTestId?: string;
		class?: string;
		onDeleted?: () => void;
	}

	let { wordId, sourceWord, ariaLabel, dataTestId, class: className, onDeleted }: Props = $props();

	const deleteMutation = createDeleteWordMutation();

	let confirmOpen = $state(false);
	let iconButton = $state<{ focus: () => void } | undefined>();

	const isDeleting = $derived(
		deleteMutation.isPending && deleteMutation.variables?.wordId === wordId
	);

	const label = $derived(
		ariaLabel ?? m['features.words.inbox.row.delete_word']({ word: sourceWord })
	);

	function openConfirm(event: MouseEvent) {
		event.stopPropagation();
		confirmOpen = true;
	}

	function handleConfirm() {
		confirmOpen = false;

		deleteMutation.mutate(
			{ wordId, sourceWord },
			{
				onSuccess: () => {
					onDeleted?.();
				}
			}
		);
	}
</script>

<IconButton
	bind:this={iconButton}
	class={className}
	type="OUTLINED"
	variant="DELETE"
	icon={Trash2}
	ariaLabel={label}
	{dataTestId}
	disabled={isDeleting}
	onClick={openConfirm}
/>

<WordDeleteConfirmDialog
	bind:open={confirmOpen}
	{sourceWord}
	{isDeleting}
	onConfirm={handleConfirm}
	onCloseAutoFocus={(event) => {
		event.preventDefault();
		iconButton?.focus();
	}}
/>
