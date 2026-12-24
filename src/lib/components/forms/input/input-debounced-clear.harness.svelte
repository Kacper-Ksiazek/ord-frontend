<script lang="ts">
	import Input from './input.svelte';

	interface Props {
		value: string;
	}

	let { value = $bindable('') }: Props = $props();

	function clearValue() {
		value = '';
	}
</script>

<Input debounced bind:value dataTestId="debounced-input" />
<button type="button" data-testid="clear-value" onclick={clearValue}>Clear</button>
