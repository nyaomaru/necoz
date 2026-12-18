import { describe, expect, it } from 'vitest';

import {
  JOHN_BOUNDS,
  JOHN_STEP_PERCENT,
  JOHN_TIMING,
  isInsideJohnBounds,
  nextJohnStep,
} from '~/lib/secret/dev-members/bean-cat-wander';
import { JOHN_FLOOR, placeLoungeJohn } from '~/lib/secret/dev-members/john-placement';
import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';

describe('John lounge placement', () => {
  it('starts John on the front-center floor with depth z-index', () => {
    const placement = placeLoungeJohn();

    expect(placement.left).toBe(`${JOHN_FLOOR.left.toFixed(2)}%`);
    expect(placement.bottom).toBe(JOHN_FLOOR.bottom);
    expect(placement.scale).toBe(1);
    expect(placement.zIndex).toBe(loungeFloorZIndex(JOHN_FLOOR.bottom));
    expect(isInsideJohnBounds({ left: JOHN_FLOOR.left, bottom: JOHN_FLOOR.bottom })).toBe(true);
  });
});

describe('John lounge wander', () => {
  it('walks a larger fixed step than bean-cats and stays inside John bounds', () => {
    const origin = { left: JOHN_FLOOR.left, bottom: JOHN_FLOOR.bottom };
    const angles = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
    let index = 0;
    const random = () => angles[index++ % angles.length]!;

    for (let step = 0; step < angles.length; step += 1) {
      const next = nextJohnStep(origin, random);
      const distance = Math.hypot(next.left - origin.left, next.bottom - origin.bottom);

      expect(isInsideJohnBounds(next)).toBe(true);
      expect(distance).toBeCloseTo(JOHN_STEP_PERCENT, 5);
    }
  });

  it('keeps corner hops inside the room', () => {
    const origin = { left: JOHN_BOUNDS.leftMin, bottom: JOHN_BOUNDS.bottomMin };
    const sequence = [0.625, 0.75, 0.875, 0.125];
    let index = 0;
    const random = () => sequence[Math.min(index++, sequence.length - 1)]!;

    const next = nextJohnStep(origin, random);
    const distance = Math.hypot(next.left - origin.left, next.bottom - origin.bottom);

    expect(isInsideJohnBounds(next)).toBe(true);
    expect(distance).toBeCloseTo(JOHN_STEP_PERCENT, 5);
    expect(next.left).toBeGreaterThan(origin.left);
    expect(next.bottom).toBeGreaterThan(origin.bottom);
  });

  it('uses a 3s walk and a longer 5s idle', () => {
    expect(JOHN_TIMING.moveMs).toBe(3000);
    expect(JOHN_TIMING.waitMs).toBe(5000);
    expect(JOHN_TIMING.waitMs).toBeGreaterThan(JOHN_TIMING.moveMs);
    expect(JOHN_STEP_PERCENT).toBeGreaterThan(1.5);
  });
});
