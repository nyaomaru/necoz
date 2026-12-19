/** Shared lounge floor depth range for z-sorting eggs and bean-cats. */
export const LOUNGE_FLOOR_DEPTH = {
  front: 0,
  back: 45,
} as const;

/**
 * Depth sort on the lounge floor: lower bottom% (closer to camera) → higher z-index.
 */
export function loungeFloorZIndex(bottom: number): number {
  const clamped = Math.min(LOUNGE_FLOOR_DEPTH.back, Math.max(LOUNGE_FLOOR_DEPTH.front, bottom));
  return Math.round((LOUNGE_FLOOR_DEPTH.back - clamped) * 100) + 1;
}
