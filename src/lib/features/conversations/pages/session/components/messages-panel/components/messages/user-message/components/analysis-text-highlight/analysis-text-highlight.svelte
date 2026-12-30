<script lang="ts">
	import { onMount } from 'svelte';
	import { isNil } from 'es-toolkit/predicate';
	import { compact } from 'es-toolkit';
	import type { AnalysisTextHighlightProps } from './analysis-text-highlight.types';
	import { includesEitherWay } from '$lib/utils/functions/includes-either-way';
	import type { MessageAnalysisCriteria } from '$conversations/types';
	import { Popover } from 'bits-ui';
	import { cn } from '$lib/utils/cn';
	import AnalysisMetricIcon from '$conversations/pages/session/components/shared/user-message-analysis/user-message-analysis-metric-icon.svelte';
	import type { Tab } from '$lib/components/navigation/tabs';
	import {
		MistakeCard,
		StrengthCard,
		SuggestionCard
	} from '$conversations/pages/session/components/shared/user-message-analysis/cards';
	import { getUserMessageAnalysisColors } from '$conversations/pages/session/constants/user-message-analysis/colors';
	import { USER_MESSAGE_ANALYSIS_ICONS_MAP } from '$conversations/pages/session/constants/user-message-analysis/icons';
	import { getHighlightPopoverContext } from '$conversations/pages/session/contexts/highlight-popover-context.svelte';
	import { buildHighlightPopoverTriggerProps } from '../../../shared/highlight-popover/build-highlight-popover-trigger-props';
	import { highlightPopoverDismissOnPointerDown } from '../../../shared/highlight-popover/use-highlight-popover-dismiss.svelte';

	const {
		id,
		highlightType,
		highlightedText,
		analysis,
		disableHoverHighlight = false
	}: AnalysisTextHighlightProps = $props();

	const highlightPopoverCoordinator = getHighlightPopoverContext();

	const cards = {
		MISTAKES: analysis?.mistakes?.find((m) => includesEitherWay(m.phrase ?? '', highlightedText)),
		STRENGTHS: analysis?.strengths?.find((s) => includesEitherWay(s.phrase ?? '', highlightedText)),
		SUGGESTIONS: analysis?.suggestions?.find((s) =>
			includesEitherWay(s.original ?? '', highlightedText)
		)
	} satisfies Record<MessageAnalysisCriteria, unknown>;

	const isMistakeCardAvailable = !isNil(cards.MISTAKES);
	const isStrengthCardAvailable = !isNil(cards.STRENGTHS);
	const isSuggestionCardAvailable = !isNil(cards.SUGGESTIONS);

	const moreThanOneCardAvailable =
		compact([
			isMistakeCardAvailable, //
			isStrengthCardAvailable,
			isSuggestionCardAvailable
		]).length >= 2;

	let activeCard = $state<MessageAnalysisCriteria>(highlightType);
	const activeCardColors = $derived(getUserMessageAnalysisColors(activeCard));
	const highlightIconColor = $derived(activeCardColors.iconColor);

	const availableTabs = compact([
		isMistakeCardAvailable && {
			id: 'MISTAKES',
			label: 'Mistake', // TODO: i18n
			icon: USER_MESSAGE_ANALYSIS_ICONS_MAP['MISTAKES']
		},
		isSuggestionCardAvailable && {
			id: 'SUGGESTIONS',
			label: 'Suggestion', // TODO: i18n
			icon: USER_MESSAGE_ANALYSIS_ICONS_MAP['SUGGESTIONS']
		},
		isStrengthCardAvailable && {
			id: 'STRENGTHS',
			label: 'Strength', // TODO: i18n
			icon: USER_MESSAGE_ANALYSIS_ICONS_MAP['STRENGTHS']
		}
	]) satisfies Tab<MessageAnalysisCriteria>[];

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

		if (activeCard === 'MISTAKES' && isSuggestionCardAvailable) {
			activeCard = 'SUGGESTIONS';

			return true;
		}

		if (activeCard === 'MISTAKES' && isStrengthCardAvailable) {
			activeCard = 'STRENGTHS';

			return true;
		}

		if (activeCard === 'SUGGESTIONS' && isStrengthCardAvailable) {
			activeCard = 'STRENGTHS';

			return true;
		}

		return false;
	}

	function showNextCard() {
		// FLOW: Mistakes -> Suggestions -> Strengths
		switch (activeCard) {
			case 'MISTAKES':
				if (isSuggestionCardAvailable) {
					activeCard = 'SUGGESTIONS';
				} else if (isStrengthCardAvailable) {
					activeCard = 'STRENGTHS';
				}
				break;

			case 'SUGGESTIONS':
				if (isStrengthCardAvailable) {
					activeCard = 'STRENGTHS';
				} else if (isMistakeCardAvailable) {
					activeCard = 'MISTAKES';
				}
				break;

			case 'STRENGTHS':
				if (isMistakeCardAvailable) {
					activeCard = 'MISTAKES';
				} else if (isSuggestionCardAvailable) {
					activeCard = 'SUGGESTIONS';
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
	<Popover.Root bind:open={isOpen}>
		<Popover.Trigger openOnHover={!disableHoverHighlight} openDelay={150} closeDelay={120}>
			{#snippet child({ props })}
				<span
					{...buildHighlightPopoverTriggerProps(props, {
						id,
						className: cn(
							String(props.class ?? ''),
							'inline rounded transition-colors box-decoration-clone',
							activeCardColors.highlightedText,
							disableHoverHighlight ? 'cursor-default' : 'cursor-pointer'
						),
						getIsOpen: () => isOpen,
						moreThanOneCardAvailable,
						disableInteractions: disableHoverHighlight,
						preventSelectionOnClick: true,
						onClose: closePopover,
						onRequestOpen: () => {
							isOpen = true;
						},
						onCycleCard: showNextCard,
						onResetActiveCard: handleMouseLeave,
						onTabWhileOpen: cycleCardWithTab
					})}
					bind:this={triggerElement}
					onmousedown={(e) => e.preventDefault()}
				>
					<span class="mr-0.5 inline-flex items-center">
						<AnalysisMetricIcon criteria={activeCard} class={cn('h-3 w-3', highlightIconColor)} />
						{#if moreThanOneCardAvailable}
							<span class="sr-only">, multiple notes — activate to switch</span>
						{/if}
					</span>
					{highlightedText}
				</span>
			{/snippet}
		</Popover.Trigger>

		{#if !disableHoverHighlight}
			<Popover.Portal>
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
							<AnalysisMetricIcon criteria={activeCard} class="h-3.5 w-3.5 text-ink-muted" />
							<span>
								{activeCard === 'MISTAKES'
									? 'Mistake'
									: activeCard === 'STRENGTHS'
										? 'Strength'
										: 'Suggestion'}
							</span>
						</h3>
					{/if}

					{#if activeCard === 'MISTAKES' && cards.MISTAKES}
						<MistakeCard mistake={cards.MISTAKES} />
					{:else if activeCard === 'SUGGESTIONS' && cards.SUGGESTIONS}
						<SuggestionCard suggestion={cards.SUGGESTIONS} />
					{:else if activeCard === 'STRENGTHS' && cards.STRENGTHS}
						<StrengthCard strength={cards.STRENGTHS} />
					{/if}
				</Popover.Content>
			</Popover.Portal>
		{/if}
	</Popover.Root>
</span>
