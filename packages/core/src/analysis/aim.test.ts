import { describe, expect, it } from 'vitest';
import { AIM_FACTORS, AIM_PATH, AIM_ROUNDS, AIM_WARMUP, aimPixelsPerCount, aimVerdict, type AimFactor, type AimHit } from './aim';

/** Two rounds of hits whose time wobbles a little around `ms`. */
const round = (factor: AimFactor, ms: number, wobble = 40, misses = 0): AimHit[] =>
  Array.from({ length: 20 }, (_, i) => ({ factor, distance: 200, ms: ms + (i % 2 ? wobble : -wobble), misses }));

describe('aimVerdict', () => {
  it('waits until every sensitivity has enough hits', () => {
    expect(aimVerdict([])).toBeNull();
    expect(aimVerdict([...round(0.8, 700), ...round(1, 700)])).toBeNull();
  });

  it('suggests a change only when another sensitivity is clearly faster', () => {
    expect(aimVerdict([...round(0.8, 600), ...round(1, 750), ...round(1.25, 760)])).toMatchObject({ kind: 'change', best: 0.8 });
    expect(aimVerdict([...round(0.8, 735, 150), ...round(1, 750, 150), ...round(1.25, 760, 150)])).toMatchObject({ kind: 'unclear', best: 0.8 });
  });

  it('confirms the own sensitivity only when it beats both others', () => {
    expect(aimVerdict([...round(0.8, 800), ...round(1, 600), ...round(1.25, 790)])).toMatchObject({ kind: 'keep', best: 1 });
    expect(aimVerdict([...round(0.8, 605, 100), ...round(1, 600, 100), ...round(1.25, 790)])).toMatchObject({ kind: 'unclear', best: 1 });
  });

  it('handles identical times without dividing by zero', () => {
    const v = aimVerdict(AIM_FACTORS.flatMap((f) => round(f, 700, 0)))!;
    expect(v.kind).toBe('unclear');
    expect(v.rows.every((r) => Number.isFinite(r.score))).toBe(true);
  });

  it('reports time and hit share', () => {
    const rows = aimVerdict([...round(0.8, 600, 40, 1), ...round(1, 700), ...round(1.25, 700)])!.rows;
    expect(rows[0]).toMatchObject({ factor: 0.8, accuracy: 0.5 });
    expect(rows[0]!.ms).toBeCloseTo(600);
  });

  it('does not favour lucky noise when all three are the same', () => {
    // Same speed for all three; only a clear difference may lead to a suggestion.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    let wrong = 0;
    for (let i = 0; i < 400; i++) {
      const hits = AIM_FACTORS.flatMap((factor) =>
        Array.from({ length: 20 }, () => ({ factor, distance: 200, ms: 500 + 400 * ((rnd() + rnd() + rnd()) / 3), misses: 0 })),
      );
      if (aimVerdict(hits)!.kind === 'change') wrong++;
    }
    expect(wrong / 400).toBeLessThan(0.06);
  });
});

describe('aim rounds', () => {
  it('gives every sensitivity the same share of early and late rounds', () => {
    for (const f of AIM_FACTORS) {
      const at = AIM_ROUNDS.flatMap((x, i) => (x === f ? [i] : []));
      expect(at).toHaveLength(2);
      expect(at[0]! + at[1]!).toBe(AIM_ROUNDS.length - 1);
    }
    expect(AIM_PATH.length - AIM_WARMUP).toBeGreaterThanOrEqual(8);
  });

  it('turns the view like the game does', () => {
    // Valorant 0.4: 0.028° per count, so 103° (the whole pad) takes 3679 counts.
    expect(aimPixelsPerCount(0.07, 0.4, 1000) * (103 / 0.028)).toBeCloseTo(1000);
  });
});
