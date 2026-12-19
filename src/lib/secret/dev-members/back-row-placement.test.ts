import { describe, expect, it } from 'vitest';

import {
  LOUNGE_BACK_DESKTOP_WIDTH,
  LOUNGE_BACK_ROW,
  LOUNGE_BACK_ROW_KEYS,
  LOUNGE_BACK_ROW_SCALE,
  placeLoungeBackRow,
} from '~/lib/secret/dev-members/back-row-placement';
import {
  LOUNGE_BACK_PHONE_WIDTH,
  loungeBackSpritesOverlap,
} from '~/lib/secret/dev-members/bee-placement';
import {
  LOUNGE_BACK_FLOOR_BOTTOM,
  LOUNGE_NAMED_FLOOR_BOTTOM,
  loungeFloorZIndex,
} from '~/lib/secret/dev-members/lounge-floor';
import { EGG_FLOOR } from '~/lib/secret/dev-members/egg-placement';

describe('lounge back-row placement', () => {
  it('keeps John, Star, Bee Ladybug, and ReptClip on the back floor without covering each other', () => {
    for (let index = 0; index < 24; index += 1) {
      const placements = placeLoungeBackRow();
      const occupied = LOUNGE_BACK_ROW_KEYS.map((key) => ({
        key,
        left: Number.parseFloat(placements[key].left),
        width: LOUNGE_BACK_PHONE_WIDTH[key] * LOUNGE_BACK_ROW_SCALE,
      }));

      for (const member of occupied) {
        expect(placements[member.key].bottom).toBe(LOUNGE_BACK_ROW.bottom);
        expect(placements[member.key].bottom).toBe(LOUNGE_NAMED_FLOOR_BOTTOM);
        expect(placements[member.key].bottom).toBe(LOUNGE_BACK_FLOOR_BOTTOM - EGG_FLOOR.rowStep);
        expect(placements[member.key].scale).toBe(LOUNGE_BACK_ROW_SCALE);
        expect(placements[member.key].zIndex).toBe(loungeFloorZIndex(LOUNGE_BACK_ROW.bottom));
        expect(placements[member.key].zIndex).toBeGreaterThan(
          loungeFloorZIndex(LOUNGE_BACK_FLOOR_BOTTOM),
        );
        expect(member.left).toBeGreaterThanOrEqual(LOUNGE_BACK_ROW.leftMin);
        expect(member.left + member.width).toBeLessThanOrEqual(LOUNGE_BACK_ROW.rightMax + 0.01);
      }

      expect(LOUNGE_BACK_ROW.rightMax).toBeLessThan(65.4);

      for (const member of occupied) {
        const others = occupied
          .filter((other) => other.key !== member.key)
          .map(({ left, width }) => ({ left, width }));
        expect(loungeBackSpritesOverlap(member.left, member.width, others)).toBe(false);
      }
    }
  });

  it('keeps the desktop back row at native size', () => {
    const placements = placeLoungeBackRow(() => 0.5, LOUNGE_BACK_DESKTOP_WIDTH);
    expect(placements.john.scale).toBe(1);
    expect(placements.rept.scale).toBe(1);

    const occupied = LOUNGE_BACK_ROW_KEYS.map((key) => ({
      key,
      left: Number.parseFloat(placements[key].left),
      width: LOUNGE_BACK_DESKTOP_WIDTH[key],
    }));
    for (const member of occupied) {
      expect(member.left).toBeGreaterThanOrEqual(LOUNGE_BACK_ROW.leftMin);
      expect(member.left + member.width).toBeLessThanOrEqual(LOUNGE_BACK_ROW.rightMax + 0.01);
      const others = occupied
        .filter((other) => other.key !== member.key)
        .map(({ left, width }) => ({ left, width }));
      expect(loungeBackSpritesOverlap(member.left, member.width, others)).toBe(false);
    }
  });
});
