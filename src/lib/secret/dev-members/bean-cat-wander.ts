import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import { wanderStartDelaysFor } from '~/lib/secret/dev-members/wander-start';
import { getSecretAnimationSpeedMultiplier } from '~/lib/secret-focus/secret-animation-speed';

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
  /** Fallback window when bean cats start without a shared lounge schedule. */
  startStaggerMs: 9000,
} as const;

export type BeanCatTarget = {
  left: number;
  bottom: number;
};

export function isInsideBeanCatBounds(target: BeanCatTarget): boolean {
  return (
    target.left >= BEAN_CAT_BOUNDS.leftMin &&
    target.left <= BEAN_CAT_BOUNDS.leftMax &&
    target.bottom >= BEAN_CAT_BOUNDS.bottomMin &&
    target.bottom <= BEAN_CAT_BOUNDS.bottomMax
  );
}

export function clampBeanCatTarget(target: BeanCatTarget): BeanCatTarget {
  return {
    left: clamp(target.left, BEAN_CAT_BOUNDS.leftMin, BEAN_CAT_BOUNDS.leftMax),
    bottom: clamp(target.bottom, BEAN_CAT_BOUNDS.bottomMin, BEAN_CAT_BOUNDS.bottomMax),
  };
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
  const origin = clampBeanCatTarget(current);

  for (let attempt = 0; attempt < 16; attempt += 1) {
    const angle = random() * Math.PI * 2;
    const candidate = {
      left: origin.left + Math.cos(angle) * BEAN_CAT_STEP_PERCENT,
      bottom: origin.bottom + Math.sin(angle) * BEAN_CAT_STEP_PERCENT,
    };
    if (isInsideBeanCatBounds(candidate)) return candidate;
  }

  return stepTowardCenter(origin);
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
  const left =
    parsePercent(element.style.left) ??
    parsePercent(element.style.getPropertyValue('--member-left')) ??
    (BEAN_CAT_BOUNDS.leftMin + BEAN_CAT_BOUNDS.leftMax) / 2;
  const bottom =
    parsePercent(element.style.bottom) ??
    parsePercent(element.style.getPropertyValue('--member-bottom')) ??
    (BEAN_CAT_BOUNDS.bottomMin + BEAN_CAT_BOUNDS.bottomMax) / 2;

  return clampBeanCatTarget({ left, bottom });
}

/** Start independent wander loops for each bean-cat element. Returns a cleanup. */
export function startBeanCatWander(
  elements: Iterable<HTMLElement>,
  startDelays?: readonly number[],
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined;

  const controller = new AbortController();
  const { signal } = controller;
  const cats = Array.from(elements);
  const delays = wanderStartDelaysFor(cats.length, BEAN_CAT_TIMING.startStaggerMs, startDelays);

  cats.forEach((element, index) => {
    pinCurrentPlacement(element);
    schedule(
      signal,
      () => wanderStep(element, signal),
      (delays[index] ?? 0) / getSecretAnimationSpeedMultiplier(),
    );
  });

  return () => controller.abort();
}

function wanderStep(element: HTMLElement, signal: AbortSignal): void {
  if (signal.aborted) return;

  const current = readBeanCatPosition(element);
  const target = nextBeanCatStep(current);
  const speedMultiplier = getSecretAnimationSpeedMultiplier();
  const durations = nextBeanCatDurations();
  const moveMs = durations.moveMs / speedMultiplier;
  const waitMs = durations.waitMs / speedMultiplier;

  // While walking, use the front-most point of the hop so overlaps read correctly mid-move.
  applyBeanCatPose(element, target, Math.min(current.bottom, target.bottom));
  element.style.transition = `left ${moveMs}ms cubic-bezier(0.4, 0.05, 0.6, 0.95), bottom ${moveMs}ms cubic-bezier(0.4, 0.05, 0.6, 0.95)`;

  schedule(
    signal,
    () => {
      element.style.zIndex = String(beanCatZIndex(target.bottom));
    },
    moveMs,
  );
  schedule(signal, () => wanderStep(element, signal), moveMs + waitMs);
}

function pinCurrentPlacement(element: HTMLElement): void {
  const position = readBeanCatPosition(element);
  applyBeanCatPose(element, position, position.bottom);
}

function applyBeanCatPose(element: HTMLElement, target: BeanCatTarget, depthBottom: number): void {
  element.style.left = `${target.left.toFixed(2)}%`;
  element.style.bottom = `${target.bottom.toFixed(2)}%`;
  element.style.zIndex = String(beanCatZIndex(depthBottom));
}

function stepTowardCenter(origin: BeanCatTarget): BeanCatTarget {
  const center = {
    left: (BEAN_CAT_BOUNDS.leftMin + BEAN_CAT_BOUNDS.leftMax) / 2,
    bottom: (BEAN_CAT_BOUNDS.bottomMin + BEAN_CAT_BOUNDS.bottomMax) / 2,
  };
  const dx = center.left - origin.left;
  const dy = center.bottom - origin.bottom;
  const length = Math.hypot(dx, dy) || 1;

  return clampBeanCatTarget({
    left: origin.left + (dx / length) * BEAN_CAT_STEP_PERCENT,
    bottom: origin.bottom + (dy / length) * BEAN_CAT_STEP_PERCENT,
  });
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
