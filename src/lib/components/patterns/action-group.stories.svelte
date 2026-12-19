<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { BookOpen, CirclePlus, Gamepad2, MessageSquarePlus } from 'lucide-svelte';
	import { Button } from '$lib/components/buttons/button';
	import { Pill } from '$lib/components/data-display';

	const { Story } = defineMeta({
		title: 'Patterns/Action group',
		tags: ['autodocs'],
		parameters: {
			layout: 'padded',
			docs: {
				description: {
					component:
						'One primary pill, outlined secondaries, and a dashed "coming soon" pill (never a disabled solid button). On phones the primary sits on its own row of a 2-column grid; from `sm` everything is one wrapping row.'
				}
			}
		}
	});

	const iconClass = 'size-4 shrink-0';
</script>

{#snippet group()}
	<div
		role="group"
		class="grid w-full grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
		aria-label="Quick actions"
	>
		<Button class="col-span-2 min-w-0 px-3 sm:px-4">
			<MessageSquarePlus class={iconClass} aria-hidden="true" />
			New conversation
		</Button>
		<Button type="OUTLINED" variant="TEXT" class="min-w-0 px-3 sm:px-4">
			<CirclePlus class="{iconClass} text-ink-muted" aria-hidden="true" />
			Add words
		</Button>
		<Button type="OUTLINED" variant="TEXT" class="min-w-0 px-3 sm:px-4">
			<BookOpen class="{iconClass} text-ink-muted" aria-hidden="true" />
			Words list
			<span class="text-ink-muted tabular-nums">128</span>
		</Button>
		<span
			class="inline-flex h-10 min-w-0 cursor-not-allowed items-center justify-center gap-2 rounded-full border border-dashed border-line px-3 text-sm font-medium whitespace-nowrap text-ink-muted sm:px-4"
			title="Games are coming soon"
		>
			<Gamepad2 class={iconClass} aria-hidden="true" />
			Games
			<Pill class="font-semibold tracking-wide uppercase">Soon</Pill>
		</span>
	</div>
{/snippet}

<Story name="Desktop">
	<div class="max-w-3xl">
		{@render group()}
	</div>
</Story>

<Story name="Phone (narrow container)">
	<div class="w-80 max-w-full">
		{@render group()}
	</div>
</Story>
