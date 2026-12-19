import { describe, expect, it } from 'vitest';

import { JOHN_PLACE_BOUNDS, placeLoungeJohn } from '~/lib/secret/dev-members/john-placement';
import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';

describe('John lounge placement', () => {
  it('places John at the inset floor corners for the random extremes', () => {
    const frontLeft = placeLoungeJohn(() => 0);
    const backRight = placeLoungeJohn(() => 1);

    expect(frontLeft.left).toBe(`${JOHN_PLACE_BOUNDS.leftMin.toFixed(2)}%`);
    expect(frontLeft.bottom).toBe(JOHN_PLACE_BOUNDS.bottomMin);
    expect(backRight.left).toBe(`${JOHN_PLACE_BOUNDS.leftMax.toFixed(2)}%`);
    expect(backRight.bottom).toBe(JOHN_PLACE_BOUNDS.bottomMax);
  });

  it('keeps random spawns inside the inset floor and sorts John by floor depth', () => {
    for (let index = 0; index < 24; index += 1) {
      const placement = placeLoungeJohn();
      const left = Number.parseFloat(placement.left);

      expect(left).toBeGreaterThanOrEqual(JOHN_PLACE_BOUNDS.leftMin);
      expect(left).toBeLessThanOrEqual(JOHN_PLACE_BOUNDS.leftMax);
      expect(placement.bottom).toBeGreaterThanOrEqual(JOHN_PLACE_BOUNDS.bottomMin);
      expect(placement.bottom).toBeLessThanOrEqual(JOHN_PLACE_BOUNDS.bottomMax);
      expect(placement.scale).toBe(1);
      expect(placement.zIndex).toBe(loungeFloorZIndex(placement.bottom));
    }
  });

  it('lets a closer cat paint in front of John', () => {
    const john = placeLoungeJohn(() => 0.5);
    const closerBottom = john.bottom - 1;

    expect(loungeFloorZIndex(closerBottom)).toBeGreaterThan(john.zIndex ?? 0);
  });

  it('leaves margin so the phone sprite stays inside the room and off the eggs', () => {
    const phoneWidthPct = (505 / 4615) * 100;
    const spriteHeightPct = (560 / 3025) * 100;
    const phoneBackFloorLeft = 13.2;
    const phoneBackFloorRight = 87;
    const eggFlockLeft = 65.5;

    expect(JOHN_PLACE_BOUNDS.leftMin).toBeGreaterThanOrEqual(phoneBackFloorLeft + 4);
    expect(JOHN_PLACE_BOUNDS.leftMax + phoneWidthPct).toBeLessThanOrEqual(phoneBackFloorRight - 4);
    expect(JOHN_PLACE_BOUNDS.leftMax + phoneWidthPct).toBeLessThanOrEqual(eggFlockLeft - 2);
    expect(JOHN_PLACE_BOUNDS.bottomMin).toBeGreaterThanOrEqual(7);
    expect(JOHN_PLACE_BOUNDS.bottomMax + spriteHeightPct).toBeLessThanOrEqual(40);
  });
});
