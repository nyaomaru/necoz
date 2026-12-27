import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import { MINI_MEMBER_SCALE } from '~/lib/secret/dev-members/member-scale';
import { SPECIAL_PLACE_BOUNDS, specialSpawnSpan } from '~/lib/secret/dev-members/special-placement';
import { MEMBER_MODE, type MemberMode } from '~/lib/secret/dev-members/types';
import { wanderStartDelaysFor } from '~/lib/secret/dev-members/wander-start';
import { getSecretAnimationSpeedMultiplier } from '~/lib/secret-focus/secret-animation-speed';

const PHONE_SCENE_WIDTH = 4615;

/** Floor band mini and special cats may wander within (percent of the lounge scene). */
export const SPECIAL_CAT_WANDER_BOUNDS = {
  bottomMin: SPECIAL_PLACE_BOUNDS.bottomMin,
  bottomMax: SPECIAL_PLACE_BOUNDS.bottomMax,
} as const;

/** Bean-cat hop length, used as the baseline for the larger special-cat steps. */
const BASE_CAT_STEP_PERCENT = 1.5;

/** Mode 3 hop is half of the earlier 3x walk step. */
export const MINI_CAT_STEP_PERCENT = BASE_CAT_STEP_PERCENT * 1.5;

/** Mode 4 hop is half of the earlier 5x walk step. */
export const SPECIAL_CAT_STEP_PERCENT = BASE_CAT_STEP_PERCENT * 2.5;

export function specialCatStepPercent(mode: number): number {
  return mode === MEMBER_MODE.MINI_CAT ? MINI_CAT_STEP_PERCENT : SPECIAL_CAT_STEP_PERCENT;
}

/** Mode 3: about 3s walking, then about 3s idle. */
export const MINI_CAT_TIMING = {
  moveMsMin: 2700,
  moveMsMax: 3300,
  waitMsMin: 2700,
  waitMsMax: 3300,
  /** Fallback window when mini cats start without a shared lounge schedule. */
  startStaggerMs: 6000,
} as const;

/** Mode 4: about 5s walking, then about 3s idle. */
export const SPECIAL_CAT_TIMING = {
  moveMsMin: 4700,
  moveMsMax: 5300,
  waitMsMin: 2700,
  waitMsMax: 3300,
  /** Fallback window when special cats start without a shared lounge schedule. */
  startStaggerMs: 8000,
} as const;

export type SpecialCatTarget = {
  left: number;
  bottom: number;
};

export type SpecialCatTiming = {
  moveMsMin: number;
  moveMsMax: number;
  waitMsMin: number;
  waitMsMax: number;
  startStaggerMs: number;
};

export function specialCatTiming(mode: number): SpecialCatTiming {
  return mode === MEMBER_MODE.MINI_CAT ? MINI_CAT_TIMING : SPECIAL_CAT_TIMING;
}

/** Displayed sprite width as a percent of the phone lounge scene. */
export function specialDisplayedWidthPct(nativeWidth: number, mode: number): number {
  const scale = mode === MEMBER_MODE.MINI_CAT ? MINI_MEMBER_SCALE : 1;
  const width = Number.isFinite(nativeWidth) && nativeWidth > 0 ? nativeWidth : 585;
  return ((width * scale) / PHONE_SCENE_WIDTH) * 100;
}

export function isInsideSpecialCatBounds(target: SpecialCatTarget, widthPct: number): boolean {
  if (
    target.bottom < SPECIAL_CAT_WANDER_BOUNDS.bottomMin ||
    target.bottom > SPECIAL_CAT_WANDER_BOUNDS.bottomMax
  ) {
    return false;
  }

  const span = specialSpawnSpan(target.bottom, widthPct);
  return target.left >= span.leftMin && target.left <= span.leftMax;
}

export function clampSpecialCatTarget(
  target: SpecialCatTarget,
  widthPct: number,
): SpecialCatTarget {
  const bottom = clamp(
    target.bottom,
    SPECIAL_CAT_WANDER_BOUNDS.bottomMin,
    SPECIAL_CAT_WANDER_BOUNDS.bottomMax,
  );
  const span = specialSpawnSpan(bottom, widthPct);

  return {
    left: clamp(target.left, span.leftMin, span.leftMax),
    bottom,
  };
}

/** Current sprites face right. Walking left uses the flipped sprite until the cat turns. */
export function specialCatFacing(
  currentLeft: number,
  targetLeft: number,
): 'left' | 'right' | undefined {
  if (targetLeft < currentLeft) return 'left';
  if (targetLeft > currentLeft) return 'right';
  return undefined;
}

