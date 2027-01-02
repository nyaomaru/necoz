import { LOUNGE_BACK_PHONE_WIDTH } from '~/lib/secret/dev-members/bee-placement';
import {
  LOUNGE_NAMED_FLOOR_BOTTOM,
  loungeFloorZIndex,
} from '~/lib/secret/dev-members/lounge-floor';
import { JOHN_MEMBER_SCALE } from '~/lib/secret/dev-members/member-scale';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/**
 * Floor span that can hold John, Star, Bee Ladybug, and ReptClip side by side.
 * The row sits one egg-row step in front of the back floor line.
 * The right edge stays left of the phone egg flock, which starts near left 65.4.
 */
export const LOUNGE_BACK_ROW = {
  leftMin: 24.2,
  rightMax: 64.2,
  bottom: LOUNGE_NAMED_FLOOR_BOTTOM,
  gap: 1.2,
} as const;

export const LOUNGE_BACK_ROW_KEYS = ['john', 'star', 'bee', 'rept'] as const;
export type LoungeBackRowKey = (typeof LOUNGE_BACK_ROW_KEYS)[number];
export type LoungeBackRowWidths = Record<LoungeBackRowKey, number>;

/** Desktop scene widths. Phone sprites are wider relative to the scene, so SSR uses the phone set. */
export const LOUNGE_BACK_DESKTOP_WIDTH = {
  john: (505 / 8960) * 100 * JOHN_MEMBER_SCALE,
  star: (568 / 8960) * 100,
  bee: (475 / 8960) * 100,
  rept: (520 / 8960) * 100,
} as const;

/** Uniform scale that keeps the four sprites inside the back-floor span. */
export function loungeBackRowScale(widths: LoungeBackRowWidths = LOUNGE_BACK_PHONE_WIDTH): number {
  return Math.min(
    1,
    (LOUNGE_BACK_ROW.rightMax - LOUNGE_BACK_ROW.leftMin) / nativePackedWidth(widths),
  );
}

/** Phone scale used by the static lounge HTML. */
export const LOUNGE_BACK_ROW_SCALE = loungeBackRowScale();

/** Keep Star's offset and floor depth consistent in server and browser placement. */
export function placeLoungeBackRowStar(placement: LoungeMemberPlacement): LoungeMemberPlacement {
  const bottom = placement.bottom - 1;
  return { ...placement, left: '32%', bottom, zIndex: loungeFloorZIndex(bottom) };
}

/** Pack the four back-row members so their sprites stay beside each other. */
export function placeLoungeBackRow(
  random: () => number = Math.random,
  widths: LoungeBackRowWidths = LOUNGE_BACK_PHONE_WIDTH,
): Record<LoungeBackRowKey, LoungeMemberPlacement> {
  const order = shuffle([...LOUNGE_BACK_ROW_KEYS], random);
  const scale = loungeBackRowScale(widths);
  const packedWidth = nativePackedWidth(widths) * scale;
  const slack = Math.max(0, LOUNGE_BACK_ROW.rightMax - LOUNGE_BACK_ROW.leftMin - packedWidth);
  let left = LOUNGE_BACK_ROW.leftMin + slack * random();
  const placements = {} as Record<LoungeBackRowKey, LoungeMemberPlacement>;

  for (const key of order) {
    placements[key] = {
      left: `${left.toFixed(2)}%`,
      bottom: LOUNGE_BACK_ROW.bottom,
      scale,
      zIndex: loungeFloorZIndex(LOUNGE_BACK_ROW.bottom),
    };
    left += (widths[key] + LOUNGE_BACK_ROW.gap) * scale;
  }

  return placements;
}

function nativePackedWidth(widths: LoungeBackRowWidths): number {
  return (
    LOUNGE_BACK_ROW_KEYS.reduce((sum, key) => sum + widths[key], 0) +
    LOUNGE_BACK_ROW.gap * (LOUNGE_BACK_ROW_KEYS.length - 1)
  );
}

function shuffle<T>(items: T[], random: () => number): T[] {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = items[index]!;
    items[index] = items[swapIndex]!;
    items[swapIndex] = current;
  }
  return items;
}
