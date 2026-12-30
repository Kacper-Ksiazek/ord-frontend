<script lang="ts">
	import { onMount } from 'svelte';
	import { mergeProps } from 'svelte-toolbelt';
	import { Popover } from 'bits-ui';
	import { Check } from 'lucide-svelte';
	import {
		PhraseTipCard,
		VocabularyTipCard
	} from '$conversations/pages/session/components/shared/ai-message-learning-tips/cards';
	import { AI_MESSAGE_LEARNING_TIP_ICONS_MAP } from '$conversations/pages/session/constants/ai-message-learning-tips/icons';
	import { getHighlightPopoverContext } from '$conversations/pages/session/contexts/highlight-popover-context.svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { cn } from '$lib/utils/cn';
	import * as m from '$lib/paraglide/messages.js';
	import { highlightPopoverDismissOnPointerDown } from '../../messages/shared/highlight-popover/use-highlight-popover-dismiss.svelte';
	import type { PhraseToUse } from '$conversations/pages/session/utils/collect-phrases-to-use.types';

	interface Props {
		item: PhraseToUse;
		isIncluded: boolean;
		keepFocusInMessage: (event: Event) => void;
	}

	const { item, isIncluded, keepFocusInMessage }: Props = $props();

	const highlightPopoverCoordinator = getHighlightPopoverContext();
	const chipId = `word-chip-${item.phrase}`;
	const Icon = $derived(isIncluded ? Check : AI_MESSAGE_LEARNING_TIP_ICONS_MAP[item.type]);

	let isOpen = $state(false);
	let triggerElement = $state<HTMLElement | null>(null);
	let contentElement = $state<HTMLElement | null>(null);

	function setOpen(open: boolean) {
		isOpen = open;
	}

	function closePopover() {
		isOpen = false;
	}

	$effect(() => {
		if (isOpen) {
			highlightPopoverCoordinator.notifyOpened(chipId);
		} else {
			highlightPopoverCoordinator.notifyClosed(chipId);
		}
	});

	onMount(() => highlightPopoverCoordinator.registerForceClose(chipId, closePopover));
</script>

<div
	use:highlightPopoverDismissOnPointerDown={{
		getIsOpen: () => isOpen,
		getTriggerElement: () => triggerElement,
		getContentElement: () => contentElement,
		close: closePopover
	}}
>
	<Popover.Root bind:open={isOpen}>
		<Popover.Trigger
			openOnHover
			openDelay={150}
			closeDelay={120}
			class={cn(
				'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-sm font-medium text-ink transition-colors',
				isIncluded
					? 'border-transparent bg-score-perfect-soft'
					: 'border-line bg-surface hover:bg-accent-soft'
			)}
			data-testid={E2E_TEST_IDS.session.wordToInclude}
		>
			{#snippet child({ props })}
				<button
					type="button"
					{...mergeProps(props, {
						class: cn(
							typeof props.class === 'string' ? props.class : '',
							'inline-flex max-w-full items-center gap-1.5 rounded-full border-0 bg-transparent p-0 font-inherit text-inherit'
						),
						onmousedown: (event: MouseEvent) => event.preventDefault(),
						onfocus: () => setOpen(true),
						onkeydown: (event: KeyboardEvent) => {
							if (event.key === 'Escape' && isOpen) {
								event.preventDefault();
								closePopover();
							}
						}
					})}
					bind:this={triggerElement}
				>
					<Icon class="size-3.5 shrink-0" aria-hidden="true" />
					<span class="whitespace-nowrap">{item.phrase}</span>
					{#if isIncluded}
						<span class="sr-only">
							{m['features.conversation.session.composer.words.included']()}
						</span>
					{/if}
				</button>
			{/snippet}
		</Popover.Trigger>

		<Popover.Portal>
			<Popover.Content
				bind:ref={contentElement}
				trapFocus={false}
				class="overlay-surface z-50 w-[min(28rem,calc(100vw-2rem))] p-3"
				side="top"
				align="start"
				collisionPadding={12}
				sideOffset={8}
				onOpenAutoFocus={keepFocusInMessage}
				onCloseAutoFocus={keepFocusInMessage}
				onEscapeKeydown={() => closePopover()}
				onInteractOutside={() => closePopover()}
			>
				{#if item.type === 'PHRASES'}
					<PhraseTipCard tip={item.tip} />
				{:else}
					<VocabularyTipCard tip={item.tip} />
				{/if}
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
</div>
