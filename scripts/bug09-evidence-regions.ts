import type { Locator, Page } from 'playwright';

export type RegionLegend = { n: number; label: string };
export type RegionBox = { n: number; x: number; y: number; width: number; height: number };
export type RegionsFile = { legend: RegionLegend[]; boxes: RegionBox[] };

const PAD = 4;

async function boxFromRaw(
	n: number,
	raw: { x: number; y: number; width: number; height: number } | null
): Promise<RegionBox | null> {
	if (!raw) {
		return null;
	}

	return {
		n,
		x: Math.max(0, raw.x - PAD),
		y: Math.max(0, raw.y - PAD),
		width: raw.width + PAD * 2,
		height: raw.height + PAD * 2
	};
}

export async function boxFromLocator(
	page: Page,
	locator: string,
	n: number
): Promise<RegionBox | null> {
	const el = page.locator(locator).first();
	await el.scrollIntoViewIfNeeded().catch(() => {});

	return boxFromRaw(n, await el.boundingBox());
}

export async function boxFromElement(locator: Locator, n: number): Promise<RegionBox | null> {
	await locator
		.first()
		.scrollIntoViewIfNeeded()
		.catch(() => {});

	return boxFromRaw(n, await locator.first().boundingBox());
}

export function mergeRegions(legend: RegionLegend[], boxes: (RegionBox | null)[]): RegionsFile {
	const filtered = boxes.filter((b): b is RegionBox => b !== null);

	return { legend, boxes: filtered };
}
