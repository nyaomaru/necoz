import { describe, expect, it } from 'vitest';

import {
  BEAN_CAT_BOUNDS,
  BEAN_CAT_STEP_PERCENT,
  BEAN_CAT_TIMING,
  beanCatZIndex,
  clampBeanCatTarget,
  isInsideBeanCatBounds,
  nextBeanCatDurations,
  nextBeanCatStep,
} from '~/lib/secret/dev-members/bean-cat-wander';

describe('bean-cat wander', () => {
  it('moves a fixed distance in a random direction without leaving the room', () => {
    const origin = { left: 30, bottom: 20 };
    const angles = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
    let index = 0;
    const random = () => angles[index++ % angles.length]!;

    for (let step = 0; step < angles.length; step += 1) {
      const next = nextBeanCatStep(origin, random);
      const distance = Math.hypot(next.left - origin.left, next.bottom - origin.bottom);

      expect(isInsideBeanCatBounds(next)).toBe(true);
      expect(distance).toBeCloseTo(BEAN_CAT_STEP_PERCENT, 5);
    }
  });

  it('keeps corner hops inside the room at the fixed step length when possible', () => {
    const origin = { left: BEAN_CAT_BOUNDS.leftMin, bottom: BEAN_CAT_BOUNDS.bottomMin };
    // Force first angles toward the outside, then an inward angle.
    const sequence = [0.625, 0.75, 0.875, 0.125];
    let index = 0;
    const random = () => sequence[Math.min(index++, sequence.length - 1)]!;

    const next = nextBeanCatStep(origin, random);
    const distance = Math.hypot(next.left - origin.left, next.bottom - origin.bottom);

    expect(isInsideBeanCatBounds(next)).toBe(true);
    expect(distance).toBeCloseTo(BEAN_CAT_STEP_PERCENT, 5);
    expect(next.left).toBeGreaterThan(origin.left);
    expect(next.bottom).toBeGreaterThan(origin.bottom);
  });

  it('clamps out-of-room targets back into bounds', () => {
    expect(clampBeanCatTarget({ left: -10, bottom: 99 })).toEqual({
      left: BEAN_CAT_BOUNDS.leftMin,
      bottom: BEAN_CAT_BOUNDS.bottomMax,
    });
  });

  it('gives lower floor positions a higher z-index so front cats paint over back cats', () => {
    const front = beanCatZIndex(BEAN_CAT_BOUNDS.bottomMin);
    const back = beanCatZIndex(BEAN_CAT_BOUNDS.bottomMax);
    const mid = beanCatZIndex((BEAN_CAT_BOUNDS.bottomMin + BEAN_CAT_BOUNDS.bottomMax) / 2);

    expect(front).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(back);
    expect(back).toBeGreaterThan(0);
    expect(front).toBeLessThan(5000);
  });

  it('picks move/wait durations independently within the random ranges', () => {
    expect(nextBeanCatDurations(() => 0)).toEqual({
      moveMs: BEAN_CAT_TIMING.moveMsMin,
      waitMs: BEAN_CAT_TIMING.waitMsMin,
    });
    expect(nextBeanCatDurations(() => 1)).toEqual({
      moveMs: BEAN_CAT_TIMING.moveMsMax,
      waitMs: BEAN_CAT_TIMING.waitMsMax,
    });
    expect(nextBeanCatDurations(() => 0.5)).toEqual({
      moveMs: (BEAN_CAT_TIMING.moveMsMin + BEAN_CAT_TIMING.moveMsMax) / 2,
      waitMs: (BEAN_CAT_TIMING.waitMsMin + BEAN_CAT_TIMING.waitMsMax) / 2,
    });
  });
});
