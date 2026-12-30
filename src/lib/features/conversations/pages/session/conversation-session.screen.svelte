<script lang="ts">
	import { onDestroy } from 'svelte';
	import { FeedbackPanel, MessagesPanel } from './components';
	import { toastViewportStore } from '$lib/components/utils/toast/toast-viewport.svelte';
	import { stopSpeaking } from '$lib/utils/speak-text';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
	import { useInitializeConversation } from './services/use-initialize-conversation.svelte';
	import { usePracticePersistence } from './services/use-practice-persistence.svelte';
	import { useSidepanelPersistence } from './services/use-sidepanel-persistence.svelte';

	useInitializeConversation();
	usePracticePersistence();
	useSidepanelPersistence();

	onDestroy(() => {
		stopSpeaking();
		toastViewportStore.reset();
	});
</script>

<div
	class="w-full flex-1 mx-auto flex h-full justify-between"
	data-testid={E2E_TEST_IDS.session.page}
>
	<MessagesPanel />

	<FeedbackPanel />
</div>
