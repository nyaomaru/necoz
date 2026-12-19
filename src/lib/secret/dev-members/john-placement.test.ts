import { describe, expect, it } from 'vitest';

import { JOHN_PLACE_BOUNDS, placeLoungeJohn } from '~/lib/secret/dev-members/john-placement';
import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import { JOHN_MEMBER_SCALE } from '~/lib/secret/dev-members/member-scale';

describe('John lounge placement', () => {
  it('keeps John on the back floor and only randomizes his horizontal position', () => {
    const left = placeLoungeJohn(() => 0);
    const right = placeLoungeJohn(() => 1);

    expect(left.left).toBe(`${JOHN_PLACE_BOUNDS.leftMin.toFixed(2)}%`);
    expect(right.left).toBe(`${JOHN_PLACE_BOUNDS.leftMax.toFixed(2)}%`);
    expect(left.bottom).toBe(JOHN_PLACE_BOUNDS.bottom);
    expect(right.bottom).toBe(JOHN_PLACE_BOUNDS.bottom);
  });

  it('keeps random spawns on the back floor and sorts John by that depth', () => {
    for (let index = 0; index < 24; index += 1) {
      const placement = placeLoungeJohn();
      const left = Number.parseFloat(placement.left);

      expect(left).toBeGreaterThanOrEqual(JOHN_PLACE_BOUNDS.leftMin);
      expect(left).toBeLessThanOrEqual(JOHN_PLACE_BOUNDS.leftMax);
      expect(placement.bottom).toBe(JOHN_PLACE_BOUNDS.bottom);
      expect(placement.scale).toBe(1);
      expect(placement.zIndex).toBe(loungeFloorZIndex(placement.bottom));
    }
  });

  it('sits further back than the egg flock and lets a closer cat paint in front', () => {
    const john = placeLoungeJohn(() => 0.5);
    const backEggBottom = 26.76;
    const closerBottom = john.bottom - 1;

    expect(john.bottom).toBeGreaterThan(backEggBottom);
    expect(loungeFloorZIndex(backEggBottom)).toBeGreaterThan(john.zIndex ?? 0);
    expect(loungeFloorZIndex(closerBottom)).toBeGreaterThan(john.zIndex ?? 0);
  });

  it('leaves margin so the enlarged phone sprite stays inside the room and off the eggs', () => {
    const phoneWidthPct = (505 / 4615) * 100 * JOHN_MEMBER_SCALE;
    const spriteHeightPct = (560 / 3025) * 100 * JOHN_MEMBER_SCALE;
    const phoneBackFloorLeft = 23.6;
    const phoneBackFloorRight = 76.2;
    const eggFlockLeft = 65.4;

    expect(JOHN_PLACE_BOUNDS.leftMin).toBeGreaterThanOrEqual(phoneBackFloorLeft + 4);
    expect(JOHN_PLACE_BOUNDS.leftMax + phoneWidthPct).toBeLessThanOrEqual(phoneBackFloorRight - 4);
    expect(JOHN_PLACE_BOUNDS.leftMax + phoneWidthPct).toBeLessThanOrEqual(eggFlockLeft - 2);
    expect(JOHN_PLACE_BOUNDS.bottom).toBeGreaterThanOrEqual(27);
    expect(JOHN_PLACE_BOUNDS.bottom + spriteHeightPct).toBeLessThanOrEqual(55);
  });
});
