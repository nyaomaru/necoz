import { describe, expect, it } from 'vitest';

import { BEAN_CAT_BOUNDS } from '~/lib/secret/dev-members/bean-cat-wander';
import {
  BEAN_CAT_PHONE_WIDTH,
  BEAN_CAT_PLACE_BOUNDS,
  BEAN_CAT_PLACE_MARGIN,
  beanCatSpawnSpan,
  phoneFloorAt,
  placeLoungeMember,
} from '~/lib/secret/dev-members/placement';

describe('bean-cat lounge placement', () => {
  it('places a bean-cat at the front-left and back-right spawn extremes', () => {
    const front = placeLoungeMember(() => 0);
    const back = placeLoungeMember(() => 1);
    const frontSpan = beanCatSpawnSpan(BEAN_CAT_PLACE_BOUNDS.bottomMin);
    const backSpan = beanCatSpawnSpan(BEAN_CAT_PLACE_BOUNDS.bottomMax);

    expect(front.bottom).toBe(BEAN_CAT_PLACE_BOUNDS.bottomMin);
    expect(Number.parseFloat(front.left)).toBeCloseTo(frontSpan.leftMin, 2);
    expect(back.bottom).toBe(BEAN_CAT_PLACE_BOUNDS.bottomMax);
    expect(Number.parseFloat(back.left)).toBeCloseTo(backSpan.leftMax, 2);
  });

  it('keeps random spawns on the phone floor with room around the sprite', () => {
    for (let index = 0; index < 40; index += 1) {
      const placement = placeLoungeMember();
      const left = Number.parseFloat(placement.left);
      const floor = phoneFloorAt(placement.bottom);
      const span = beanCatSpawnSpan(placement.bottom);

      expect(placement.bottom).toBeGreaterThanOrEqual(BEAN_CAT_PLACE_BOUNDS.bottomMin);
      expect(placement.bottom).toBeLessThanOrEqual(BEAN_CAT_PLACE_BOUNDS.bottomMax);
      expect(left).toBeGreaterThanOrEqual(span.leftMin - 0.01);
      expect(left).toBeLessThanOrEqual(span.leftMax + 0.01);
      expect(left).toBeGreaterThanOrEqual(floor.left + BEAN_CAT_PLACE_MARGIN - 0.01);
      expect(left).toBeGreaterThanOrEqual(BEAN_CAT_BOUNDS.leftMin);
      expect(left).toBeLessThanOrEqual(BEAN_CAT_BOUNDS.leftMax);
      expect(left + BEAN_CAT_PHONE_WIDTH).toBeLessThanOrEqual(
        floor.right - BEAN_CAT_PLACE_MARGIN + 0.01,
      );
      expect(placement.zIndex).toBeGreaterThan(0);
    }
  });

  it('does not reuse the old six-column grid slots', () => {
    const lefts = new Set(Array.from({ length: 16 }, () => placeLoungeMember().left));

    expect(lefts.size).toBeGreaterThan(6);
  });
});
