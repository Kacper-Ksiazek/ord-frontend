<script lang="ts">
	import { Tooltip } from 'bits-ui';
	import ConversationListFiltersBar from './conversation-list-filters-bar.svelte';
	import type { ConversationListFiltersState } from '../../state/conversation-list-state.svelte';

	interface Props {
		filtersState: ConversationListFiltersState;
		hideClearButton?: boolean;
	}

	let { filtersState, hideClearButton = false }: Props = $props();
</script>

<Tooltip.Provider delayDuration={0}>
	<ConversationListFiltersBar {filtersState} {hideClearButton} />
</Tooltip.Provider>
