import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { isE2eAuthConfigured } from '@e2e/shared/fixtures/test-env';
import {
	createChallengesPage,
	createGameShellComponent,
	MOCK_GAMES,
	mockGamesApi
} from '@e2e/games';

/** What all games share. Playing one to the end belongs to that game's own journey. */
test.describe('Challenges journey', () => {
	test.beforeEach(() => {
		test.skip(!isE2eAuthConfigured(), 'E2E_OTP_CODE or E2E_OTP_FETCH_URL required');
	});

	test('start each game from the list, recover from missing words and leave mid-way', async ({
		authenticatedPage
	}) => {
		const challengesPage = createChallengesPage(authenticatedPage);
		const gameShell = createGameShellComponent(authenticatedPage);

		await mockGamesApi(authenticatedPage, {
			status: 400,
			message: 'Not enough words to generate a game'
		});

		for (const [index, game] of MOCK_GAMES.entries()) {
			const step = (offset: number) => String(index * 3 + offset).padStart(2, '0');

			await test.step(`${step(1)}. Start ${game.slug} without enough words`, async () => {
				await challengesPage.openFromSidebar();
				await challengesPage.expectLoaded();

				const startRequest = authenticatedPage.waitForRequest(`**/games/${game.slug}/start`);
				await challengesPage.startGame(game.type, 'MEDIUM');

				expect((await startRequest).postDataJSON()).toEqual({
					difficulty: 'MEDIUM',
					language: 'ENGLISH'
				});
				await expect(gameShell.notEnoughWords).toBeVisible();
			});

			await test.step(`${step(2)}. Start ${game.slug} again and stay when asked to leave`, async () => {
				await challengesPage.openFromSidebar();
				await challengesPage.startGame(game.type, 'EASY');
				await expect(gameShell.play).toBeVisible();

				await gameShell.leaveButton.click();
				await expect(gameShell.leaveDialog).toBeVisible();
				await gameShell.leaveStay.click();
				await expect(gameShell.leaveDialog).toBeHidden();
				await expect(gameShell.play).toBeVisible();
			});

			await test.step(`${step(3)}. Leave ${game.slug} and cancel it`, async () => {
				const cancelRequest = authenticatedPage.waitForRequest('**/games/cancel/*');

				await gameShell.leaveButton.click();
				await gameShell.leaveConfirm.click();

				expect((await cancelRequest).postDataJSON()).toEqual({
					duration: expect.stringMatching(/^\d{2}:\d{2}:\d{2}$/)
				});
				await challengesPage.expectLoaded();
			});
		}

		await test.step('10. Go back after leaving without starting a new game', async () => {
			await authenticatedPage.goBack();
			await challengesPage.expectLoaded();
			await expect(authenticatedPage).toHaveURL(/\/challenges$/);
		});
	});
});
