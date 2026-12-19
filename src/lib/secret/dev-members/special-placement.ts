import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import { phoneFloorAt } from '~/lib/secret/dev-members/placement';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

const PHONE_SCENE_WIDTH = 4615;

/** Keep a little floor showing around each randomly spawned special cat. */
export const SPECIAL_PLACE_MARGIN = 1.5;

/** Left edge of the ordered egg flock on the phone lounge floor. */
export const SPECIAL_EGG_FLOCK_LEFT = 65.5;

export const SPECIAL_PLACE_BOUNDS = {
  leftMin: 16,
  bottomMin: 7,
  bottomMax: 16,
} as const;

/**
 * Stationary lounge spawn for mini cats and special cats.
 * `spriteWidthPx` is the displayed width after any mini scale.
 */
export function placeLoungeSpecial(
  spriteWidthPx: number,
  random: () => number = Math.random,
): LoungeMemberPlacement {
  const widthPct = (spriteWidthPx / PHONE_SCENE_WIDTH) * 100;
  const bottom = lerp(SPECIAL_PLACE_BOUNDS.bottomMin, SPECIAL_PLACE_BOUNDS.bottomMax, random());
  const span = specialSpawnSpan(bottom, widthPct);
  const left = lerp(span.leftMin, span.leftMax, random());

  return {
    left: `${left.toFixed(2)}%`,
    bottom: Number(bottom.toFixed(2)),
    scale: 1,
    zIndex: loungeFloorZIndex(bottom),
  };
}

export function specialSpawnSpan(
  bottom: number,
  widthPct: number,
): { leftMin: number; leftMax: number } {
  const floor = phoneFloorAt(bottom);
  const leftMin = Math.max(floor.left + SPECIAL_PLACE_MARGIN, SPECIAL_PLACE_BOUNDS.leftMin);
  const floorLeftMax = floor.right - widthPct - SPECIAL_PLACE_MARGIN;
  const eggLeftMax = SPECIAL_EGG_FLOCK_LEFT - widthPct - 2;
  const leftMax = Math.min(floorLeftMax, eggLeftMax);

  return {
    leftMin,
    leftMax: Math.max(leftMin, leftMax),
  };
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}
