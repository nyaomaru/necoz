import { describe, expect, it } from 'vitest';

import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import { STAR_PLACE_BOUNDS, placeLoungeStar } from '~/lib/secret/dev-members/star-placement';

describe('Star lounge placement', () => {
  it('keeps Star on the back floor and only randomizes the horizontal position', () => {
    const left = placeLoungeStar(() => 0);
    const right = placeLoungeStar(() => 1);

    expect(left.left).toBe(`${STAR_PLACE_BOUNDS.leftMin.toFixed(2)}%`);
    expect(right.left).toBe(`${STAR_PLACE_BOUNDS.leftMax.toFixed(2)}%`);
    expect(left.bottom).toBe(STAR_PLACE_BOUNDS.bottom);
    expect(right.bottom).toBe(STAR_PLACE_BOUNDS.bottom);
  });

  it('keeps random spawns on the back floor and sorts Star by that depth', () => {
    for (let index = 0; index < 24; index += 1) {
      const placement = placeLoungeStar();
      const left = Number.parseFloat(placement.left);

      expect(left).toBeGreaterThanOrEqual(STAR_PLACE_BOUNDS.leftMin);
      expect(left).toBeLessThanOrEqual(STAR_PLACE_BOUNDS.leftMax);
      expect(placement.bottom).toBe(STAR_PLACE_BOUNDS.bottom);
      expect(placement.scale).toBe(1);
      expect(placement.zIndex).toBe(loungeFloorZIndex(placement.bottom));
    }
  });

  it('sits further back than the egg flock and lets a closer cat paint in front', () => {
    const star = placeLoungeStar(() => 0.5);
    const backEggBottom = 26.76;
    const closerBottom = star.bottom - 1;

    expect(star.bottom).toBeGreaterThan(backEggBottom);
    expect(loungeFloorZIndex(backEggBottom)).toBeGreaterThan(star.zIndex ?? 0);
    expect(loungeFloorZIndex(closerBottom)).toBeGreaterThan(star.zIndex ?? 0);
  });

  it('leaves margin so the phone sprite stays inside the room and off the eggs', () => {
    const phoneWidthPct = (568 / 4615) * 100;
    const spriteHeightPct = (611 / 3025) * 100;
    const phoneBackFloorLeft = 23.6;
    const phoneBackFloorRight = 76.2;
    const eggFlockLeft = 65.4;

    expect(STAR_PLACE_BOUNDS.leftMin).toBeGreaterThanOrEqual(phoneBackFloorLeft + 4);
    expect(STAR_PLACE_BOUNDS.leftMax + phoneWidthPct).toBeLessThanOrEqual(phoneBackFloorRight - 4);
    expect(STAR_PLACE_BOUNDS.leftMax + phoneWidthPct).toBeLessThanOrEqual(eggFlockLeft - 2);
    expect(STAR_PLACE_BOUNDS.bottom).toBeGreaterThanOrEqual(27);
    expect(STAR_PLACE_BOUNDS.bottom + spriteHeightPct).toBeLessThanOrEqual(55);
  });
});
