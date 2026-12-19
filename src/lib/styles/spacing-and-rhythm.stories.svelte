<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';

	const { Story } = defineMeta({
		title: 'Foundations/Spacing & Rhythm',
		tags: ['autodocs'],
		parameters: { layout: 'padded' }
	});

	// The one rhythm from `design/foundation/visual-language.md` and `design/patterns/panels-and-section-headers.md`.
	const rules = [
		{ className: 'gap-8', usage: 'Between the major blocks of a page' },
		{ className: 'gap-4', usage: 'Between panels in a stack or grid' },
		{ className: 'p-5 sm:p-6', usage: 'Inside a panel (sm:p-6 on wide panels)' },
		{ className: 'gap-3 / gap-4', usage: 'Inside a panel (gap-3 for list panels)' }
	];

	const rows = ['Review the verb forms', 'Capture new phrases', 'Practice listening'];
</script>

<Story name="Rules">
	<div class="grid w-full max-w-4xl gap-4 sm:grid-cols-2">
		{#each rules as rule (rule.className)}
			<div class="flex flex-col gap-1 rounded-card border border-line bg-surface p-5">
				<code class="label-bold">.{rule.className}</code>
				<span class="caption">{rule.usage}</span>
			</div>
		{/each}
	</div>
</Story>

<Story name="Page stack">
	<!-- Plain markup specimen; replace with `Panel` / `SectionHeader` once those primitives exist. -->
	<div class="flex w-full max-w-3xl flex-col gap-8">
		<section class="flex flex-col gap-4">
			<h2 class="heading-5">Block one: panels with gap-4</h2>
			<div class="flex flex-col gap-4">
				<div class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 sm:p-6">
					<h3 class="heading-6">Panel</h3>
					<p class="body-small">p-5 (sm:p-6) padding, gap-4 between its children.</p>
				</div>
				<div class="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
					<h3 class="heading-6">List panel</h3>
					<ul class="divide-y divide-line-subtle">
						{#each rows as row (row)}
							<li class="flex items-center gap-x-4 py-3">
								<span class="truncate font-semibold text-ink">{row}</span>
								<span class="ml-auto caption tabular-nums">3 days ago</span>
							</li>
						{/each}
					</ul>
				</div>
			</div>
		</section>

		<section class="flex flex-col gap-4">
			<h2 class="heading-5">Block two: gap-8 above</h2>
			<div class="flex flex-col gap-4 rounded-card border border-line bg-surface p-5">
				<p class="body-small">
					The distance between the two blocks is gap-8; between panels it is gap-4.
				</p>
			</div>
		</section>
	</div>
</Story>
