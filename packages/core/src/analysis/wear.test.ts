import { describe, expect, it } from 'vitest';
import { DROP_MS, HoldDetector, SCROLL_JUMP_MS, ScrollJumpDetector, type ScrollDir } from './wear';

/** "uudu" with one step every `gap` ms → number of jumps found. */
function jumps(steps: string, gap = 40) {
  const d = new ScrollJumpDetector();
  return [...steps].reduce((n, s, i) => n + d.push(1000 + i * gap, (s === 'u' ? 'up' : 'down') as ScrollDir), 0);
}

describe('scroll jumps', () => {
  it('finds steps that go the wrong way in one turn', () => {
    expect(jumps('uuduu')).toBe(1);
    expect(jumps('ddudduddd')).toBe(2);
    expect(jumps('uudduu', 30)).toBe(2);
  });

  it('leaves normal scrolling alone', () => {
    expect(jumps('uuuuuuuu')).toBe(0);
    expect(jumps('uuuudddd')).toBe(0);
    expect(jumps('uuuuddddduuuu')).toBe(0);
    expect(jumps('d')).toBe(0);
  });

  it('does not count slow changes of direction', () => {
    expect(jumps('uuduu', SCROLL_JUMP_MS)).toBe(0);
    expect(jumps('ududud', SCROLL_JUMP_MS / 2)).toBe(0);
  });
});

describe('holding a button', () => {
  it('counts releases that come back at once', () => {
    const h = new HoldDetector();
    expect(h.down(0)).toBe(false);
    h.up(900);
    expect(h.down(915)).toBe(true);
    h.up(2000);
    expect(h.down(2000 + DROP_MS - 1)).toBe(true);
    expect(h.drops).toBe(2);
    expect(h.holding).toBe(true);
    expect(h.length(5000)).toBe(5000);
  });

  it('a new press after a real release starts over', () => {
    const h = new HoldDetector();
    h.down(0);
    h.up(50);
    h.down(60);
    h.up(3000);
    expect(h.length(9000)).toBe(3000);
    expect(h.holding).toBe(false);
    expect(h.down(3000 + DROP_MS)).toBe(false);
    expect(h.drops).toBe(0);
    expect(h.length(3300)).toBe(180);
  });

  it('a release without a press is ignored', () => {
    const h = new HoldDetector();
    h.up(10);
    expect(h.down(20)).toBe(false);
  });
});
