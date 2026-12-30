<script lang="ts">
	import { ScrollableWrapper } from '$lib/components/utils/scrollable-wrapper';
	import FixMistakes from './sections/fix-mistakes.svelte';
	import PhrasesToUse from './sections/phrases-to-use.svelte';
</script>

<ScrollableWrapper wrapperClass="min-h-0" contentClass="flex min-h-full flex-col gap-4 px-0 mr-2">
	<FixMistakes />
	<PhrasesToUse />
</ScrollableWrapper>
