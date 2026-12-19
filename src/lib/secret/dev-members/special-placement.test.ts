import { describe, expect, it } from 'vitest';

import { MINI_MEMBER_SCALE } from '~/lib/secret/dev-members/member-scale';
import { phoneFloorAt } from '~/lib/secret/dev-members/placement';
import {
  placeLoungeSpecial,
  SPECIAL_EGG_FLOCK_LEFT,
  SPECIAL_PLACE_BOUNDS,
  SPECIAL_PLACE_MARGIN,
  specialSpawnSpan,
} from '~/lib/secret/dev-members/special-placement';

const CAT_WIDTH = 585;
const MINI_WIDTH = 625 * MINI_MEMBER_SCALE;

describe('special cat lounge placement', () => {
  it('places a special cat at the front-left and back-right spawn extremes', () => {
    const front = placeLoungeSpecial(CAT_WIDTH, () => 0);
    const back = placeLoungeSpecial(CAT_WIDTH, () => 1);
    const frontSpan = specialSpawnSpan(SPECIAL_PLACE_BOUNDS.bottomMin, (CAT_WIDTH / 4615) * 100);
    const backSpan = specialSpawnSpan(SPECIAL_PLACE_BOUNDS.bottomMax, (CAT_WIDTH / 4615) * 100);

    expect(front.bottom).toBe(SPECIAL_PLACE_BOUNDS.bottomMin);
    expect(Number.parseFloat(front.left)).toBeCloseTo(frontSpan.leftMin, 2);
    expect(back.bottom).toBe(SPECIAL_PLACE_BOUNDS.bottomMax);
    expect(Number.parseFloat(back.left)).toBeCloseTo(backSpan.leftMax, 2);
  });

  it('keeps native cats and scaled minis on the floor, left of the eggs', () => {
    for (const width of [CAT_WIDTH, MINI_WIDTH]) {
      const widthPct = (width / 4615) * 100;
      for (let index = 0; index < 24; index += 1) {
        const placement = placeLoungeSpecial(width);
        const left = Number.parseFloat(placement.left);
        const floor = phoneFloorAt(placement.bottom);
        const span = specialSpawnSpan(placement.bottom, widthPct);

        expect(placement.bottom).toBeGreaterThanOrEqual(SPECIAL_PLACE_BOUNDS.bottomMin);
        expect(placement.bottom).toBeLessThanOrEqual(SPECIAL_PLACE_BOUNDS.bottomMax);
        expect(left).toBeGreaterThanOrEqual(span.leftMin - 0.01);
        expect(left).toBeLessThanOrEqual(span.leftMax + 0.01);
        expect(left).toBeGreaterThanOrEqual(floor.left + SPECIAL_PLACE_MARGIN - 0.01);
        expect(left + widthPct).toBeLessThanOrEqual(floor.right - SPECIAL_PLACE_MARGIN + 0.01);
        expect(left + widthPct).toBeLessThanOrEqual(SPECIAL_EGG_FLOCK_LEFT - 2 + 0.01);
        expect(placement.scale).toBe(1);
        expect(placement.zIndex).toBeGreaterThan(0);
      }
    }
  });
});
