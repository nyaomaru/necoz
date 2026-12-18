import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';

/** Floor area bean-cats may wander within (percent of the lounge scene). */
export const BEAN_CAT_BOUNDS = {
  leftMin: 4,
  leftMax: 72,
  bottomMin: 5,
  bottomMax: 40,
} as const;

/** Fixed walk step (% of the scene). Direction is chosen at random. */
export const BEAN_CAT_STEP_PERCENT = 1.5;

/** Slow walk around 5s, then idle around 3s — ranges are per-cat / per-step random. */
export const BEAN_CAT_TIMING = {
  moveMsMin: 4000,
  moveMsMax: 6500,
  waitMsMin: 2000,
  waitMsMax: 4500,
  /** Spread first steps across roughly one full walk+idle cycle. */
  startStaggerMs: 9000,
} as const;

/** Open floor John may wander, left of the egg flock and inset for his wider sprite. */
export const JOHN_BOUNDS = {
  leftMin: 8,
  leftMax: 58,
  bottomMin: 5,
  bottomMax: 24,
} as const;

/** Larger hop than bean-cats so John covers more of the floor each walk. */
export const JOHN_STEP_PERCENT = 6;

/** John walks for 3s, then stands still for 5s. */
export const JOHN_TIMING = {
  moveMs: 3000,
  waitMs: 5000,
  startDelayMs: 1200,
} as const;

export type BeanCatTarget = {
  left: number;
  bottom: number;
};

type FloorBounds = {
  leftMin: number;
  leftMax: number;
  bottomMin: number;
  bottomMax: number;
};

type FloorWanderProfile = {
  bounds: FloorBounds;
  stepPercent: number;
  nextDurations: (random?: () => number) => { moveMs: number; waitMs: number };
  nextStartDelayMs: (random?: () => number) => number;
};

const BEAN_CAT_PROFILE: FloorWanderProfile = {
  bounds: BEAN_CAT_BOUNDS,
  stepPercent: BEAN_CAT_STEP_PERCENT,
  nextDurations: nextBeanCatDurations,
  nextStartDelayMs: (random = Math.random) => random() * BEAN_CAT_TIMING.startStaggerMs,
};

const JOHN_PROFILE: FloorWanderProfile = {
  bounds: JOHN_BOUNDS,
  stepPercent: JOHN_STEP_PERCENT,
  nextDurations: () => ({ moveMs: JOHN_TIMING.moveMs, waitMs: JOHN_TIMING.waitMs }),
  nextStartDelayMs: () => JOHN_TIMING.startDelayMs,
};

export function isInsideBeanCatBounds(target: BeanCatTarget): boolean {
  return isInsideBounds(target, BEAN_CAT_BOUNDS);
}

export function isInsideJohnBounds(target: BeanCatTarget): boolean {
  return isInsideBounds(target, JOHN_BOUNDS);
}

export function clampBeanCatTarget(target: BeanCatTarget): BeanCatTarget {
  return clampTarget(target, BEAN_CAT_BOUNDS);
}

export function clampJohnTarget(target: BeanCatTarget): BeanCatTarget {
  return clampTarget(target, JOHN_BOUNDS);
}

/** Depth sort shared with eggs — lower on the floor paints in front. */
export function beanCatZIndex(bottom: number): number {
  return loungeFloorZIndex(bottom);
}

/** Next hop: fixed distance, random direction, always stays inside the room. */
export function nextBeanCatStep(
  current: BeanCatTarget,
  random: () => number = Math.random,
): BeanCatTarget {
  return nextFloorStep(current, BEAN_CAT_BOUNDS, BEAN_CAT_STEP_PERCENT, random);
}

export function nextJohnStep(
  current: BeanCatTarget,
  random: () => number = Math.random,
): BeanCatTarget {
  return nextFloorStep(current, JOHN_BOUNDS, JOHN_STEP_PERCENT, random);
}

export function nextBeanCatDurations(random: () => number = Math.random): {
  moveMs: number;
  waitMs: number;
} {
  return {
    moveMs: lerp(BEAN_CAT_TIMING.moveMsMin, BEAN_CAT_TIMING.moveMsMax, random()),
    waitMs: lerp(BEAN_CAT_TIMING.waitMsMin, BEAN_CAT_TIMING.waitMsMax, random()),
  };
}

export function readBeanCatPosition(element: HTMLElement): BeanCatTarget {
  return readFloorPosition(element, BEAN_CAT_BOUNDS);
}

export function readJohnPosition(element: HTMLElement): BeanCatTarget {
  return readFloorPosition(element, JOHN_BOUNDS);
}

