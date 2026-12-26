/** Signs of a worn mouse, read from plain browser events. Times are in milliseconds. */

/** A wrong-way wheel step only counts when the wheel is back on course this soon after it was. */
export const SCROLL_JUMP_MS = 200;
/** A release followed by a press this soon was the switch, not the finger. */
export const DROP_MS = 120;

export type ScrollDir = 'up' | 'down';

/**
 * Finds wheel steps that go the wrong way: up, up, DOWN, up in one quick turn. A worn encoder does this;
 * turning the wheel back on purpose does not, because the direction then stays changed.
 */
export class ScrollJumpDetector {
  private dir: ScrollDir | null = null;
  private last = 0;
  private wrong = 0;

  /** Feeds one step. Returns how many of the steps before it turn out to be jumps (0 most of the time). */
  push(time: number, dir: ScrollDir): number {
    const quick = time - this.last < SCROLL_JUMP_MS;
    if (this.dir && dir !== this.dir && quick && this.wrong < 2) {
      this.wrong++; // may be a jump, or the first steps of a real turn back
      return 0;
    }
    const jumps = this.dir === dir && quick ? this.wrong : 0;
    this.dir = dir;
    this.last = time;
    this.wrong = 0;
    return jumps;
  }
}

/** Follows one long press and counts how often the button let go by itself. */
export class HoldDetector {
  drops = 0;
  private start: number | null = null;
  private released: number | null = null;

  get holding() {
    return this.start !== null && this.released === null;
  }

  /** Returns true when this press shows that the last release was a drop. */
  down(time: number): boolean {
    const drop = this.released !== null && time - this.released < DROP_MS;
    if (drop) this.drops++;
    else {
      this.drops = 0;
      this.start = time;
    }
    this.released = null;
    return drop;
  }

  up(time: number) {
    if (this.start !== null) this.released = time;
  }

  /** How long the press has lasted, drops included. */
  length(time: number): number {
    return this.start === null ? 0 : (this.released ?? time) - this.start;
  }
}
