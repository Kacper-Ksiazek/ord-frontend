import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import baselineJson from './class-ratchet.baseline.json';

/**
 * Class ratchet guard (Storybook plan, guard 5). Counts off-scale design classes per file in
 * `src/**\/*.svelte` against `class-ratchet.baseline.json`. Counts may only go down:
 * - a count goes up (or a new file appears) -> fail, use the on-scale token instead;
 * - a count goes down -> fail with a reminder to tighten the baseline:
 *   `UPDATE_BASELINE=1 bun run test:server` rewrites it (it only ever lowers it; raising is refused unless
 * `UPDATE_BASELINE=force`, reserved for seeding a new pattern).
 * See `docs/ai-rules/testing/storybook-stories.md` and `design/foundation/visual-language.md`.
 */
const SRC_ROOT = resolve(import.meta.dirname, '../..');
const BASELINE_PATH = resolve(import.meta.dirname, 'class-ratchet.baseline.json');

const PATTERNS = {
	'off-scale-radius':
		/\brounded(?:-(?:t|r|b|l|s|e|tl|tr|bl|br|ss|se|es|ee))?-(?:xs|sm|md|lg|xl|2xl|3xl)\b/g,
	'arbitrary-radius': /\brounded-\[[^\]]*\]/g,
	'legacy-brand-color':
		/\b(?:bg|text|border|ring|from|to|via|fill|stroke|outline|divide)-(?:primary|secondary)-\d+\b/g,
	'off-scale-shadow': /\bshadow-(?:sm|md|lg|xl)\b/g,
	'arbitrary-shadow': /\bshadow-\[/g,
	'dark-variant': /\bdark:/g
} as const;

type PatternName = keyof typeof PATTERNS;

/** `dark-variant` also scans class maps in `.ts` (not tests); every other pattern is `.svelte` only. */
const SCANS_TS = new Set<PatternName>(['dark-variant']);

type Baseline = Record<PatternName, Record<string, number>>;

function listSourceFiles(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return entry.name === 'paraglide' ? [] : listSourceFiles(path);

		const isSource =
			entry.name.endsWith('.svelte') ||
			(entry.name.endsWith('.ts') && !/\.(test|spec)\.ts$/.test(entry.name));

		return isSource ? [path] : [];
	});
}

function measure(): Baseline {
	const result = Object.fromEntries(Object.keys(PATTERNS).map((name) => [name, {}])) as Baseline;

	for (const file of listSourceFiles(SRC_ROOT)) {
		const source = readFileSync(file, 'utf8');
		const rel = relative(SRC_ROOT, file).split('\\').join('/');

		for (const [name, pattern] of Object.entries(PATTERNS)) {
			if (file.endsWith('.ts') && !SCANS_TS.has(name as PatternName)) continue;

			const count = source.match(pattern)?.length ?? 0;
			if (count > 0) result[name as PatternName][rel] = count;
		}
	}

	return result;
}

const baseline = baselineJson as Baseline;
const current = measure();

const updating = process.env.UPDATE_BASELINE === '1' || process.env.UPDATE_BASELINE === 'force';

if (updating) {
	for (const name of Object.keys(PATTERNS) as PatternName[]) {
		for (const [file, count] of Object.entries(current[name])) {
			if (process.env.UPDATE_BASELINE !== 'force' && count > (baseline[name][file] ?? 0)) {
				throw new Error(
					`Refusing to raise the baseline: ${name} in ${file} (${count}). Fix the class.`
				);
			}
		}
	}
	const sorted = Object.fromEntries(
		Object.entries(current).map(([name, files]) => [
			name,
			Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)))
		])
	);
	writeFileSync(BASELINE_PATH, `${JSON.stringify(sorted, null, '\t')}\n`);
}

describe('class ratchet', () => {
	for (const name of Object.keys(PATTERNS) as PatternName[]) {
		describe(name, () => {
			const files = new Set([...Object.keys(baseline[name]), ...Object.keys(current[name])]);
			const allowed = updating ? current[name] : baseline[name];

			it('does not introduce new off-scale classes', () => {
				const increased = [...files]
					.filter((file) => (current[name][file] ?? 0) > (allowed[file] ?? 0))
					.map((file) => `${file}: ${allowed[file] ?? 0} -> ${current[name][file]}`);

				expect(
					increased,
					`New ${name} classes. Use the on-scale token (docs/ai-rules/design/foundation/visual-language.md).`
				).toEqual([]);
			});

			it('has a baseline that matches the code (lower it when you fix classes)', () => {
				const decreased = [...files]
					.filter((file) => (current[name][file] ?? 0) < (allowed[file] ?? 0))
					.map((file) => `${file}: ${allowed[file]} -> ${current[name][file] ?? 0}`);

				expect(
					decreased,
					`Nice, ${name} went down. Tighten the ratchet: UPDATE_BASELINE=1 bun run test:server`
				).toEqual([]);
			});
		});
	}
});
