import { BEAN_CAT_BOUNDS } from '~/lib/secret/dev-members/bean-cat-wander';
import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/**
 * Stationary John spawn area on the lounge floor.
 * Phone sprite is ~11% wide; the mobile floor narrows toward the back
 * (~13–87% at bottom 15) and the egg flock starts near left 66.
 * These bounds keep the full sprite on the floor with room from doors,
 * walls, and eggs.
 */
export const JOHN_PLACE_BOUNDS = {
  leftMin: 18,
  leftMax: 52,
  bottomMin: 8,
  bottomMax: 14,
} as const;

export function placeLoungeJohn(random: () => number = Math.random): LoungeMemberPlacement {
  const left = lerp(JOHN_PLACE_BOUNDS.leftMin, JOHN_PLACE_BOUNDS.leftMax, random());
  const bottom = lerp(JOHN_PLACE_BOUNDS.bottomMin, JOHN_PLACE_BOUNDS.bottomMax, random());

  return {
    left: `${left.toFixed(2)}%`,
    bottom: Number(bottom.toFixed(2)),
    scale: 1,
    // Stay clickable when wandering bean-cats overlap the welcome sprite.
    zIndex: Math.max(loungeFloorZIndex(bottom), loungeFloorZIndex(BEAN_CAT_BOUNDS.bottomMin) + 1),
  };
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}
