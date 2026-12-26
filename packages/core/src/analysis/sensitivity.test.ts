import { describe, expect, it } from 'vitest';
import { cmPer360, convertSens, GAMES, parsePositive } from './sensitivity';

describe('sensitivity converter', () => {
  it('matches the published Valorant to CS2 example', () => {
    expect(convertSens('valorant', 0.4, 'cs2')).toBeCloseTo(1.273, 3);
    expect(cmPer360('cs2', 1, 800)).toBeCloseTo(51.95, 2);
  });

  it('keeps cm/360 the same in every game and at another DPI', () => {
    const before = cmPer360('valorant', 0.35, 800);
    for (const g of GAMES) {
      expect(cmPer360(g.id, convertSens('valorant', 0.35, g.id), 800)).toBeCloseTo(before, 9);
      expect(cmPer360(g.id, convertSens('valorant', 0.35, g.id, 800, 1600), 1600)).toBeCloseTo(before, 9);
    }
  });

  it('comes back to the start when converted there and back', () => {
    expect(convertSens('overwatch', convertSens('cs2', 1.1, 'overwatch', 400, 1600), 'cs2', 1600, 400)).toBeCloseTo(1.1, 12);
  });

  it('reads both decimal signs and refuses the rest', () => {
    expect(['0.4', '0,4', ' 5 ', '.5', '1.'].map(parsePositive)).toEqual([0.4, 0.4, 5, 0.5, 1]);
    expect(['', '0', '-1', '1e3', 'abc', '1.2.3', '1,2,3'].map(parsePositive)).toEqual(Array(7).fill(null));
  });
});
