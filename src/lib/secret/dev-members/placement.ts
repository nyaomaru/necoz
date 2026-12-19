import { BEAN_CAT_BOUNDS } from '~/lib/secret/dev-members/bean-cat-wander';
import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/** Widest bean-cat sprite as a percent of the phone lounge scene. */
export const BEAN_CAT_PHONE_WIDTH = (285 / 4615) * 100;

/** Keep a little floor showing around each randomly spawned bean-cat. */
export const BEAN_CAT_PLACE_MARGIN = 1.5;

/**
 * Phone floor trapezoid, sampled from the mobile lounge art.
 * Desktop floor is wider, so these spans keep every viewport inside the room.
 */
export const BEAN_CAT_PHONE_FLOOR = [
  { bottom: 7, left: 5.5, right: 93.9 },
  { bottom: 8, left: 6.4, right: 93.0 },
  { bottom: 10, left: 8.0, right: 90.9 },
  { bottom: 12, left: 10.2, right: 89.2 },
  { bottom: 14, left: 12.5, right: 87.8 },
  { bottom: 16, left: 14.1, right: 86.0 },
  { bottom: 18, left: 15.6, right: 84.2 },
  { bottom: 20, left: 16.9, right: 82.7 },
  { bottom: 22, left: 18.5, right: 80.8 },
  { bottom: 24, left: 20.3, right: 79.1 },
] as const;

export const BEAN_CAT_PLACE_BOUNDS = {
  bottomMin: BEAN_CAT_PHONE_FLOOR[0].bottom,
  bottomMax: BEAN_CAT_PHONE_FLOOR[BEAN_CAT_PHONE_FLOOR.length - 1]!.bottom,
} as const;

/** Random lounge floor placement for a mode-2 bean-cat. */
export function placeLoungeMember(random: () => number = Math.random): LoungeMemberPlacement {
  const bottom = lerp(BEAN_CAT_PLACE_BOUNDS.bottomMin, BEAN_CAT_PLACE_BOUNDS.bottomMax, random());
  const span = beanCatSpawnSpan(bottom);
  const left = lerp(span.leftMin, span.leftMax, random());

  return {
    left: `${left.toFixed(2)}%`,
    bottom: Number(bottom.toFixed(2)),
    zIndex: loungeFloorZIndex(bottom),
  };
}

export function beanCatSpawnSpan(bottom: number): { leftMin: number; leftMax: number } {
  const floor = phoneFloorAt(bottom);
  const leftMin = Math.max(floor.left + BEAN_CAT_PLACE_MARGIN, BEAN_CAT_BOUNDS.leftMin);
  const leftMax = Math.min(
    floor.right - BEAN_CAT_PHONE_WIDTH - BEAN_CAT_PLACE_MARGIN,
    BEAN_CAT_BOUNDS.leftMax,
  );
  return {
    leftMin,
    leftMax: Math.max(leftMin, leftMax),
  };
}

export function phoneFloorAt(bottom: number): { left: number; right: number } {
  const first = BEAN_CAT_PHONE_FLOOR[0]!;
  const last = BEAN_CAT_PHONE_FLOOR[BEAN_CAT_PHONE_FLOOR.length - 1]!;
  if (bottom <= first.bottom) return { left: first.left, right: first.right };
  if (bottom >= last.bottom) return { left: last.left, right: last.right };

  for (let index = 1; index < BEAN_CAT_PHONE_FLOOR.length; index += 1) {
    const next = BEAN_CAT_PHONE_FLOOR[index]!;
    const prev = BEAN_CAT_PHONE_FLOOR[index - 1]!;
    if (bottom > next.bottom) continue;
    const t = (bottom - prev.bottom) / (next.bottom - prev.bottom);
    return {
      left: lerp(prev.left, next.left, t),
      right: lerp(prev.right, next.right, t),
    };
  }

  return { left: last.left, right: last.right };
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}
