import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/**
 * Stationary Star spawn on the back of the lounge floor.
 * Displayed phone width is ~12.3% at native size; the mobile floor at bottom 27.2
 * is about 23.6–76.2%, and the egg flock starts near left 65.4.
 * Depth stays at the back edge so only the horizontal position is random.
 */
export const STAR_PLACE_BOUNDS = {
  leftMin: 28,
  leftMax: 50,
  bottom: 27.2,
} as const;

export function placeLoungeStar(random: () => number = Math.random): LoungeMemberPlacement {
  const left = lerp(STAR_PLACE_BOUNDS.leftMin, STAR_PLACE_BOUNDS.leftMax, random());
  const bottom = STAR_PLACE_BOUNDS.bottom;

  return {
    left: `${left.toFixed(2)}%`,
    bottom,
    scale: 1,
    zIndex: loungeFloorZIndex(bottom),
  };
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}
