<script lang="ts">
	import { detectPlatform, normalizeRegisterableHotkey } from '@tanstack/svelte-hotkeys';
	import { toastViewportStore } from '$lib/components/utils/toast/toast-viewport.svelte';
	import { cn } from '$lib/utils/cn';
	import { AutoHeightTextarea } from '$lib/components/forms/auto-height-textarea';
	import { HotkeyKbd } from '$lib/components/keyboard/hotkey-kbd';
	import { IconButton } from '$lib/components/buttons/icon-button';
	import ReplySuggestions from './components/reply-suggestions.svelte';
	import SendButton from './components/send-button.svelte';
	import WordsToInclude from './components/words-to-include.svelte';
	import { getMessagesMaxWidth } from '../../../constants.svelte';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { useMessageFlow } from '../../../../services/use-message-flow.svelte';
	import { getMessagesContext } from '../../../../contexts/messages-context.svelte';
	import { useReplySuggestions } from '../../../../services/use-reply-suggestions.svelte';
	import { Sparkles } from 'lucide-svelte';
	import * as m from '$lib/paraglide/messages.js';

	/** Cmd+K on macOS, Ctrl+K elsewhere; works from any field and overrides the browser's own Ctrl+K. */
	const FOCUS_HOTKEY = 'Mod+K';
	const focusHotkeyAria = normalizeRegisterableHotkey(FOCUS_HOTKEY, detectPlatform());

	let isFocused = $state(false);
	let message = $state('');
	/** Picking another suggestion replaces this one, but never the learner's own text. */
	let pickedSuggestion = $state('');
	let textareaComponent: AutoHeightTextarea | undefined = $state();

	let suggestButton: IconButton | undefined = $state();
	let composerAnchorEl: HTMLDivElement | undefined = $state();

	const messageFlow = useMessageFlow();
	const suggestions = useReplySuggestions();
	const messagesContext = getMessagesContext();
	const messagesMaxWidth = $derived(getMessagesMaxWidth());

	const isSendBlocked = $derived(messageFlow.isSaving || messagesContext.isGeneratingAiMessage);

	async function sendUserMessage() {
		const sent = await messageFlow.sendUserMessage(message);
		if (sent) {
			message = '';
			textareaComponent?.resetHeight();
		}
	}

	const suggestLabel = $derived(m['features.conversation.session.composer.suggestions.open']());

	function pickSuggestion(suggestion: string) {
		const draft = message.trim();
		const isReplaceable = !draft || draft === pickedSuggestion;

		message = isReplaceable ? suggestion : `${draft} ${suggestion}`;
		pickedSuggestion = isReplaceable ? suggestion : '';
		suggestions.close();
		textareaComponent?.focus();
	}

	function closeSuggestions() {
		suggestions.close();
		suggestButton?.focus();
	}

	function handleKeyDown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			void sendUserMessage().catch((error) => {
				console.error('Failed to send user message:', error);
			});
		}
	}

	$effect(() => {
		const anchor = composerAnchorEl;

		if (!anchor) {
			return;
		}

		return toastViewportStore.syncAnchor(anchor);
	});
</script>

<div
	bind:this={composerAnchorEl}
	class="shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
>
	{#if suggestions.isOpen && !isSendBlocked}
		<div class={cn('mx-auto mb-2 w-full shrink-0', messagesMaxWidth)}>
			<ReplySuggestions
				replies={suggestions.replies}
				isLoading={suggestions.isLoading}
				hasFailed={suggestions.hasFailed}
				onPick={pickSuggestion}
				onReload={suggestions.load}
				onClose={closeSuggestions}
			/>
		</div>
	{/if}

	<WordsToInclude draft={message} class={cn('mx-auto mb-1', messagesMaxWidth)} />

	<div
		data-testid={E2E_TEST_IDS.session.messageComposer}
		class={cn(
			'flex w-full min-w-0 shrink-0 items-center gap-2 rounded-control mb-2 px-4 py-2 min-h-10',
			messagesMaxWidth,
			'mx-auto',
			'border border-line bg-surface',
			isFocused && 'border-ink'
		)}
	>
		<AutoHeightTextarea
			bind:this={textareaComponent}
			dataTestId={E2E_TEST_IDS.session.messageInput}
			bind:value={message}
			placeholder={m['features.conversation.session.composer.placeholder']()}
			className="flex min-h-8 w-full min-w-0 items-center self-center"
			textareaClass="message-body text-ink px-0 py-0 leading-8 placeholder:text-ink-muted"
			ariaKeyShortcuts={focusHotkeyAria}
			LINE_HEIGHT={32}
			VERTICAL_PADDING={0}
			onkeydown={handleKeyDown}
			onfocus={() => (isFocused = true)}
			onblur={() => (isFocused = false)}
		/>

		<!-- Stays mounted while hidden so the shortcut keeps working with a draft in the field -->
		<HotkeyKbd
			hotkey={FOCUS_HOTKEY}
			onActivate={() => textareaComponent?.focus()}
			class={cn('self-center max-md:hidden', (isFocused || message) && 'hidden')}
		/>

		<div class="flex shrink-0 items-center gap-1 self-end">
			<IconButton
				bind:this={suggestButton}
				icon={Sparkles}
				type="OUTLINED"
				variant="TEXT"
				class="size-8 border-transparent bg-transparent"
				ariaLabel={suggestLabel}
				tooltip={suggestLabel}
				ariaExpanded={suggestions.isOpen && !isSendBlocked}
				disabled={isSendBlocked || messagesContext.messages.length === 0}
				dataTestId={E2E_TEST_IDS.session.suggestRepliesButton}
				onClick={suggestions.toggle}
			/>
			<SendButton
				disabled={!message.trim() || isSendBlocked}
				pending={isSendBlocked}
				onclick={sendUserMessage}
			/>
		</div>
	</div>
</div>
