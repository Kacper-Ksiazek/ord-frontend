<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { CreateConversationForm } from './components';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import { E2E_TEST_IDS } from '$conversations/testing/test-ids';
</script>

<svelte:head>
	<title>{m['features.conversation.create.form.page_title']()}</title>
</svelte:head>

<PageContentContainer>
	<ContentCard data-testid={E2E_TEST_IDS.createConversation.page}>
		<CreateConversationForm />
	</ContentCard>
</PageContentContainer>
