/**
 * Quiet traffic-light score tones (red, amber, gold, green). Same ranges; stronger chroma.
 */

export interface ScoreColorClasses {
	stroke: string;
	bg: string;
	text: string;
	value: string;
}

export interface ScoreChipClasses {
	bg: string;
	text: string;
}

type ScoreBand = 'null' | 'low' | 'lowMedium' | 'medium' | 'high' | 'perfect';

const SCORE_CHIP: Record<Exclude<ScoreBand, 'null'>, ScoreChipClasses> = {
	perfect: {
		bg: 'bg-score-perfect-chip',
		text: 'text-on-score'
	},
	high: {
		bg: 'bg-score-high-chip',
		text: 'text-on-score'
	},
	medium: {
		bg: 'bg-score-medium-chip',
		text: 'text-on-score'
	},
	lowMedium: {
		bg: 'bg-score-low-medium-chip',
		text: 'text-on-score'
	},
	low: {
		bg: 'bg-score-low-chip',
		text: 'text-on-score'
	}
};

const SCORE_COLORS: Record<ScoreBand, ScoreColorClasses> = {
	null: {
		stroke: 'stroke-line',
		bg: 'stroke-line',
		text: 'text-ink-muted',
		value: 'text-ink-muted'
	},
	perfect: {
		stroke: 'stroke-score-perfect',
		bg: 'stroke-score-perfect-soft',
		text: 'text-ink-muted',
		value: 'text-score-perfect-text'
	},
	high: {
		stroke: 'stroke-score-high',
		bg: 'stroke-score-high-soft',
		text: 'text-ink-muted',
		value: 'text-score-high-text'
	},
	medium: {
		stroke: 'stroke-score-medium',
		bg: 'stroke-score-medium-soft',
		text: 'text-ink-muted',
		value: 'text-score-medium-text'
	},
	lowMedium: {
		stroke: 'stroke-score-low-medium',
		bg: 'stroke-score-low-medium-soft',
		text: 'text-ink-muted',
		value: 'text-score-low-medium-text'
	},
	low: {
		stroke: 'stroke-score-low',
		bg: 'stroke-score-low-soft',
		text: 'text-ink-muted',
		value: 'text-score-low-text'
	}
};

function getScoreBand(score: number | null): ScoreBand {
	if (score === null) {
		return 'null';
	}

	if (score === 10) {
		return 'perfect';
	}

	if (score >= 8) {
		return 'high';
	}

	if (score >= 6) {
		return 'medium';
	}

	if (score >= 4) {
		return 'lowMedium';
	}

	return 'low';
}

export function getScoreColorClasses(score: number | null): ScoreColorClasses {
	return SCORE_COLORS[getScoreBand(score)];
}

export function getScoreChipClasses(score: number): ScoreChipClasses {
	const band = getScoreBand(score);

	if (band === 'null') {
		return { bg: 'bg-accent-soft', text: 'text-ink-subtle' };
	}

	return SCORE_CHIP[band];
}
