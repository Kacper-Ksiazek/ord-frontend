<script lang="ts">
	import { Sparkles } from 'lucide-svelte';
	import { Panel, SectionHeader } from '$lib/components/layout';
	import { Pill } from '$lib/components/data-display';
	import * as m from '$lib/paraglide/messages.js';

	/** Placeholder for future AI-generated session summary + actionable CTAs. */
</script>

<Panel
	gap="sm"
	class="min-h-0 flex-1 border-dashed bg-transparent"
	aria-label={m['features.conversation.session.summary.verdict.placeholder.aria_label']()}
	dataTestId="verdict-ai-summary-placeholder"
>
	<SectionHeader
		icon={Sparkles}
		level="h3"
		title={m['features.conversation.session.summary.verdict.placeholder.heading']()}
	>
		{#snippet action()}
			<Pill>{m['features.conversation.session.summary.verdict.placeholder.coming_soon']()}</Pill>
		{/snippet}
	</SectionHeader>

	<p class="text-sm leading-relaxed text-ink-muted">
		{m['features.conversation.session.summary.verdict.placeholder.description']()}
	</p>

	<div class="flex flex-wrap gap-2" aria-hidden="true">
		<span class="rounded-full border border-dashed border-line px-3 py-1.5 text-sm text-ink-muted">
			{m['features.conversation.session.summary.verdict.placeholder.suggested_action_1']()}
		</span>
		<span class="rounded-full border border-dashed border-line px-3 py-1.5 text-sm text-ink-muted">
			{m['features.conversation.session.summary.verdict.placeholder.suggested_action_2']()}
		</span>
	</div>
</Panel>