/** Start independent wander loops for each bean-cat element. Returns a cleanup. */
export function startBeanCatWander(elements: Iterable<HTMLElement>): () => void {
  return startFloorWander(elements, BEAN_CAT_PROFILE);
}

/** Start John's slower walk / longer idle loop. Returns a cleanup. */
export function startJohnWander(elements: Iterable<HTMLElement>): () => void {
  return startFloorWander(elements, JOHN_PROFILE);
}

function startFloorWander(
  elements: Iterable<HTMLElement>,
  profile: FloorWanderProfile,
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined;

  const controller = new AbortController();
  const { signal } = controller;

  for (const element of elements) {
    pinCurrentPlacement(element, profile.bounds);
    schedule(signal, () => wanderStep(element, signal, profile), profile.nextStartDelayMs());
  }

  return () => controller.abort();
}

function wanderStep(element: HTMLElement, signal: AbortSignal, profile: FloorWanderProfile): void {
  if (signal.aborted) return;

  const current = readFloorPosition(element, profile.bounds);
  const target = nextFloorStep(current, profile.bounds, profile.stepPercent);
  const { moveMs, waitMs } = profile.nextDurations();

  // While walking, use the front-most point of the hop so overlaps read correctly mid-move.
  applyFloorPose(element, target, Math.min(current.bottom, target.bottom));
  element.style.transition = `left ${moveMs}ms cubic-bezier(0.4, 0.05, 0.6, 0.95), bottom ${moveMs}ms cubic-bezier(0.4, 0.05, 0.6, 0.95)`;

  schedule(
    signal,
    () => {
      element.style.zIndex = String(beanCatZIndex(target.bottom));
    },
    moveMs,
  );
  schedule(signal, () => wanderStep(element, signal, profile), moveMs + waitMs);
}

function pinCurrentPlacement(element: HTMLElement, bounds: FloorBounds): void {
  const position = readFloorPosition(element, bounds);
  applyFloorPose(element, position, position.bottom);
}

function applyFloorPose(element: HTMLElement, target: BeanCatTarget, depthBottom: number): void {
  element.style.left = `${target.left.toFixed(2)}%`;
  element.style.bottom = `${target.bottom.toFixed(2)}%`;
  element.style.zIndex = String(beanCatZIndex(depthBottom));
}

function nextFloorStep(
  current: BeanCatTarget,
  bounds: FloorBounds,
  stepPercent: number,
  random: () => number = Math.random,
): BeanCatTarget {
  const origin = clampTarget(current, bounds);

  for (let attempt = 0; attempt < 16; attempt += 1) {
    const angle = random() * Math.PI * 2;
    const candidate = {
      left: origin.left + Math.cos(angle) * stepPercent,
      bottom: origin.bottom + Math.sin(angle) * stepPercent,
    };
    if (isInsideBounds(candidate, bounds)) return candidate;
  }

  return stepTowardCenter(origin, bounds, stepPercent);
}

function readFloorPosition(element: HTMLElement, bounds: FloorBounds): BeanCatTarget {
  const left =
    parsePercent(element.style.left) ??
    parsePercent(element.style.getPropertyValue('--member-left')) ??
    (bounds.leftMin + bounds.leftMax) / 2;
  const bottom =
    parsePercent(element.style.bottom) ??
    parsePercent(element.style.getPropertyValue('--member-bottom')) ??
    (bounds.bottomMin + bounds.bottomMax) / 2;

  return clampTarget({ left, bottom }, bounds);
}

function isInsideBounds(target: BeanCatTarget, bounds: FloorBounds): boolean {
  return (
    target.left >= bounds.leftMin &&
    target.left <= bounds.leftMax &&
    target.bottom >= bounds.bottomMin &&
    target.bottom <= bounds.bottomMax
  );
}

function clampTarget(target: BeanCatTarget, bounds: FloorBounds): BeanCatTarget {
  return {
    left: clamp(target.left, bounds.leftMin, bounds.leftMax),
    bottom: clamp(target.bottom, bounds.bottomMin, bounds.bottomMax),
  };
}

function stepTowardCenter(
  origin: BeanCatTarget,
  bounds: FloorBounds,
  stepPercent: number,
): BeanCatTarget {
  const center = {
    left: (bounds.leftMin + bounds.leftMax) / 2,
    bottom: (bounds.bottomMin + bounds.bottomMax) / 2,
  };
  const dx = center.left - origin.left;
  const dy = center.bottom - origin.bottom;
  const length = Math.hypot(dx, dy) || 1;

  return clampTarget(
    {
      left: origin.left + (dx / length) * stepPercent,
      bottom: origin.bottom + (dy / length) * stepPercent,
    },
    bounds,
  );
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

function parsePercent(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed.endsWith('%')) return undefined;
  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
