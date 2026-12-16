import { describe, expect, it } from 'vitest';

import {
  BEAN_CAT_BOUNDS,
  BEAN_CAT_TIMING,
  clampBeanCatTarget,
  nextBeanCatDurations,
  pickBeanCatTarget,
} from '~/lib/secret/dev-members/bean-cat-wander';

describe('bean-cat wander', () => {
  it('keeps random targets inside the lounge floor bounds', () => {
    const sequence = [0, 0.25, 0.5, 0.75, 1, 0.1, 0.9, 0.33, 0.66, 0.01];
    let index = 0;
    const random = () => sequence[index++ % sequence.length]!;

    for (let step = 0; step < 20; step += 1) {
      const target = pickBeanCatTarget(random);
      expect(target.left).toBeGreaterThanOrEqual(BEAN_CAT_BOUNDS.leftMin);
      expect(target.left).toBeLessThanOrEqual(BEAN_CAT_BOUNDS.leftMax);
      expect(target.bottom).toBeGreaterThanOrEqual(BEAN_CAT_BOUNDS.bottomMin);
      expect(target.bottom).toBeLessThanOrEqual(BEAN_CAT_BOUNDS.bottomMax);
    }
  });

  it('clamps out-of-room targets back into bounds', () => {
    expect(clampBeanCatTarget({ left: -10, bottom: 99 })).toEqual({
      left: BEAN_CAT_BOUNDS.leftMin,
      bottom: BEAN_CAT_BOUNDS.bottomMax,
    });
  });

  it('keeps move/wait durations around 3s / 2s', () => {
    const mid = () => 0.5;
    expect(nextBeanCatDurations(mid)).toEqual({
      moveMs: BEAN_CAT_TIMING.moveMs,
      waitMs: BEAN_CAT_TIMING.waitMs,
    });

    const high = () => 1;
    const low = () => 0;
    const long = nextBeanCatDurations(high);
    const short = nextBeanCatDurations(low);

    expect(long.moveMs).toBeCloseTo(BEAN_CAT_TIMING.moveMs + BEAN_CAT_TIMING.moveJitterMs);
    expect(short.waitMs).toBeCloseTo(BEAN_CAT_TIMING.waitMs - BEAN_CAT_TIMING.waitJitterMs);
  });
});
