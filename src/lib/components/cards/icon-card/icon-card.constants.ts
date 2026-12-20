import type { IconCardVariant } from './icon-card.types';

type VariantStyles = {
	bg: string;
	border: string;
	text: string;
	valueText: string;
	/** Tint of the small leading icon: neutral unless the variant carries meaning. */
	icon: string;
};

type IconCardStyles = Record<IconCardVariant, VariantStyles>;

const ACTIVE_BASE = {
	bg: 'bg-surface',
	border: 'border-ink',
	text: 'text-ink-muted',
	valueText: 'text-ink'
} as const;

export const VARIANT_STYLES: IconCardStyles = {
	inactive: {
		bg: 'bg-surface',
		border: 'border-line',
		text: 'text-ink-muted',
		valueText: 'text-ink-muted',
		icon: 'text-ink-subtle'
	},
	neutral: { ...ACTIVE_BASE, icon: 'text-ink-muted' },
	primary: { ...ACTIVE_BASE, icon: 'text-ink-muted' },
	blue: { ...ACTIVE_BASE, icon: 'text-info' },
	green: { ...ACTIVE_BASE, icon: 'text-score-perfect' },
	red: { ...ACTIVE_BASE, icon: 'text-danger' },
	purple: { ...ACTIVE_BASE, icon: 'text-ink-muted' }
} as const;

export function getVariantColors(variant: IconCardVariant, isActive: boolean): VariantStyles {
	return isActive ? VARIANT_STYLES[variant] : VARIANT_STYLES.inactive;
}
