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
  specialCatFacing,
  specialCatStepPercent,
  specialCatTiming,
  specialDisplayedWidthPct,
  startSpecialCatWander,
} from '~/lib/secret/dev-members/special-cat-wander';
import { MEMBER_MODE } from '~/lib/secret/dev-members/types';

const CAT_WIDTH = 585;
const MINI_WIDTH = 625;

describe('special cat wander', () => {
  it('moves mode 3 and mode 4 half as far as the previous enlarged hops', () => {
    expect(MINI_CAT_STEP_PERCENT).toBe(2.25);
    expect(SPECIAL_CAT_STEP_PERCENT).toBe(3.75);
    expect(specialCatStepPercent(MEMBER_MODE.MINI_CAT)).toBe(MINI_CAT_STEP_PERCENT);
    expect(specialCatStepPercent(MEMBER_MODE.SPECIAL_CAT)).toBe(SPECIAL_CAT_STEP_PERCENT);
  });

  it('moves a fixed horizontal distance and keeps the same floor depth', () => {
    for (const [width, mode] of [
      [CAT_WIDTH, MEMBER_MODE.SPECIAL_CAT],
      [MINI_WIDTH, MEMBER_MODE.MINI_CAT],
    ] as const) {
      const widthPct = specialDisplayedWidthPct(width, mode);
      const origin = clampSpecialCatTarget({ left: 32, bottom: 11.5 }, widthPct);
      const draws = [0.2, 0.8];
      let index = 0;
      const random = () => draws[index++ % draws.length]!;
      const step = specialCatStepPercent(mode);

      const leftHop = nextSpecialCatStep(origin, widthPct, mode, random);
      const rightHop = nextSpecialCatStep(origin, widthPct, mode, random);

      expect(isInsideSpecialCatBounds(leftHop, widthPct)).toBe(true);
      expect(isInsideSpecialCatBounds(rightHop, widthPct)).toBe(true);
      expect(leftHop.bottom).toBe(origin.bottom);
      expect(rightHop.bottom).toBe(origin.bottom);
      expect(leftHop.left).toBeCloseTo(origin.left - step, 5);
      expect(rightHop.left).toBeCloseTo(origin.left + step, 5);
    }
  });

  it('turns back from the floor edge without changing depth or leaving the eggs', () => {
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
      const next = nextSpecialCatStep(origin, widthPct, mode, () => 0.1);
      const floor = phoneFloorAt(next.bottom);

      expect(isInsideSpecialCatBounds(next, widthPct)).toBe(true);
      expect(next.left - origin.left).toBeCloseTo(specialCatStepPercent(mode), 5);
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

  it('faces right while walking right and left while walking left', () => {
    expect(specialCatFacing(20, 23.75)).toBe('right');
    expect(specialCatFacing(20, 16.25)).toBe('left');
    expect(specialCatFacing(20, 20)).toBeUndefined();
  });

  it('keeps the matching facing sprite after a mini or special cat starts walking', () => {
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
    vi.spyOn(Math, 'random').mockReturnValue(0.2);

    const mini = specialCatElement(MEMBER_MODE.MINI_CAT, MINI_WIDTH, '32%', '12%');
    const stop = startSpecialCatWander([mini], [0]);
    const startLeft = Number.parseFloat(mini.style.left);

    vi.advanceTimersByTime(0);
    const walkedLeft = Number.parseFloat(mini.style.left);

    expect(walkedLeft).toBeLessThan(startLeft);
    expect(mini.dataset.facing).toBe('left');

    stop();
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
  vi.restoreAllMocks();
});
