import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  BEAN_CAT_BOUNDS,
  BEAN_CAT_STEP_PERCENT,
  BEAN_CAT_TIMING,
  beanCatZIndex,
  clampBeanCatTarget,
  isInsideBeanCatBounds,
  nextBeanCatDurations,
  nextBeanCatStep,
  startBeanCatWander,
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

  it('starts each bean cat after its own delay', () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'matchMedia',
      (query: string) =>
        ({
          matches: false,
          media: query,
          addEventListener() {},
          removeEventListener() {},
        }) as unknown as MediaQueryList,
    );

    const cats = [beanCatElement('18%', '12%'), beanCatElement('40%', '16%')];
    const stop = startBeanCatWander(cats, [800, 2400]);

    vi.advanceTimersByTime(799);
    expect(cats[0]!.style.transition).toBe('');
    expect(cats[1]!.style.transition).toBe('');

    vi.advanceTimersByTime(1);
    expect(cats[0]!.style.transition).toContain('left');
    expect(cats[1]!.style.transition).toBe('');

    vi.advanceTimersByTime(1600);
    expect(cats[1]!.style.transition).toContain('left');

    stop();
  });
});

function beanCatElement(left: string, bottom: string): HTMLElement {
  const element = document.createElement('div');
  element.style.left = left;
  element.style.bottom = bottom;
  return element;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
