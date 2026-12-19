import {
  LOUNGE_NAMED_FLOOR_BOTTOM,
  loungeFloorZIndex,
} from '~/lib/secret/dev-members/lounge-floor';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/**
 * Stationary John spawn one step in front of the back lounge floor.
 * Displayed phone width is ~12.0% at 1.1×; the mobile floor at bottom 27.2
 * is about 23.6–76.2%, and the egg flock starts near left 65.4.
 * Depth stays one step in front of the back edge so only the horizontal position is random.
 */
export const JOHN_PLACE_BOUNDS = {
  leftMin: 28,
  leftMax: 50,
  bottom: LOUNGE_NAMED_FLOOR_BOTTOM,
} as const;

export function placeLoungeJohn(random: () => number = Math.random): LoungeMemberPlacement {
  const left = lerp(JOHN_PLACE_BOUNDS.leftMin, JOHN_PLACE_BOUNDS.leftMax, random());
  const bottom = JOHN_PLACE_BOUNDS.bottom;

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
