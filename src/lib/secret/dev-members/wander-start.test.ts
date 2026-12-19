import { describe, expect, it } from 'vitest';

import {
  LOUNGE_CAT_START_WINDOW_MS,
  randomWanderStartDelays,
  wanderStartDelaysFor,
} from '~/lib/secret/dev-members/wander-start';

function sequence(values: number[]): () => number {
  let index = 0;
  return () => values[index++ % values.length]!;
}

describe('lounge cat wander start', () => {
  it('gives each cat a random delay inside the start window', () => {
    const delays = randomWanderStartDelays(
      22,
      LOUNGE_CAT_START_WINDOW_MS,
      sequence([0.1, 0.8, 0.4]),
    );

    expect(delays).toHaveLength(22);
    for (const delay of delays) {
      expect(delay).toBeGreaterThanOrEqual(0);
      expect(delay).toBeLessThan(LOUNGE_CAT_START_WINDOW_MS);
    }
  });

  it('keeps first steps apart even when the random draws are close', () => {
    for (const count of [6, 16, 22]) {
      const delays = randomWanderStartDelays(count, LOUNGE_CAT_START_WINDOW_MS, () => 0.5);
      const sorted = [...delays].sort((left, right) => left - right);
      const slotMs = LOUNGE_CAT_START_WINDOW_MS / count;
      const minGap = slotMs * 0.4;

      for (let index = 1; index < sorted.length; index += 1) {
        expect(sorted[index]! - sorted[index - 1]!).toBeGreaterThanOrEqual(minGap - 0.001);
      }
    }
  });

  it('shuffles slot order so cats do not start in list order', () => {
    const delays = randomWanderStartDelays(4, 4000, sequence([0, 0, 0, 0, 0.9, 0.1, 0.8]));
    const sorted = [...delays].sort((left, right) => left - right);

    expect(delays).not.toEqual(sorted);
  });

  it('lets a single cat start anywhere in the window', () => {
    expect(randomWanderStartDelays(1, 9000, () => 0)).toEqual([0]);
    expect(randomWanderStartDelays(1, 9000, () => 0.5)).toEqual([4500]);
  });

  it('falls back to a fresh spread when caller delays do not match the cat count', () => {
    expect(wanderStartDelaysFor(2, 2000, [100], () => 0)).toEqual(
      randomWanderStartDelays(2, 2000, () => 0),
    );
    expect(wanderStartDelaysFor(2, 2000, [250, 1250])).toEqual([250, 1250]);
  });
});
