import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/**
 * Bottom-right egg flock on the lounge floor.
 * Fill order: front row right→left, then the next row back, and so on.
 * Back rows sit higher (more bottom%) and taper leftward for perspective.
 */
export const EGG_FLOOR = {
  /** Rightmost egg's left% (front row). */
  originLeft: 88,
  /** Front row bottom%. */
  frontBottom: 3.2,
  /** How many eggs per front-ish row. */
  eggsPerRow: 5,
  /** Step left for each next egg in a row (~0.5rem+ gap at scene size). */
  colStep: 4.1,
  /** Step back (up the floor) for each next row. */
  rowStep: 2.1,
  /** Each back row starts this much further left (perspective taper from the right). */
  rowInset: 1.15,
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

  // Tiny stable jitter so the flock isn't a perfect lattice, without breaking order.
  const jitterX = ((hashByte(id, 0) % 9) - 4) / 20;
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

/** @deprecated Prefer placeLoungeEggs; kept for tests that inspect row shape. */
export function buildPerspectiveSlots(count: number): Array<{
  depth: number;
  slot: number;
  slotsInRow: number;
}> {
  const cols = EGG_FLOOR.eggsPerRow;
  const rowCount = Math.max(1, Math.ceil(count / cols));
  const slots = [];

  for (let index = 0; index < count; index += 1) {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const slotsInRow = Math.min(cols, count - row * cols);
    slots.push({
      depth: rowCount <= 1 ? 0 : row / (rowCount - 1),
      slot: col,
      slotsInRow,
    });
  }

  return slots;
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
