import {
  LOUNGE_NAMED_FLOOR_BOTTOM,
  loungeFloorZIndex,
} from '~/lib/secret/dev-members/lounge-floor';
import { JOHN_MEMBER_SCALE } from '~/lib/secret/dev-members/member-scale';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/**
 * Stationary Bee Ladybug spawn one step in front of the back lounge floor.
 * Displayed phone width is ~10.3% at native size; the mobile floor at bottom 27.2
 * is about 23.6–76.2%, and the egg flock starts near left 65.4.
 * Depth stays one step in front of the back edge so only the horizontal position is random.
 */
export const BEE_PLACE_BOUNDS = {
  leftMin: 28,
  leftMax: 50,
  bottom: LOUNGE_NAMED_FLOOR_BOTTOM,
} as const;

/** Phone scene widths used to keep the back-row sprites from covering each other. */
export const LOUNGE_BACK_PHONE_WIDTH = {
  john: (505 / 4615) * 100 * JOHN_MEMBER_SCALE,
  star: (568 / 4615) * 100,
  bee: (475 / 4615) * 100,
  rept: (520 / 4615) * 100,
} as const;

const BACK_CLEAR_GAP = 0.8;
const BEE_EGG_LEFT_MAX = 63.4 - LOUNGE_BACK_PHONE_WIDTH.bee;
const BEE_FLOOR_LEFT_MAX = 72.2 - LOUNGE_BACK_PHONE_WIDTH.bee;

export type LoungeBackOccupant = {
  left: number;
  width: number;
};

export function placeLoungeBee(random: () => number = Math.random): LoungeMemberPlacement {
  const left = lerp(BEE_PLACE_BOUNDS.leftMin, BEE_PLACE_BOUNDS.leftMax, random());
  return beePlacement(left);
}

/** Keep Bee on the back floor, and shift sideways when John or Star already occupy that spot. */
export function placeLoungeBeeClearOf(
  occupied: readonly LoungeBackOccupant[],
  random: () => number = Math.random,
): LoungeMemberPlacement {
  const preferred = placeLoungeBee(random);
  if (isClear(preferred, occupied)) return preferred;

  return (
    findClearBeePlacement(BEE_EGG_LEFT_MAX, occupied, random) ??
    findClearBeePlacement(BEE_FLOOR_LEFT_MAX, occupied, random) ??
    preferred
  );
}

export function loungeBackSpritesOverlap(
  left: number,
  width: number,
  occupied: readonly LoungeBackOccupant[],
): boolean {
  return overlapsAny(left, width, occupied);
}

function findClearBeePlacement(
  leftMax: number,
  occupied: readonly LoungeBackOccupant[],
  random: () => number,
): LoungeMemberPlacement | null {
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const placement = beePlacement(lerp(BEE_PLACE_BOUNDS.leftMin, leftMax, random()));
    if (isClear(placement, occupied)) return placement;
  }

  for (let left = BEE_PLACE_BOUNDS.leftMin; left <= leftMax; left += 0.5) {
    const placement = beePlacement(left);
    if (isClear(placement, occupied)) return placement;
  }

  return null;
}

function isClear(
  placement: LoungeMemberPlacement,
  occupied: readonly LoungeBackOccupant[],
): boolean {
  return !overlapsAny(Number.parseFloat(placement.left), LOUNGE_BACK_PHONE_WIDTH.bee, occupied);
}

function beePlacement(left: number): LoungeMemberPlacement {
  const bottom = BEE_PLACE_BOUNDS.bottom;
  return {
    left: `${left.toFixed(2)}%`,
    bottom,
    scale: 1,
    zIndex: loungeFloorZIndex(bottom),
  };
}

function overlapsAny(
  left: number,
  width: number,
  occupied: readonly LoungeBackOccupant[],
): boolean {
  return occupied.some(
    (other) =>
      left < other.left + other.width + BACK_CLEAR_GAP &&
      other.left < left + width + BACK_CLEAR_GAP,
  );
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}
