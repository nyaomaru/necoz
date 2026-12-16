/** Floor area bean-cats may wander within (percent of the lounge scene). */
export const BEAN_CAT_BOUNDS = {
  leftMin: 4,
  leftMax: 72,
  bottomMin: 5,
  bottomMax: 40,
} as const;

/** Move for ~3s, then idle ~2s before the next hop. */
export const BEAN_CAT_TIMING = {
  moveMs: 3000,
  waitMs: 2000,
  moveJitterMs: 500,
  waitJitterMs: 400,
  startStaggerMs: 2400,
} as const;

export type BeanCatTarget = {
  left: number;
  bottom: number;
};

export function clampBeanCatTarget(target: BeanCatTarget): BeanCatTarget {
  return {
    left: clamp(target.left, BEAN_CAT_BOUNDS.leftMin, BEAN_CAT_BOUNDS.leftMax),
    bottom: clamp(target.bottom, BEAN_CAT_BOUNDS.bottomMin, BEAN_CAT_BOUNDS.bottomMax),
  };
}

export function pickBeanCatTarget(random: () => number = Math.random): BeanCatTarget {
  return clampBeanCatTarget({
    left: lerp(BEAN_CAT_BOUNDS.leftMin, BEAN_CAT_BOUNDS.leftMax, random()),
    bottom: lerp(BEAN_CAT_BOUNDS.bottomMin, BEAN_CAT_BOUNDS.bottomMax, random()),
  });
}

export function nextBeanCatDurations(random: () => number = Math.random): {
  moveMs: number;
  waitMs: number;
} {
  return {
    moveMs: jitter(BEAN_CAT_TIMING.moveMs, BEAN_CAT_TIMING.moveJitterMs, random),
    waitMs: jitter(BEAN_CAT_TIMING.waitMs, BEAN_CAT_TIMING.waitJitterMs, random),
  };
}

/** Start independent wander loops for each bean-cat element. Returns a cleanup. */
export function startBeanCatWander(elements: Iterable<HTMLElement>): () => void {
  if (typeof window === 'undefined') return () => undefined;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined;

  const controller = new AbortController();
  const { signal } = controller;

  for (const element of elements) {
    pinCurrentPlacement(element);
    schedule(
      signal,
      () => wanderStep(element, signal),
      Math.random() * BEAN_CAT_TIMING.startStaggerMs,
    );
  }

  return () => controller.abort();
}

function wanderStep(element: HTMLElement, signal: AbortSignal): void {
  if (signal.aborted) return;

  const target = pickBeanCatTarget();
  const { moveMs, waitMs } = nextBeanCatDurations();

  element.style.transition = `left ${moveMs}ms ease-in-out, bottom ${moveMs}ms ease-in-out`;
  element.style.left = `${target.left.toFixed(2)}%`;
  element.style.bottom = `${target.bottom.toFixed(2)}%`;

  schedule(signal, () => wanderStep(element, signal), moveMs + waitMs);
}

function pinCurrentPlacement(element: HTMLElement): void {
  const left = element.style.getPropertyValue('--member-left').trim();
  const bottom = element.style.getPropertyValue('--member-bottom').trim();
  if (left) element.style.left = left;
  if (bottom) element.style.bottom = bottom;
}

function schedule(signal: AbortSignal, fn: () => void, ms: number): void {
  const id = window.setTimeout(fn, Math.max(0, ms));
  const cancel = () => window.clearTimeout(id);
  if (signal.aborted) {
    cancel();
    return;
  }
  signal.addEventListener('abort', cancel, { once: true });
}

function jitter(base: number, amount: number, random: () => number): number {
  return Math.max(0, base + (random() * 2 - 1) * amount);
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
