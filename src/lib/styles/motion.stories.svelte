<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';

	const { Story } = defineMeta({
		title: 'Foundations/Motion',
		tags: ['autodocs'],
		parameters: { layout: 'padded' }
	});

	// Budget and curves from `design/foundation/motion.md`.
	const timings = [
		{ moment: 'Hover / focus / open', duration: '150–200ms', easing: 'default (transition-colors)' },
		{ moment: 'Entrance', duration: '300–900ms', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
		{ moment: 'Hero entrance', duration: 'home only', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
	];
</script>

<script lang="ts">
	let entered = $state(true);

	function replay() {
		entered = false;
		// Two frames so the hidden state is painted before transitioning back in.
		window.requestAnimationFrame(() => window.requestAnimationFrame(() => (entered = true)));
	}
</script>

<Story name="Timing">
	<div class="w-full max-w-3xl overflow-hidden rounded-card border border-line bg-surface">
		<table class="w-full text-left">
			<thead>
				<tr class="border-b border-line">
					<th class="table-header px-5 py-3">Moment</th>
					<th class="table-header px-5 py-3">Duration</th>
					<th class="table-header px-5 py-3">Easing</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-line-subtle">
				{#each timings as timing (timing.moment)}
					<tr>
						<td class="px-5 py-3 font-semibold text-ink">{timing.moment}</td>
						<td class="px-5 py-3 tabular-nums body-small">{timing.duration}</td>
						<td class="px-5 py-3"><code class="code">{timing.easing}</code></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</Story>

<Story name="Hover transition">
	<div class="flex max-w-xl flex-col gap-4">
		<p class="body-small">
			Hover the row. Only the color transitions, for 150ms; never <code class="code"
				>transition-all</code
			>.
		</p>
		<div class="flex items-center rounded-card border border-line bg-surface p-2">
			<button
				type="button"
				class="w-full rounded-control px-4 py-3 text-left text-ink transition-colors duration-150 hover:bg-accent-soft"
			>
				Hover me
			</button>
		</div>
	</div>
</Story>

<Story name="Entrance">
	<div class="flex max-w-xl flex-col gap-4">
		<p class="body-small">
			One entrance moment per screen, animating only <code class="code">opacity</code> and
			<code class="code">transform</code>. With <code class="code">prefers-reduced-motion</code> the
			panel appears instantly. In the app this is the <code class="code">scrollReveal</code> attachment (PR
			#91); this demo uses plain CSS transitions.
		</p>
		<div
			class={[
				'flex flex-col gap-3 rounded-card border border-line bg-surface p-5 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
				entered ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
			]}
		>
			<h3 class="heading-6">Mastery</h3>
			<div
				class="h-1.5 w-full overflow-hidden rounded-full bg-accent-soft"
				role="progressbar"
				aria-label="Mastery"
				aria-valuenow={72}
				aria-valuemin={0}
				aria-valuemax={100}
			>
				<div
					class={[
						'h-full w-[72%] origin-left rounded-full bg-ink transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
						entered ? 'scale-x-100' : 'scale-x-0'
					]}
				></div>
			</div>
			<p class="caption tabular-nums">72% · 14 days</p>
		</div>
		<div>
			<button
				type="button"
				onclick={replay}
				class="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:bg-accent-soft"
			>
				Replay
			</button>
		</div>
	</div>
</Story>
