import { describe, expect, it } from 'vitest';

import {
  BEE_PLACE_BOUNDS,
  LOUNGE_BACK_PHONE_WIDTH,
  loungeBackSpritesOverlap,
  placeLoungeBee,
  placeLoungeBeeClearOf,
} from '~/lib/secret/dev-members/bee-placement';
import { LOUNGE_BACK_FLOOR_BOTTOM, loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';

describe('Bee Ladybug lounge placement', () => {
  it('keeps Bee Ladybug one step in front of the back floor and only randomizes the horizontal position', () => {
    const left = placeLoungeBee(() => 0);
    const right = placeLoungeBee(() => 1);

    expect(left.left).toBe(`${BEE_PLACE_BOUNDS.leftMin.toFixed(2)}%`);
    expect(right.left).toBe(`${BEE_PLACE_BOUNDS.leftMax.toFixed(2)}%`);
    expect(left.bottom).toBe(BEE_PLACE_BOUNDS.bottom);
    expect(right.bottom).toBe(BEE_PLACE_BOUNDS.bottom);
  });

  it('keeps random spawns one step in front of the back floor and sorts Bee Ladybug by that depth', () => {
    for (let index = 0; index < 24; index += 1) {
      const placement = placeLoungeBee();
      const left = Number.parseFloat(placement.left);

      expect(left).toBeGreaterThanOrEqual(BEE_PLACE_BOUNDS.leftMin);
      expect(left).toBeLessThanOrEqual(BEE_PLACE_BOUNDS.leftMax);
      expect(placement.bottom).toBe(BEE_PLACE_BOUNDS.bottom);
      expect(placement.scale).toBe(1);
      expect(placement.zIndex).toBe(loungeFloorZIndex(placement.bottom));
    }
  });

  it('stands one step in front of the back floor and lets a closer cat paint in front', () => {
    const bee = placeLoungeBee(() => 0.5);
    const closerBottom = bee.bottom - 1;

    expect(bee.bottom).toBeLessThan(LOUNGE_BACK_FLOOR_BOTTOM);
    expect(bee.zIndex).toBeGreaterThan(loungeFloorZIndex(LOUNGE_BACK_FLOOR_BOTTOM));
    expect(loungeFloorZIndex(closerBottom)).toBeGreaterThan(bee.zIndex ?? 0);
  });

  it('leaves margin so the phone sprite stays inside the room and off the eggs', () => {
    const phoneWidthPct = (475 / 4615) * 100;
    const spriteHeightPct = (565 / 3025) * 100;
    const phoneBackFloorLeft = 23.6;
    const phoneBackFloorRight = 76.2;
    const eggFlockLeft = 65.4;

    expect(BEE_PLACE_BOUNDS.leftMin).toBeGreaterThanOrEqual(phoneBackFloorLeft + 4);
    expect(BEE_PLACE_BOUNDS.leftMax + phoneWidthPct).toBeLessThanOrEqual(phoneBackFloorRight - 4);
    expect(BEE_PLACE_BOUNDS.leftMax + phoneWidthPct).toBeLessThanOrEqual(eggFlockLeft - 2);
    expect(BEE_PLACE_BOUNDS.bottom).toBeLessThan(LOUNGE_BACK_FLOOR_BOTTOM);
    expect(BEE_PLACE_BOUNDS.bottom).toBeGreaterThan(24);
    expect(BEE_PLACE_BOUNDS.bottom + spriteHeightPct).toBeLessThanOrEqual(55);
  });

  it('shifts Bee sideways when the back-floor spawn would cover John or Star', () => {
    const occupied = [
      { left: 36, width: LOUNGE_BACK_PHONE_WIDTH.john },
      { left: 44, width: LOUNGE_BACK_PHONE_WIDTH.star },
    ];
    const placement = placeLoungeBeeClearOf(occupied, () => 0.5);
    const left = Number.parseFloat(placement.left);

    expect(placement.bottom).toBe(BEE_PLACE_BOUNDS.bottom);
    expect(left).toBeGreaterThanOrEqual(BEE_PLACE_BOUNDS.leftMin);
    expect(left + LOUNGE_BACK_PHONE_WIDTH.bee).toBeLessThanOrEqual(72.2);
    expect(loungeBackSpritesOverlap(left, LOUNGE_BACK_PHONE_WIDTH.bee, occupied)).toBe(false);
  });
});
