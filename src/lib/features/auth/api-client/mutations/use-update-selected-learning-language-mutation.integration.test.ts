import { describe, expect, it, beforeEach, vi } from 'vitest';
import type { MutationObserverOptions } from '@tanstack/query-core';
import { MutationObserver, QueryClient } from '@tanstack/query-core';
import { authStore } from '$auth/stores';
import type { UserDTO } from '$auth/types';
import type { MeResponse } from '$auth/types/api/responses';
import type { UpdateSelectedLearningLanguageBody } from '$auth/types';
import { learningLanguageSwitchStore } from '$auth/stores/learning-language-switch.store.svelte';
import { createUpdateSelectedLearningLanguageMutationOptions } from './update-selected-learning-language-mutation.options';
import { createUpdateSelectedLearningLanguageMutationOptionsMainBaseline } from './update-selected-learning-language-mutation.options.main-baseline';

const { httpPutUpdateSelectedLearningLanguage } = vi.hoisted(() => ({
	httpPutUpdateSelectedLearningLanguage: vi.fn()
}));

vi.mock('../api/http-put-update-selected-learning-language', () => ({
	httpPutUpdateSelectedLearningLanguage
}));

vi.mock('$lib/components/utils/toast', () => ({
	toast: { error: vi.fn(), success: vi.fn() }
}));

const baseUser: UserDTO = {
	id: 'user-1',
	email: 'learner@ord.test',
	name: 'Learner',
	selectedLearningLanguage: 'ENGLISH',
	nativeLanguage: 'POLISH',
	accountInitialized: true
};

type PutGate = { release: (() => void) | null };

function createMutationObserver(
	queryClient: QueryClient,
	options: MutationObserverOptions<
		MeResponse,
		Error,
		UpdateSelectedLearningLanguageBody,
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		any
	>
) {
	return new MutationObserver(queryClient, {
		...options,
		retry: false
	});
}

/**
 * Two concurrent `mutate()` calls on the real mutation options — models auto-reconcile
 * (#140) `mutate(ENGLISH)` overlapping a user `mutate(GERMAN)` (or rapid double switch).
 */
async function runOverlappingGermanThenEnglish(
	queryClient: QueryClient,
	options: MutationObserverOptions<
		MeResponse,
		Error,
		UpdateSelectedLearningLanguageBody,
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		any
	>,
	germanGate: PutGate
) {
	const observer = createMutationObserver(queryClient, options);

	httpPutUpdateSelectedLearningLanguage.mockImplementation(
		async (body: UpdateSelectedLearningLanguageBody) => {
			if (body.selectedLearningLanguage === 'GERMAN') {
				await new Promise<void>((resolve) => {
					germanGate.release = resolve;
				});
			}

			return { selectedLearningLanguage: body.selectedLearningLanguage };
		}
	);

	const germanFlight = observer.mutate({ selectedLearningLanguage: 'GERMAN' });
	const englishFlight = observer.mutate({ selectedLearningLanguage: 'ENGLISH' });

	await englishFlight;

	if (germanGate.release) {
		germanGate.release();
	}

	await germanFlight.catch(() => undefined);
}

describe('updateSelectedLearningLanguage mutation (integration)', () => {
	beforeEach(() => {
		authStore.setUser(structuredClone(baseUser));
		learningLanguageSwitchStore.finish();
		httpPutUpdateSelectedLearningLanguage.mockReset();
		vi.clearAllMocks();
	});

	it('keeps ENGLISH when a held GERMAN PUT finishes after EN succeeds (branch / PR #150)', async () => {
		const queryClient = new QueryClient({
			defaultOptions: { mutations: { retry: false } }
		});
		const germanGate: PutGate = { release: null };

		await runOverlappingGermanThenEnglish(
			queryClient,
			createUpdateSelectedLearningLanguageMutationOptions(queryClient),
			germanGate
		);

		expect(authStore.user?.selectedLearningLanguage).toBe('ENGLISH');
	});

	it.fails(
		'origin/main callbacks let stale GERMAN onSuccess win after overlapping PUTs',
		async () => {
			const queryClient = new QueryClient({
				defaultOptions: { mutations: { retry: false } }
			});
			const germanGate: PutGate = { release: null };

			await runOverlappingGermanThenEnglish(
				queryClient,
				createUpdateSelectedLearningLanguageMutationOptionsMainBaseline(queryClient),
				germanGate
			);

			expect(authStore.user?.selectedLearningLanguage).toBe('ENGLISH');
		}
	);
});
