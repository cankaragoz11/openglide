/**
 * Compares a player's own sensitivity with a slower and a faster one on the same targets.
 * Speed and size go into one number (Fitts throughput, bits per second), so a near and a far target can be averaged.
 */

export const AIM_FACTORS = [0.8, 1, 1.25] as const;
export type AimFactor = (typeof AIM_FACTORS)[number];

/** Every sensitivity is played once early and once late, so getting warmed up helps all three alike. */
export const AIM_ROUNDS: readonly AimFactor[] = [1, 0.8, 1.25, 1.25, 0.8, 1];
/** The first targets of a round only get the hand used to the new speed. */
export const AIM_WARMUP = 2;
export const AIM_RADIUS = 14;

/** Horizontal field of view the pad stands for: 103°, as in Valorant and Overwatch 2, close to the usual 16:9 view elsewhere. */
const VIEW_DEG = 103;
/** Below this difference (in standard errors) the result is luck, not the sensitivity. */
const CLEAR = 2.2;

/** Steps to the next target in pixels: the same for every round, so no sensitivity gets the easy ones. */
export const AIM_PATH: readonly (readonly [number, number])[] = [
  [160, 20], [-220, -30], [90, 50], [260, -60], [-130, 40], [-280, 20], [200, -70], [110, 30], [-190, 60], [-100, -50], [240, 40], [-150, -30],
];

/** Pixels the view moves for one mouse count. `yaw` is the game's degrees per count at sensitivity 1. */
export const aimPixelsPerCount = (yaw: number, sens: number, padWidth: number) => (yaw * sens * padWidth) / VIEW_DEG;

export interface AimHit {
  factor: AimFactor;
  /** Pixels from the last target to this one. */
  distance: number;
  /** From the last hit to this hit, missed clicks included. */
  ms: number;
  misses: number;
}

const throughput = (h: AimHit) => Math.log2(h.distance / (AIM_RADIUS * 2) + 1) / (h.ms / 1000);

export interface AimSummary {
  factor: AimFactor;
  /** Bits per second, higher is better. */
  score: number;
  ms: number;
  /** Share of clicks that hit. */
  accuracy: number;
}

export type AimVerdict = { kind: 'keep' | 'unclear' | 'change'; best: AimFactor; rows: AimSummary[] };

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

function spread(v: number[]) {
  const m = mean(v);
  return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) / v.length;
}

/** Null until every sensitivity has enough hits to say something. */
export function aimVerdict(hits: readonly AimHit[]): AimVerdict | null {
  const groups = AIM_FACTORS.map((factor) => ({ factor, hits: hits.filter((h) => h.factor === factor && h.ms > 0) }));
  if (groups.some((g) => g.hits.length < 8)) return null;
  const scored = groups.map((g) => ({ ...g, scores: g.hits.map(throughput) }));
  const rows = scored.map(({ factor, hits: h, scores }) => ({
    factor,
    score: mean(scores),
    ms: mean(h.map((x) => x.ms)),
    accuracy: h.length / (h.length + h.reduce((a, x) => a + x.misses, 0)),
  }));
  const top = scored.reduce((a, b) => (mean(b.scores) > mean(a.scores) ? b : a));
  const beats = (other: (typeof scored)[number]) =>
    (mean(top.scores) - mean(other.scores)) / Math.sqrt(spread(top.scores) + spread(other.scores) || 1e-9) >= CLEAR;
  const own = scored.find((s) => s.factor === 1)!;
  const kind = top === own ? (scored.every((s) => s === top || beats(s)) ? 'keep' : 'unclear') : beats(own) ? 'change' : 'unclear';
  return { kind, best: top.factor, rows };
}
