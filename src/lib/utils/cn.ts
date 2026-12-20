import { extendTailwindMerge } from 'tailwind-merge';

/**
 * Tailwind-merge aware of the custom theme scales declared in `app.css` (`--radius-*`, `--shadow-*`),
 * so e.g. `rounded-chip` + `rounded-control` collapse like the built-in `rounded-md` + `rounded-lg`.
 * Keep in sync with the `@theme` blocks in `src/app.css`.
 */
const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			radius: ['chip', 'control', 'card'],
			shadow: ['soft', 'raised', 'overlay']
		}
	}
});

/** Merge Tailwind classes. Falsy values are skipped; later utilities win. */
export function cn(...inputs: unknown[]): string {
	return twMerge(inputs as never);
}
