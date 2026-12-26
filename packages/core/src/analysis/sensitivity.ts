/** Degrees the view turns for one mouse count at in-game sensitivity 1. Only games whose value is well documented. */
export const GAMES = [
  { id: 'cs2', name: 'CS2', yaw: 0.022 },
  { id: 'valorant', name: 'Valorant', yaw: 0.07 },
  { id: 'apex', name: 'Apex Legends', yaw: 0.022 },
  { id: 'overwatch', name: 'Overwatch 2', yaw: 0.0066 },
] as const;

export type GameId = (typeof GAMES)[number]['id'];

const yawOf = (id: GameId) => GAMES.find((g) => g.id === id)!.yaw;

/** Reads "0.4" and "0,4"; anything that is not a positive number is null. */
export function parsePositive(text: string): number | null {
  const clean = text.trim().replace(',', '.');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(clean)) return null;
  const value = Number(clean);
  return value > 0 && Number.isFinite(value) ? value : null;
}

/** Distance in cm the mouse travels for one full turn. */
export function cmPer360(game: GameId, sens: number, dpi: number): number {
  return (360 / (yawOf(game) * sens) / dpi) * 2.54;
}

/** The sensitivity that keeps the same cm/360 in another game and, if wanted, at another DPI. */
export function convertSens(from: GameId, sens: number, to: GameId, dpi = 1, newDpi = dpi): number {
  return (sens * yawOf(from) * dpi) / (yawOf(to) * newDpi);
}
