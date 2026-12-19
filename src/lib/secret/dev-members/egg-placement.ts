import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/**
 * Bottom-right egg flock on the lounge floor.
 * Fill order: front row right→left, then the next row back, and so on.
 * Back rows sit higher (more bottom%) and taper leftward for perspective.
 */
export const EGG_FLOOR = {
  /** Rightmost egg's left% (front row) — right-side flock, inset from the junk door. */
  originLeft: 88,
  /** Front row bottom% — sit further onto the floor (奥). */
  frontBottom: 13,
  /** How many eggs per front-ish row. */
  eggsPerRow: 5,
  /** Step left for each next egg in a row. */
  colStep: 4.4,
  /** Step back (up the floor) for each next row. */
  rowStep: 2.3,
  /** Each back row starts this much further left (perspective taper from the right). */
  rowInset: 1.1,
  frontScale: 1,
  backScale: 0.74,
} as const;

/** Deterministic bottom-right placements for mode-1 eggs, in member order. */
export function placeLoungeEggs(ids: readonly string[]): LoungeMemberPlacement[] {
  return ids.map((id, index) => placeLoungeEgg(id, index, ids.length));
}

export function placeLoungeEgg(id: string, index: number, total: number): LoungeMemberPlacement {
  const cols = EGG_FLOOR.eggsPerRow;
  const rowCount = Math.max(1, Math.ceil(total / cols));
  const row = Math.floor(index / cols); // 0 = front
  const col = index % cols; // 0 = rightmost
  const depth = rowCount <= 1 ? 0 : row / (rowCount - 1);

  const left = EGG_FLOOR.originLeft - col * EGG_FLOOR.colStep - row * EGG_FLOOR.rowInset;
  const bottom = EGG_FLOOR.frontBottom + row * EGG_FLOOR.rowStep;
  const scale = lerp(EGG_FLOOR.frontScale, EGG_FLOOR.backScale, depth);

  // Slight stable left/right nudge so columns aren't ruler-straight.
  const jitterX = ((hashByte(id, 0) % 15) - 7) / 9; // about ±0.8%
  const jitterY = ((hashByte(id, 1) % 7) - 3) / 25;

  const placedLeft = left + jitterX;
  const placedBottom = bottom + jitterY;

  return {
    left: `${placedLeft.toFixed(2)}%`,
    bottom: Number(placedBottom.toFixed(2)),
    scale: Number(scale.toFixed(3)),
    zIndex: loungeFloorZIndex(placedBottom),
  };
}

function hashByte(id: string, salt: number): number {
  let hash = 2166136261 ^ salt;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}
