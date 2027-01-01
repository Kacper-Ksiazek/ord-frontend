<script lang="ts">
	import { tick } from 'svelte';
	import { DropdownMenu } from 'bits-ui';
	import { ChevronDown, LoaderCircle, Plus } from 'lucide-svelte';
	import { createUpdateSelectedLearningLanguageMutation } from '$auth/api-client/mutations';
	import { createLanguageProficienciesQuery } from '$auth/api-client/queries';
	import { authStore } from '$auth/stores';
	import { getUserLearningLanguages } from '$auth/utils/get-user-learning-languages';
	import LanguageNameFlag from '$lib/assets/images/country-flags/language-name-flag.svelte';
	import type { LanguageName } from '$lib/types/core/domain/languages';
	import { cn } from '$lib/utils/cn';
	import { getApiErrorMessage } from '$lib/utils/get-api-error-message';
	import * as m from '$lib/paraglide/messages.js';
	import { toast } from '$lib/components/utils/toast';
	import { E2E_TEST_IDS } from '$appLayouts/testing/test-ids';
	import { sidebarStore } from '../sidebar.store.svelte';

	const updateLearningLanguageMutation = createUpdateSelectedLearningLanguageMutation();
	const languageProficienciesQuery = createLanguageProficienciesQuery();

	interface Props {
		language?: LanguageName;
	}

	const LANGUAGE_LABELS: Record<LanguageName, string> = {
		ENGLISH: 'English',
		POLISH: 'Polish',
		GERMAN: 'German',
		FRENCH: 'French',
		SPANISH: 'Spanish',
		ITALIAN: 'Italian',
		NORWEGIAN: 'Norwegian',
		RUSSIAN: 'Russian',
		SLOVENIAN: 'Slovenian'
	};

	const menuItemClasses =
		'flex h-10 w-full cursor-pointer items-center gap-2 rounded-control px-2 text-sm text-ink outline-none hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60';

	let { language = 'ENGLISH' }: Props = $props();

	let hasReconciledSelectedLanguage = $state(false);

	const learningLanguages = $derived(
		getUserLearningLanguages(
			languageProficienciesQuery.isSuccess ? languageProficienciesQuery.data : undefined
		)
	);

	const selectedLearningLanguage = $derived(
		authStore.user?.selectedLearningLanguage ?? language ?? 'ENGLISH'
	);

	const displayLanguage = $derived.by(() => {
		if (learningLanguages.length === 0) {
			return selectedLearningLanguage;
		}

		if (learningLanguages.includes(selectedLearningLanguage)) {
			return selectedLearningLanguage;
		}

		return learningLanguages[0];
	});

	const displayLabel = $derived(LANGUAGE_LABELS[displayLanguage] ?? displayLanguage);
	const showsLabels = $derived(sidebarStore.showsLabels);
	const canSwitchLanguage = $derived(learningLanguages.length > 1);
	const isProficienciesLoading = $derived(languageProficienciesQuery.isPending);
	const showMenuLoadingState = $derived(isProficienciesLoading && learningLanguages.length === 0);
	const isSwitchingLanguage = $derived(updateLearningLanguageMutation.isPending);

	const triggerTitle = $derived(`Currently learning: ${displayLabel}`);
	const triggerAriaLabel = $derived(`Change learning language, currently ${displayLabel}`);

	const triggerClasses = $derived(
		cn(
			'flex h-12 w-full shrink-0 items-center rounded-control transition-colors',
			'hover:bg-accent-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20',
			showsLabels
				? 'gap-2 justify-start border border-line bg-surface px-2 text-left'
				: 'justify-center px-0'
		)
	);

	$effect(() => {
		if (hasReconciledSelectedLanguage) {
			return;
		}

		if (!languageProficienciesQuery.isSuccess || learningLanguages.length === 0) {
			return;
		}

		const selected = authStore.user?.selectedLearningLanguage;
		if (!selected || learningLanguages.includes(selected)) {
			hasReconciledSelectedLanguage = true;

			return;
		}

		hasReconciledSelectedLanguage = true;
		const nextLanguage = learningLanguages[0];

		void (async () => {
			// Let progress/home queries schedule before a reconcile PUT invalidates them.
			await tick();
			updateLearningLanguageMutation.mutate(
				{ selectedLearningLanguage: nextLanguage },
				{
					onError: (error) => {
						toast.error(
							getApiErrorMessage(error, m['features.app-layouts.sidebar-learning-language.update_error']())
						);
					}
				}
			);
		})();
	});

	function handleLanguageSelect(nextLanguage: LanguageName) {
		if (!authStore.user || nextLanguage === authStore.user.selectedLearningLanguage) {
			return;
		}

		updateLearningLanguageMutation.mutate(
			{ selectedLearningLanguage: nextLanguage },
			{
				onError: (error) => {
					toast.error(
						getApiErrorMessage(error, m['features.app-layouts.sidebar-learning-language.update_error']())
					);
				}
			}
		);
	}

	function handleAddNewLanguage() {}
