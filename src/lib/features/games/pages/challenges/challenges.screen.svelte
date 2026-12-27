<script lang="ts">
	import type { GameDifficulty } from '$games/types';
	import { Gamepad2 } from 'lucide-svelte';
	import {
		DEFAULT_GAME_DIFFICULTY,
		GAME_DIFFICULTIES,
		GAME_TYPES
	} from '$games/shared/constants/enum-values';
	import { GAMES } from '$games/shared/constants/games';
	import { buildGamePath } from '$games/shared/utils/build-game-path';
	import { getGameDifficultyLabel } from '$games/shared/utils/get-game-labels';
	import { E2E_TEST_IDS } from '$games/testing/test-ids';
	import { Button } from '$lib/components/buttons/button';
	import { PageHeader, Panel } from '$lib/components/layout';
	import { Breadcrumb } from '$lib/components/navigation/breadcrumb';
	import ContentCard from '$lib/components/utils/content-card.svelte';
	import { PageContentContainer } from '$lib/components/utils/page-content-container';
	import * as m from '$lib/paraglide/messages.js';

	let selectedDifficulty = $state<GameDifficulty>(DEFAULT_GAME_DIFFICULTY);
</script>

<svelte:head>
	<title>{m['features.games.challenges.title']()}</title>
</svelte:head>

<PageContentContainer>
	<ContentCard data-testid={E2E_TEST_IDS.challenges.page}>
		<div class="flex flex-col gap-6 pb-6">
			<Breadcrumb
				crumbs={[
					{ label: m['features.conversation.create.form.breadcrumb.home'](), href: '/' },
					{ label: m['features.games.challenges.title']() }
				]}
			/>

			<PageHeader
				icon={Gamepad2}
				title={m['features.games.challenges.title']()}
				subtitle={m['features.games.challenges.subtitle']()}
				headingTestId={E2E_TEST_IDS.challenges.heading}
			/>
		</div>

		<div class="flex flex-col gap-4">
			<div
				role="group"
				aria-labelledby="challenges-difficulty-label"
				class="flex flex-wrap items-center gap-x-3 gap-y-2"
			>
				<span id="challenges-difficulty-label" class="label">
					{m['features.games.challenges.difficulty_label']()}
				</span>
				<div class="flex flex-wrap items-center gap-2">
					{#each GAME_DIFFICULTIES as difficulty (difficulty)}
						<Button
							type="OUTLINED"
							variant="TEXT"
							pressed={selectedDifficulty === difficulty}
							onClick={() => (selectedDifficulty = difficulty)}
							dataTestId={E2E_TEST_IDS.challenges.difficulty(difficulty)}
						>
							{getGameDifficultyLabel(difficulty)}
						</Button>
					{/each}
				</div>
			</div>

			<Panel class="py-0">
				<ul class="flex flex-col divide-y divide-line-subtle">
					{#each GAME_TYPES as type (type)}
						{@const game = GAMES[type]}
						<li class="flex items-center gap-x-4 py-4">
							<game.icon class="size-5 shrink-0 text-ink-muted" aria-hidden="true" />
							<div class="min-w-0 flex-1">
								<h2 class="heading-6">{game.title()}</h2>
								<p class="text-sm text-ink-muted">{game.description()}</p>
							</div>
							<Button
								type="OUTLINED"
								variant="TEXT"
								class="shrink-0"
								href={buildGamePath(type, selectedDifficulty)}
								ariaLabel={m['features.games.challenges.start_aria']({ game: game.title() })}
								dataTestId={E2E_TEST_IDS.challenges.start(type)}
							>
								{m['features.games.challenges.start']()}
							</Button>
						</li>
					{/each}
				</ul>
			</Panel>
		</div>
	</ContentCard>
</PageContentContainer>