/** Next hop: fixed horizontal step, random left or right, same floor depth. */
export function nextSpecialCatStep(
  current: SpecialCatTarget,
  widthPct: number,
  mode: number,
  random: () => number = Math.random,
): SpecialCatTarget {
  const origin = clampSpecialCatTarget(current, widthPct);
  const step = specialCatStepPercent(mode);
  const span = specialSpawnSpan(origin.bottom, widthPct);
  const preferRight = random() >= 0.5;
  const directions = preferRight ? [1, -1] : [-1, 1];

  for (const direction of directions) {
    const candidate = {
      left: origin.left + direction * step,
      bottom: origin.bottom,
    };
    if (isInsideSpecialCatBounds(candidate, widthPct)) return candidate;
  }

  const direction = span.leftMax - origin.left >= origin.left - span.leftMin ? 1 : -1;
  return {
    left: clamp(origin.left + direction * step, span.leftMin, span.leftMax),
    bottom: origin.bottom,
  };
}

export function nextSpecialCatDurations(
  mode: number,
  random: () => number = Math.random,
): {
  moveMs: number;
  waitMs: number;
} {
  const timing = specialCatTiming(mode);
  return {
    moveMs: lerp(timing.moveMsMin, timing.moveMsMax, random()),
    waitMs: lerp(timing.waitMsMin, timing.waitMsMax, random()),
  };
}

export function readSpecialCatPosition(element: HTMLElement, widthPct: number): SpecialCatTarget {
  const fallbackBottom =
    (SPECIAL_CAT_WANDER_BOUNDS.bottomMin + SPECIAL_CAT_WANDER_BOUNDS.bottomMax) / 2;
  const fallbackSpan = specialSpawnSpan(fallbackBottom, widthPct);
  const left =
    parsePercent(element.style.left) ??
    parsePercent(element.style.getPropertyValue('--member-left')) ??
    (fallbackSpan.leftMin + fallbackSpan.leftMax) / 2;
  const bottom =
    parsePercent(element.style.bottom) ??
    parsePercent(element.style.getPropertyValue('--member-bottom')) ??
    fallbackBottom;

  return clampSpecialCatTarget({ left, bottom }, widthPct);
}

/** Start independent wander loops for each mini or special cat. Returns a cleanup. */
export function startSpecialCatWander(
  elements: Iterable<HTMLElement>,
  startDelays?: readonly number[],
): () => void {
  if (typeof window === 'undefined') return () => undefined;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined;

  const controller = new AbortController();
  const { signal } = controller;
  const cats = Array.from(elements);
  const delays = startDelaysForSpecialCats(cats, startDelays);

  cats.forEach((element, index) => {
    const mode = readMemberMode(element);
    const widthPct = specialDisplayedWidthPct(Number(element.dataset.memberWidth), mode);
    pinCurrentPlacement(element, widthPct);
    schedule(
      signal,
      () => wanderStep(element, mode, widthPct, signal),
      (delays[index] ?? 0) / getSecretAnimationSpeedMultiplier(),
    );
  });

  return () => controller.abort();
}

function startDelaysForSpecialCats(
  cats: HTMLElement[],
  startDelays: readonly number[] | undefined,
): number[] {
  if (startDelays && startDelays.length === cats.length) return [...startDelays];

  // Mixed mode 3/4 groups share the longer special window so fallback starts still spread.
  const windowMs = cats.some((element) => readMemberMode(element) === MEMBER_MODE.SPECIAL_CAT)
    ? SPECIAL_CAT_TIMING.startStaggerMs
    : MINI_CAT_TIMING.startStaggerMs;
  return wanderStartDelaysFor(cats.length, windowMs, undefined);
}

function wanderStep(
  element: HTMLElement,
  mode: MemberMode,
  widthPct: number,
  signal: AbortSignal,
): void {
  if (signal.aborted) return;

  const current = readSpecialCatPosition(element, widthPct);
  const target = nextSpecialCatStep(current, widthPct, mode);
  const speedMultiplier = getSecretAnimationSpeedMultiplier();
  const durations = nextSpecialCatDurations(mode);
  const moveMs = durations.moveMs / speedMultiplier;
  const waitMs = durations.waitMs / speedMultiplier;

  const facing = specialCatFacing(current.left, target.left);
  if (facing) element.dataset.facing = facing;
  applySpecialCatPose(element, target, target.bottom);
  element.style.transition = `left ${moveMs}ms cubic-bezier(0.4, 0.05, 0.6, 0.95)`;

  schedule(signal, () => wanderStep(element, mode, widthPct, signal), moveMs + waitMs);
}

function pinCurrentPlacement(element: HTMLElement, widthPct: number): void {
  const position = readSpecialCatPosition(element, widthPct);
  applySpecialCatPose(element, position, position.bottom);
}

function applySpecialCatPose(
  element: HTMLElement,
  target: SpecialCatTarget,
  depthBottom: number,
): void {
  element.style.left = `${target.left.toFixed(2)}%`;
  element.style.bottom = `${target.bottom.toFixed(2)}%`;
  element.style.zIndex = String(loungeFloorZIndex(depthBottom));
}

function readMemberMode(element: HTMLElement): MemberMode {
  const mode = Number(element.dataset.memberMode);
  return mode === MEMBER_MODE.MINI_CAT ? MEMBER_MODE.MINI_CAT : MEMBER_MODE.SPECIAL_CAT;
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