</script>

<div class="px-3 my-2 h-12 shrink-0">
	<DropdownMenu.Root>
		<DropdownMenu.Trigger
			data-testid={E2E_TEST_IDS.sidebar.learningLanguageTrigger}
			class={triggerClasses}
			aria-label={triggerAriaLabel}
			title={showsLabels ? undefined : triggerTitle}
			disabled={showMenuLoadingState || isSwitchingLanguage}
			aria-busy={isSwitchingLanguage}
		>
			<LanguageNameFlag language={displayLanguage} class={showsLabels ? undefined : 'h-5 w-8'} />

			{#if showsLabels}
				<div class="flex h-8 min-w-0 flex-1 flex-col justify-center overflow-hidden text-left">
					<p class="truncate text-xs leading-4 text-ink-muted">Currently learning</p>
					<p class="truncate text-sm font-semibold leading-4 text-ink">
						{#if isSwitchingLanguage}
							{m['features.app-layouts.sidebar-learning-language.switching']()}
						{:else}
							{displayLabel}
						{/if}
					</p>
				</div>

				{#if isSwitchingLanguage}
					<LoaderCircle
						class="ml-auto h-4 w-4 shrink-0 animate-spin text-ink-subtle"
						aria-hidden="true"
					/>
				{:else if canSwitchLanguage || showMenuLoadingState}
					<ChevronDown class="ml-auto h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" />
				{/if}
			{/if}
		</DropdownMenu.Trigger>

		<DropdownMenu.Portal>
			<DropdownMenu.Content
				data-testid={E2E_TEST_IDS.sidebar.learningLanguageMenu}
				class="overlay-surface z-50 mt-1 w-52 p-1"
				align="start"
				side={showsLabels ? 'bottom' : 'right'}
				sideOffset={8}
			>
				{#if showMenuLoadingState}
					<div class="px-2 py-3 text-sm text-ink-muted" role="status">
						{m['features.app-layouts.sidebar-learning-language.loading']()}
					</div>
				{:else if languageProficienciesQuery.isError}
					<div class="px-2 py-3 text-sm text-ink-muted" role="alert">
						{m['features.app-layouts.sidebar-learning-language.load_error']()}
					</div>
				{:else}
					{#each learningLanguages as languageName (languageName)}
						<DropdownMenu.Item
							onSelect={() => handleLanguageSelect(languageName)}
							class={cn(menuItemClasses, displayLanguage === languageName && 'bg-accent-soft font-medium')}
						>
							<LanguageNameFlag language={languageName} />
							<span class="truncate">{LANGUAGE_LABELS[languageName]}</span>
						</DropdownMenu.Item>
					{/each}
				{/if}

				<DropdownMenu.Separator class="my-1 h-px bg-line" />

				<DropdownMenu.Item onSelect={handleAddNewLanguage} class={menuItemClasses}>
					<Plus class="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
					<span class="truncate">{m['features.app-layouts.sidebar-learning-language.add_new']()}</span>
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	</DropdownMenu.Root>
</div>
