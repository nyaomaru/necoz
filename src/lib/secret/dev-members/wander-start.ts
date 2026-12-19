/** Window that spreads every wandering lounge cat's first step. */
export const LOUNGE_CAT_START_WINDOW_MS = 12_000;

/**
 * One random delay per cat, each inside its own shuffled time slot.
 * Starts stay apart, and the order is not tied to the DOM.
 */
export function randomWanderStartDelays(
  count: number,
  windowMs: number,
  random: () => number = Math.random,
): number[] {
  const safeCount = Math.max(0, Math.floor(count));
  if (safeCount === 0) return [];
  if (!(windowMs > 0)) return Array.from({ length: safeCount }, () => 0);
  if (safeCount === 1) return [random() * windowMs];

  const slotMs = windowMs / safeCount;
  const guardMs = Math.min(slotMs * 0.3, Math.max(0, (slotMs - 40) / 2));
  const spanMs = Math.max(0, slotMs - guardMs * 2);
  const delays = Array.from(
    { length: safeCount },
    (_, index) => index * slotMs + guardMs + random() * spanMs,
  );

  for (let index = delays.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.min(index, Math.floor(random() * (index + 1)));
    const current = delays[index]!;
    delays[index] = delays[swapIndex]!;
    delays[swapIndex] = current;
  }

  return delays;
}

/** Use caller delays when they match the cat count; otherwise roll a fresh spread. */
export function wanderStartDelaysFor(
  count: number,
  windowMs: number,
  startDelays: readonly number[] | undefined,
  random: () => number = Math.random,
): number[] {
  if (startDelays && startDelays.length === count) return [...startDelays];
  return randomWanderStartDelays(count, windowMs, random);
}
