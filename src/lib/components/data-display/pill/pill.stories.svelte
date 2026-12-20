<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { Zap } from 'lucide-svelte';
	import { Pill } from './index';
	import type { PillTone } from './index';

	const { Story } = defineMeta({
		title: 'Components/Data Display/Pill',
		component: Pill,
		tags: ['autodocs'],
		args: { tone: 'neutral' },
		argTypes: {
			tone: {
				control: 'select',
				options: [
					'neutral',
					'highlight',
					'score-low',
					'score-low-medium',
					'score-medium',
					'score-high',
					'score-perfect'
				]
			}
		}
	});

	const tones: PillTone[] = [
		'neutral',
		'highlight',
		'score-low',
		'score-low-medium',
		'score-medium',
		'score-high',
		'score-perfect'
	];
</script>

<Story name="Playground">
	{#snippet template(args)}
		<Pill tone={args.tone}>Due today</Pill>
	{/snippet}
</Story>

<Story name="Tones">
	{#snippet template()}
		<div class="flex flex-wrap items-center gap-2">
			{#each tones as tone (tone)}
				<Pill {tone}>{tone}</Pill>
			{/each}
			<Pill tone="highlight" icon={Zap}>+120 XP</Pill>
		</div>
	{/snippet}
</Story>
