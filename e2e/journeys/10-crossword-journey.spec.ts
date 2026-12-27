import { test, expect } from '@e2e/shared/fixtures/auth.fixture';
import { isE2eAuthConfigured } from '@e2e/shared/fixtures/test-env';
import { createChallengesPage, createGameShellComponent } from '@e2e/games';
import { createCrosswordComponent } from '@e2e/games/components/crossword.component';
import { mockCrosswordApi } from '@e2e/games/helpers/mock-crossword-api';

const SCREENS = [
	{ name: 'desktop', keyboardHeight: 0, use: { viewport: { width: 1280, height: 720 } } },
	{
		name: 'phone',
		keyboardHeight: 336,
		use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }
	}
];

for (const screen of SCREENS) {
	test.describe(`Crossword journey (${screen.name})`, () => {
		test.use(screen.use);

		test.beforeEach(() => {
			test.skip(!isE2eAuthConfigured(), 'E2E_OTP_CODE or E2E_OTP_FETCH_URL required');
		});

		test('solve a crossword, finish it with one word missing and read the review', async ({
			authenticatedPage
		}) => {
			const challengesPage = createChallengesPage(authenticatedPage);
			const gameShell = createGameShellComponent(authenticatedPage);
			const crossword = createCrosswordComponent(authenticatedPage);

			await mockCrosswordApi(authenticatedPage);

			await test.step('01. Start a crossword from the list', async () => {
				await authenticatedPage.goto(challengesPage.path);
				await challengesPage.expectLoaded();
				await challengesPage.startGame('CROSSWORD', 'EASY');
				await expect(crossword.board).toBeVisible();
				await expect(crossword.progress).toContainText('0 of 4');
			});

			await test.step('02. Solve a word from the grid', async () => {
				await crossword.cell(0, 0).click();
				await expect(crossword.currentClue).toContainText('1 across');

				if (screen.keyboardHeight > 0) {
					await crossword.openOnScreenKeyboard(screen.keyboardHeight);
				}

				await crossword.type('hover');
				await expect(crossword.progress).toContainText('1 of 4');
				await expect(crossword.finalWordCell(2)).toHaveValue('h');
			});

			await test.step('03. Turn at the crossing and solve the other word', async () => {
				await crossword.cell(4, 0).click();
				await expect(crossword.currentClue).toContainText('2 down');
				await crossword.type('re-enter');
				await expect(crossword.cell(4, 7)).toHaveValue('r');
				await expect(crossword.progress).toContainText('2 of 4');

				if (screen.keyboardHeight > 0) {
					await crossword.expectCurrentClueAbove(screen.keyboardHeight, crossword.cell(4, 7));
				}
			});

			await test.step('04. Solve a phrase from its clue', async () => {
				await crossword.clue('w2').click();
				await expect(crossword.cell(1, 5)).toBeFocused();
				await crossword.type('go through');
				await expect(crossword.progress).toContainText('3 of 4');
			});

			await test.step('05. Solve the final word, which fills the grid', async () => {
				await crossword.finalWordCell(0).click();
				await crossword.type('echo');
				await expect(crossword.cell(8, 6)).toHaveValue('c');
			});

			await test.step('06. Hear about the missing word and keep playing', async () => {
				await crossword.finish.click();
				await expect(crossword.finishDialog).toContainText('Incomplete words: 1.');
				await crossword.finishStay.click();
				await expect(crossword.finishDialog).toBeHidden();
				await expect(crossword.cell(0, 0)).toHaveValue('h');
			});

			await test.step('07. Finish without the missing word', async () => {
				const finishRequest = authenticatedPage.waitForRequest('**/games/crossword/finish');

				await crossword.finish.click();
				await crossword.finishConfirm.click();

				expect((await finishRequest).postDataJSON().answers).toEqual({
					finalWord: 'echo',
					questions: [
						{ id: 'w0', answer: 'hover' },
						{ id: 'w2', answer: 'go through' },
						{ id: 'w1', answer: 're-enter' }
					]
				});
			});

			await test.step('08. Read the review', async () => {
				await expect(gameShell.result).toBeVisible();
				await expect(crossword.reviewedWord('final-word')).toContainText('Correct');
				await expect(crossword.reviewedWord('w1')).toContainText('re-enter');
				await expect(crossword.reviewedWord('w3')).toContainText('touché');
				await expect(crossword.reviewedWord('w3')).toContainText('No answer');
			});
		});
	});
}
