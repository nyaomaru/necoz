import { describe, expect, it } from 'vitest';

import { BEAN_CAT_BOUNDS } from '~/lib/secret/dev-members/bean-cat-wander';
import { JOHN_FLOOR, placeLoungeJohn } from '~/lib/secret/dev-members/john-placement';
import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';

describe('John lounge placement', () => {
  it('keeps John stationary on the front-center floor and clickable over bean-cats', () => {
    const placement = placeLoungeJohn();

    expect(placement.left).toBe(`${JOHN_FLOOR.left.toFixed(2)}%`);
    expect(placement.bottom).toBe(JOHN_FLOOR.bottom);
    expect(placement.scale).toBe(1);
    expect(placement.zIndex).toBeGreaterThan(loungeFloorZIndex(BEAN_CAT_BOUNDS.bottomMin));
    expect(Number.parseFloat(placement.left)).toBeGreaterThan(20);
    expect(Number.parseFloat(placement.left)).toBeLessThan(55);
  });
});
