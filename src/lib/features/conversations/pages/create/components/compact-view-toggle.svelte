<script lang="ts">
	import { Switch } from 'bits-ui';

	interface Props {
		checked: boolean;
		label: string;
		ariaLabel: string;
		dataTestId?: string;
	}

	let { checked = $bindable(), label, ariaLabel, dataTestId }: Props = $props();
</script>

<!-- Small labelled switch shared by the type and tone steps (compact view, ported from #75). -->
<label class="inline-flex shrink-0 cursor-pointer items-center gap-2">
	<Switch.Root
		bind:checked
		aria-label={ariaLabel}
		data-testid={dataTestId}
		class="inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-line bg-accent-soft p-0.5 transition-colors data-[state=checked]:bg-ink"
	>
		<Switch.Thumb
			class="block size-4 rounded-full bg-surface transition-transform data-[state=checked]:translate-x-4"
		/>
	</Switch.Root>
	<span class="text-sm font-medium text-ink">{label}</span>
</label>
