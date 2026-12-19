import { afterEach, describe, expect, it, vi } from 'vitest';

import { MINI_MEMBER_SCALE } from '~/lib/secret/dev-members/member-scale';
import {
  SPECIAL_EGG_FLOCK_LEFT,
  SPECIAL_PLACE_MARGIN,
} from '~/lib/secret/dev-members/special-placement';
import { phoneFloorAt } from '~/lib/secret/dev-members/placement';
import {
  MINI_CAT_STEP_PERCENT,
  MINI_CAT_TIMING,
  SPECIAL_CAT_STEP_PERCENT,
  SPECIAL_CAT_TIMING,
  SPECIAL_CAT_WANDER_BOUNDS,
  clampSpecialCatTarget,
  isInsideSpecialCatBounds,
  nextSpecialCatDurations,
  nextSpecialCatStep,
  specialCatStepPercent,
  specialCatTiming,
  specialDisplayedWidthPct,
  startSpecialCatWander,
} from '~/lib/secret/dev-members/special-cat-wander';
import { MEMBER_MODE } from '~/lib/secret/dev-members/types';

const CAT_WIDTH = 585;
const MINI_WIDTH = 625;

describe('special cat wander', () => {
  it('moves mode 3 three times and mode 4 five times farther than the baseline hop', () => {
    expect(MINI_CAT_STEP_PERCENT).toBe(4.5);
    expect(SPECIAL_CAT_STEP_PERCENT).toBe(7.5);
    expect(specialCatStepPercent(MEMBER_MODE.MINI_CAT)).toBe(MINI_CAT_STEP_PERCENT);
    expect(specialCatStepPercent(MEMBER_MODE.SPECIAL_CAT)).toBe(SPECIAL_CAT_STEP_PERCENT);
  });

  it('moves a fixed distance in a random direction without leaving the special floor', () => {
    for (const [width, mode] of [
      [CAT_WIDTH, MEMBER_MODE.SPECIAL_CAT],
      [MINI_WIDTH, MEMBER_MODE.MINI_CAT],
    ] as const) {
      const widthPct = specialDisplayedWidthPct(width, mode);
      const origin = clampSpecialCatTarget({ left: 32, bottom: 11.5 }, widthPct);
      // Horizontal hops stay inside the narrow floor band even with the larger steps.
      const angles = [0, 0.5];
      let index = 0;
      const random = () => angles[index++ % angles.length]!;
      const step = specialCatStepPercent(mode);

      for (let hop = 0; hop < angles.length; hop += 1) {
        const next = nextSpecialCatStep(origin, widthPct, mode, random);
        const distance = Math.hypot(next.left - origin.left, next.bottom - origin.bottom);

        expect(isInsideSpecialCatBounds(next, widthPct)).toBe(true);
        expect(distance).toBeCloseTo(step, 5);
      }
    }
  });

  it('keeps corner hops on the floor and left of the eggs', () => {
    for (const [width, mode] of [
      [CAT_WIDTH, MEMBER_MODE.SPECIAL_CAT],
      [MINI_WIDTH, MEMBER_MODE.MINI_CAT],
    ] as const) {
      const widthPct = specialDisplayedWidthPct(width, mode);
      const span = clampSpecialCatTarget(
        { left: 0, bottom: SPECIAL_CAT_WANDER_BOUNDS.bottomMin },
        widthPct,
      );
      const origin = { left: span.left, bottom: span.bottom };
      const sequence = [0.625, 0.75, 0.875, 0];
      let index = 0;
      const random = () => sequence[Math.min(index++, sequence.length - 1)]!;

      const next = nextSpecialCatStep(origin, widthPct, mode, random);
      const distance = Math.hypot(next.left - origin.left, next.bottom - origin.bottom);
      const floor = phoneFloorAt(next.bottom);

      expect(isInsideSpecialCatBounds(next, widthPct)).toBe(true);
      expect(distance).toBeCloseTo(specialCatStepPercent(mode), 5);
      expect(next.left).toBeGreaterThan(origin.left);
      expect(next.bottom).toBe(origin.bottom);
      expect(next.left).toBeGreaterThanOrEqual(floor.left + SPECIAL_PLACE_MARGIN - 0.01);
      expect(next.left + widthPct).toBeLessThanOrEqual(SPECIAL_EGG_FLOCK_LEFT - 2 + 0.01);
    }
  });

  it('clamps out-of-floor targets back onto the special floor for native and mini sprites', () => {
    for (const [width, mode] of [
      [CAT_WIDTH, MEMBER_MODE.SPECIAL_CAT],
      [MINI_WIDTH, MEMBER_MODE.MINI_CAT],
    ] as const) {
      const widthPct = specialDisplayedWidthPct(width, mode);
      const clamped = clampSpecialCatTarget({ left: -10, bottom: 99 }, widthPct);

      expect(clamped.bottom).toBe(SPECIAL_CAT_WANDER_BOUNDS.bottomMax);
      expect(isInsideSpecialCatBounds(clamped, widthPct)).toBe(true);
      expect(clamped.left + widthPct).toBeLessThanOrEqual(SPECIAL_EGG_FLOCK_LEFT - 2 + 0.01);
    }
  });

  it('uses the mini display scale when sizing mode 3 wander bounds', () => {
    expect(specialDisplayedWidthPct(MINI_WIDTH, MEMBER_MODE.MINI_CAT)).toBeCloseTo(
      ((MINI_WIDTH * MINI_MEMBER_SCALE) / 4615) * 100,
      5,
    );
    expect(specialDisplayedWidthPct(CAT_WIDTH, MEMBER_MODE.SPECIAL_CAT)).toBeCloseTo(
      (CAT_WIDTH / 4615) * 100,
      5,
    );
  });

  it('walks mini cats for about 3s and special cats for about 5s, then waits about 3s', () => {
    expect(specialCatTiming(MEMBER_MODE.MINI_CAT)).toBe(MINI_CAT_TIMING);
    expect(specialCatTiming(MEMBER_MODE.SPECIAL_CAT)).toBe(SPECIAL_CAT_TIMING);

    expect(nextSpecialCatDurations(MEMBER_MODE.MINI_CAT, () => 0)).toEqual({
      moveMs: MINI_CAT_TIMING.moveMsMin,
      waitMs: MINI_CAT_TIMING.waitMsMin,
    });
    expect(nextSpecialCatDurations(MEMBER_MODE.MINI_CAT, () => 1)).toEqual({
      moveMs: MINI_CAT_TIMING.moveMsMax,
      waitMs: MINI_CAT_TIMING.waitMsMax,
    });
    expect(nextSpecialCatDurations(MEMBER_MODE.MINI_CAT, () => 0.5)).toEqual({
      moveMs: (MINI_CAT_TIMING.moveMsMin + MINI_CAT_TIMING.moveMsMax) / 2,
      waitMs: (MINI_CAT_TIMING.waitMsMin + MINI_CAT_TIMING.waitMsMax) / 2,
    });

    expect(nextSpecialCatDurations(MEMBER_MODE.SPECIAL_CAT, () => 0)).toEqual({
      moveMs: SPECIAL_CAT_TIMING.moveMsMin,
      waitMs: SPECIAL_CAT_TIMING.waitMsMin,
    });
    expect(nextSpecialCatDurations(MEMBER_MODE.SPECIAL_CAT, () => 1)).toEqual({
      moveMs: SPECIAL_CAT_TIMING.moveMsMax,
      waitMs: SPECIAL_CAT_TIMING.waitMsMax,
    });
    expect((SPECIAL_CAT_TIMING.moveMsMin + SPECIAL_CAT_TIMING.moveMsMax) / 2).toBe(5000);
    expect((MINI_CAT_TIMING.moveMsMin + MINI_CAT_TIMING.moveMsMax) / 2).toBe(3000);
    expect((MINI_CAT_TIMING.waitMsMin + MINI_CAT_TIMING.waitMsMax) / 2).toBe(3000);
    expect((SPECIAL_CAT_TIMING.waitMsMin + SPECIAL_CAT_TIMING.waitMsMax) / 2).toBe(3000);
  });

  it('starts each mini and special cat after its own delay', () => {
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

    const mini = specialCatElement(MEMBER_MODE.MINI_CAT, MINI_WIDTH, '28%', '10%');
    const special = specialCatElement(MEMBER_MODE.SPECIAL_CAT, CAT_WIDTH, '36%', '12%');
    const stop = startSpecialCatWander([mini, special], [600, 2100]);

    vi.advanceTimersByTime(599);
    expect(mini.style.transition).toBe('');
    expect(special.style.transition).toBe('');

    vi.advanceTimersByTime(1);
    expect(mini.style.transition).toContain('left');
    expect(special.style.transition).toBe('');

    vi.advanceTimersByTime(1500);
    expect(special.style.transition).toContain('left');

    stop();
  });
});

function specialCatElement(mode: number, width: number, left: string, bottom: string): HTMLElement {
  const element = document.createElement('div');
  element.dataset.memberMode = String(mode);
  element.dataset.memberWidth = String(width);
  element.style.left = left;
  element.style.bottom = bottom;
  return element;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
