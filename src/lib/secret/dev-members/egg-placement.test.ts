import { describe, expect, it } from 'vitest';

import { EGG_FLOOR, placeLoungeEggs } from '~/lib/secret/dev-members/egg-placement';

describe('egg bottom-right placement', () => {
  it('keeps eggs clustered in the bottom-right with depth scale and z-index', () => {
    const ids = Array.from({ length: 32 }, (_, index) => `egg-${index}`);
    const placements = placeLoungeEggs(ids);

    expect(placements).toHaveLength(32);

    const lefts = placements.map((placement) => Number.parseFloat(placement.left));
    const bottoms = placements.map((placement) => placement.bottom);

    // Anchored on the right side of the floor, not the left edge.
    expect(Math.min(...lefts)).toBeGreaterThan(50);
    expect(Math.max(...lefts)).toBeGreaterThan(80);

    // Front row is lower on the floor than the back row.
    expect(Math.min(...bottoms)).toBeLessThan(EGG_FLOOR.frontBottom + 1);
    expect(Math.max(...bottoms)).toBeGreaterThan(EGG_FLOOR.frontBottom + EGG_FLOOR.rowStep * 3);

    // First egg is the front-right origin (allowing tiny jitter).
    expect(lefts[0]!).toBeGreaterThan(EGG_FLOOR.originLeft - 1);
    expect(bottoms[0]!).toBeLessThan(EGG_FLOOR.frontBottom + 1);
    expect(bottoms[0]!).toBeGreaterThan(EGG_FLOOR.frontBottom - 1);

    // Later eggs in the same row move left.
    expect(lefts[1]!).toBeLessThan(lefts[0]!);
    // Next row starts further back.
    expect(bottoms[EGG_FLOOR.eggsPerRow]!).toBeGreaterThan(bottoms[0]!);

    const front = placements.reduce((a, b) => (a.bottom <= b.bottom ? a : b));
    const back = placements.reduce((a, b) => (a.bottom >= b.bottom ? a : b));
    expect(front.zIndex!).toBeGreaterThan(back.zIndex!);
    expect(front.scale!).toBeGreaterThan(back.scale!);
  });
});
