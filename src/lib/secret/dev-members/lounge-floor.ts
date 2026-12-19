/** Shared lounge floor depth range for z-sorting eggs and bean-cats. */
export const LOUNGE_FLOOR_DEPTH = {
  front: 0,
  back: 45,
} as const;

/** Painted back-floor line. The lounge portrait stays on this line. */
export const LOUNGE_BACK_FLOOR_BOTTOM = 27.2;

/**
 * Mode 5 and mode 6 stand one egg-row step in front of the back floor line.
 * Egg rows step back by 2.3, so 27.2 moves forward to 24.9.
 */
export const LOUNGE_NAMED_FLOOR_BOTTOM = 24.9;

/**
 * Depth sort on the lounge floor: lower bottom% (closer to camera) → higher z-index.
 */
export function loungeFloorZIndex(bottom: number): number {
  const clamped = Math.min(LOUNGE_FLOOR_DEPTH.back, Math.max(LOUNGE_FLOOR_DEPTH.front, bottom));
  return Math.round((LOUNGE_FLOOR_DEPTH.back - clamped) * 100) + 1;
}
