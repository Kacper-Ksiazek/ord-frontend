<script lang="ts">
	import { onMount } from 'svelte';
	import { isNil } from 'es-toolkit/predicate';
	import { compact } from 'es-toolkit';
	import type { LearningTipTextHighlightProps } from './learning-tip-text-highlight.types';
	import { includesEitherWay } from '$lib/utils/functions/includes-either-way';
	import type { LearningTipCategory } from '$conversations/types';
	import { Popover } from 'bits-ui';
	import { cn } from '$lib/utils/cn';
	import type { Tab } from '$lib/components/navigation/tabs';
	import {
		GrammarTipCard,
		VocabularyTipCard,
		PhraseTipCard
	} from '$conversations/pages/session/components/shared/ai-message-learning-tips/cards';
	import { AI_MESSAGE_LEARNING_TIP_ICONS_MAP } from '$conversations/pages/session/constants/ai-message-learning-tips/icons';
	import { getAiMessageLearningTipColors } from '$conversations/pages/session/constants/ai-message-learning-tips/colors';
	import { getHighlightPopoverContext } from '$conversations/pages/session/contexts/highlight-popover-context.svelte';
	import { buildHighlightPopoverTriggerProps } from '../../../shared/highlight-popover/build-highlight-popover-trigger-props';
	import { highlightPopoverDismissOnPointerDown } from '../../../shared/highlight-popover/use-highlight-popover-dismiss.svelte';

	const { id, highlightType, highlightedText, learningTips }: LearningTipTextHighlightProps =
		$props();

	const highlightPopoverCoordinator = getHighlightPopoverContext();

	const cards = {
		GRAMMAR: learningTips?.grammarTips?.find((tip) =>
			includesEitherWay(tip.phrase ?? '', highlightedText)
		),
		VOCABULARY: learningTips?.vocabularyTips?.find((tip) =>
			includesEitherWay(tip.word ?? '', highlightedText)
		),
		PHRASES: learningTips?.phraseTips?.find((tip) =>
			includesEitherWay(tip.phrase ?? '', highlightedText)
		)
	} satisfies Record<LearningTipCategory, unknown>;

	const isGrammarTipAvailable = !isNil(cards.GRAMMAR);
	const isVocabularyTipAvailable = !isNil(cards.VOCABULARY);
	const isPhraseTipAvailable = !isNil(cards.PHRASES);

	const moreThanOneCardAvailable =
		compact([
			isGrammarTipAvailable, //
			isVocabularyTipAvailable,
			isPhraseTipAvailable
		]).length >= 2;

	let activeCard = $state<LearningTipCategory>(highlightType);
	const activeCardColors = $derived(getAiMessageLearningTipColors(activeCard));
	const ActiveIcon = $derived(AI_MESSAGE_LEARNING_TIP_ICONS_MAP[activeCard]);

	const GrammarIcon = AI_MESSAGE_LEARNING_TIP_ICONS_MAP['GRAMMAR'];
	const VocabularyIcon = AI_MESSAGE_LEARNING_TIP_ICONS_MAP['VOCABULARY'];
	const PhraseIcon = AI_MESSAGE_LEARNING_TIP_ICONS_MAP['PHRASES'];

	const availableTabs = compact([
		isVocabularyTipAvailable && { id: 'VOCABULARY', label: 'Vocabulary', icon: VocabularyIcon },
		isGrammarTipAvailable && { id: 'GRAMMAR', label: 'Grammar', icon: GrammarIcon },
		isPhraseTipAvailable && { id: 'PHRASES', label: 'Phrase', icon: PhraseIcon }
	]) satisfies Tab<LearningTipCategory>[];

	let isOpen = $state(false);
	let triggerElement = $state<HTMLElement | null>(null);
	let contentElement = $state<HTMLElement | null>(null);

	function closePopover() {
		isOpen = false;
	}

	function handleMouseLeave() {
		activeCard = highlightType;
	}

	function cycleCardWithTab(): boolean {
		if (!moreThanOneCardAvailable) {
			return false;
		}

		if (activeCard === 'GRAMMAR' && isVocabularyTipAvailable) {
			activeCard = 'VOCABULARY';

			return true;
		}

		if (activeCard === 'GRAMMAR' && isPhraseTipAvailable) {
			activeCard = 'PHRASES';

			return true;
		}

		if (activeCard === 'VOCABULARY' && isPhraseTipAvailable) {
			activeCard = 'PHRASES';

			return true;
		}

		return false;
	}

	function showNextCard() {
		switch (activeCard) {
			case 'GRAMMAR':
				if (isVocabularyTipAvailable) {
					activeCard = 'VOCABULARY';
				} else if (isPhraseTipAvailable) {
					activeCard = 'PHRASES';
				}
				break;

			case 'VOCABULARY':
				if (isPhraseTipAvailable) {
					activeCard = 'PHRASES';
				} else if (isGrammarTipAvailable) {
					activeCard = 'GRAMMAR';
				}
				break;

			case 'PHRASES':
				if (isGrammarTipAvailable) {
					activeCard = 'GRAMMAR';
				} else if (isVocabularyTipAvailable) {
					activeCard = 'VOCABULARY';
				}
				break;

			default:
				break;
		}
	}

	$effect(() => {
		if (isOpen) {
			highlightPopoverCoordinator.notifyOpened(id);
		} else {
			highlightPopoverCoordinator.notifyClosed(id);
		}
	});

	onMount(() => highlightPopoverCoordinator.registerForceClose(id, closePopover));
