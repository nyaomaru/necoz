import { describe, expect, it } from 'vitest';

import {
  EGG_FLOOR,
  buildPerspectiveSlots,
  placeLoungeEggs,
} from '~/lib/secret/dev-members/egg-placement';

describe('egg perspective placement', () => {
  it('builds front-wide tapering rows instead of a square grid', () => {
    const slots = buildPerspectiveSlots(32);
    expect(slots).toHaveLength(32);

    const rowSizes = Object.values(
      slots.reduce<Record<number, number>>((acc, slot) => {
        const key = Number(slot.depth.toFixed(4));
        acc[key] = (acc[key] ?? 0) + 1;
        return acc;
      }, {}),
    );

    expect(rowSizes[0]).toBeGreaterThan(rowSizes.at(-1)!);
    expect(rowSizes.length).toBeGreaterThan(3);
  });

  it('keeps every egg on the lounge floor trapezoid with depth scale and z-index', () => {
    const ids = Array.from({ length: 32 }, (_, index) => `egg-${index}`);
    const placements = placeLoungeEggs(ids);

    expect(placements).toHaveLength(32);

    for (const placement of placements) {
      const left = Number.parseFloat(placement.left);
      expect(left).toBeGreaterThanOrEqual(EGG_FLOOR.backLeftMin - 3);
      expect(left).toBeLessThanOrEqual(EGG_FLOOR.frontLeftMax + 3);
      expect(placement.bottom).toBeGreaterThanOrEqual(EGG_FLOOR.frontBottom - 1);
      expect(placement.bottom).toBeLessThanOrEqual(EGG_FLOOR.backBottom + 2);
      expect(placement.scale).toBeGreaterThanOrEqual(EGG_FLOOR.backScale);
      expect(placement.scale).toBeLessThanOrEqual(EGG_FLOOR.frontScale);
      expect(placement.zIndex).toBeGreaterThan(0);
    }

    const front = placements.reduce((a, b) => (a.bottom <= b.bottom ? a : b));
    const back = placements.reduce((a, b) => (a.bottom >= b.bottom ? a : b));
    expect(front.zIndex!).toBeGreaterThan(back.zIndex!);
    expect(front.scale!).toBeGreaterThan(back.scale!);
  });
});
