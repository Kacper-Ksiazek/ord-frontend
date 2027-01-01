import type { Page } from '@playwright/test';

export type ViewportOverflowOffender = {
	tag: string;
	id: string;
	testId: string;
	className: string;
	right: number;
	width: number;
	scrollWidth: number;
	clientWidth: number;
	scrollLeft: number;
};

export type ViewportOverflowReport = {
	viewportWidth: number;
	documentScrollWidth: number;
	documentClientWidth: number;
	documentScrollLeft: number;
	offenders: ViewportOverflowOffender[];
};

/**
 * Finds visible elements whose painted box extends past the viewport (horizontal),
 * scoped to main app regions — not the whole document tree (skips head/scripts).
 */
export async function measureViewportContentOverflow(
	page: Page,
	options: { tolerancePx?: number; rootSelectors?: string[] } = {}
): Promise<ViewportOverflowReport> {
	const tolerancePx = options.tolerancePx ?? 1;
	const rootSelectors = options.rootSelectors ?? ['.app-bg-col'];

	return page.evaluate(
		({ tolerancePx, rootSelectors }) => {
			const viewportWidth = document.documentElement.clientWidth;
			const doc = document.documentElement;
			const offenders: ViewportOverflowOffender[] = [];

			const roots: Element[] = [];
			for (const selector of rootSelectors) {
				const el = document.querySelector(selector);
				if (el) roots.push(el);
			}
			if (roots.length === 0) roots.push(document.body);

			const seen = new Set<Element>();

			const describe = (el: HTMLElement): Omit<ViewportOverflowOffender, never> => {
				const rect = el.getBoundingClientRect();

				return {
					tag: el.tagName.toLowerCase(),
					id: el.id,
					testId: el.getAttribute('data-testid') ?? '',
					className: typeof el.className === 'string' ? el.className.slice(0, 120) : '',
					right: Math.round(rect.right),
					width: Math.round(rect.width),
					scrollWidth: el.scrollWidth,
					clientWidth: el.clientWidth,
					scrollLeft: el.scrollLeft
				};
			};

			const visit = (el: Element) => {
				if (!(el instanceof HTMLElement) || seen.has(el)) return;
				seen.add(el);

				const style = getComputedStyle(el);
				if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
					return;
				}

				const rect = el.getBoundingClientRect();
				if (rect.width < 2 || rect.height < 2) {
					for (const child of el.children) visit(child);

					return;
				}

				const paintsPastViewport = rect.right > viewportWidth + tolerancePx;

				if (paintsPastViewport) {
					offenders.push(describe(el));
				}

				for (const child of el.children) visit(child);
			};

			for (const root of roots) visit(root);

			offenders.sort((a, b) => b.right - a.right);

			return {
				viewportWidth,
				documentScrollWidth: doc.scrollWidth,
				documentClientWidth: doc.clientWidth,
				documentScrollLeft: doc.scrollLeft,
				offenders
			};
		},
		{ tolerancePx, rootSelectors }
	);
}