</script>

<span
	class="inline"
	use:highlightPopoverDismissOnPointerDown={{
		getIsOpen: () => isOpen,
		getTriggerElement: () => triggerElement,
		getContentElement: () => contentElement,
		close: closePopover
	}}
>
	<Popover.Root bind:open={isOpen}
		><Popover.Trigger openOnHover openDelay={150} closeDelay={120}>
			{#snippet child({ props })}
				<span
					{...buildHighlightPopoverTriggerProps(props, {
						id,
						className: cn(
							String(props.class ?? ''),
							'inline rounded transition-colors box-decoration-clone',
							activeCardColors.highlightedText,
							'cursor-pointer'
						),
						getIsOpen: () => isOpen,
						moreThanOneCardAvailable,
						onClose: closePopover,
						onRequestOpen: () => {
							isOpen = true;
						},
						onCycleCard: showNextCard,
						onResetActiveCard: handleMouseLeave,
						onTabWhileOpen: cycleCardWithTab
					})}
					bind:this={triggerElement}
				>
					<span class="mr-0.5 inline-flex items-center"
						><ActiveIcon
							class={cn('h-3 w-3', activeCardColors.iconColor)}
							aria-hidden="true"
						/>{#if moreThanOneCardAvailable}<span class="sr-only"
								>, multiple tips — activate to switch</span
							>{/if}</span
					>{highlightedText}</span
				>
			{/snippet}
		</Popover.Trigger><Popover.Portal>
			<Popover.Content
				bind:ref={contentElement}
				trapFocus={false}
				class="overlay-surface z-50 w-[min(28rem,calc(100vw-2rem))] p-3"
				collisionPadding={12}
				sideOffset={8}
				onEscapeKeydown={() => closePopover()}
				onInteractOutside={() => closePopover()}
			>
				{#if moreThanOneCardAvailable}
					<div class="-mx-3 mb-3 flex items-center gap-4 border-b border-line px-3">
						{#each availableTabs as tab (tab.id)}
							<button
								type="button"
								onclick={() => (activeCard = tab.id)}
								class={cn(
									'-mb-px flex items-center gap-1.5 border-b-2 pb-2 text-xs font-medium',
									activeCard === tab.id
										? 'border-ink text-ink'
										: 'border-transparent text-ink-muted hover:text-ink'
								)}
							>
								{#if tab.icon}
									<tab.icon class="h-3.5 w-3.5" />
								{/if}
								{tab.label}
							</button>
						{/each}
					</div>
				{:else}
					<h3
						class="-mx-3 mb-3 flex items-center gap-1.5 border-b border-line px-3 pb-2 text-xs font-medium text-ink"
					>
						{#if activeCard === 'GRAMMAR'}
							<GrammarIcon class="h-3.5 w-3.5 text-ink-muted" />
						{:else if activeCard === 'VOCABULARY'}
							<VocabularyIcon class="h-3.5 w-3.5 text-ink-muted" />
						{:else if activeCard === 'PHRASES'}
							<PhraseIcon class="h-3.5 w-3.5 text-ink-muted" />
						{/if}
						<span>
							{activeCard === 'GRAMMAR'
								? 'Grammar'
								: activeCard === 'VOCABULARY'
									? 'Vocabulary'
									: 'Phrase'}
						</span>
					</h3>
				{/if}

				{#if activeCard === 'GRAMMAR' && cards.GRAMMAR}
					<GrammarTipCard tip={cards.GRAMMAR} />
				{:else if activeCard === 'VOCABULARY' && cards.VOCABULARY}
					<VocabularyTipCard tip={cards.VOCABULARY} />
				{:else if activeCard === 'PHRASES' && cards.PHRASES}
					<PhraseTipCard tip={cards.PHRASES} />
				{/if}
			</Popover.Content>
		</Popover.Portal></Popover.Root
	>
</span>
