import { LOUNGE_BACK_FLOOR_BOTTOM } from '~/lib/secret/dev-members/lounge-floor';
import { getSecretAnimationSpeedMultiplier } from '~/lib/secret-focus/secret-animation-speed';

/** Chance that turning the lounge light back on reveals the portrait. */
export const LOUNGE_PORTRAIT_CHANCE = 0.1;

export const LOUNGE_PORTRAIT_HREF = 'https://github.com/nyaomaru';

export const LOUNGE_PORTRAIT_SRC_RIGHT = '/assets/icons/secrets/lounge/mystery-nyaomaru_01.png';

export const LOUNGE_PORTRAIT_SRC_LEFT = '/assets/icons/secrets/lounge/mystery-nyaomaru_02.png';

export const LOUNGE_PORTRAIT_WIDTH = 750;
export const LOUNGE_PORTRAIT_HEIGHT = 1080;

/** Back-floor walk. The sprite starts at the left edge and paces a short step. */
export const LOUNGE_PORTRAIT_WALK = {
  desktopLeft: 9.71,
  phoneLeft: 23.62,
  bottom: LOUNGE_BACK_FLOOR_BOTTOM,
  step: 4,
  moveMs: 2400,
} as const;

export type LoungePortraitDirection = 'right' | 'left';

/** True when this light-on roll should show the lounge portrait. */
export function shouldShowLoungePortrait(random: () => number = Math.random): boolean {
  return random() < LOUNGE_PORTRAIT_CHANCE;
}

export function loungePortraitStartLeft(phone: boolean): number {
  return phone ? LOUNGE_PORTRAIT_WALK.phoneLeft : LOUNGE_PORTRAIT_WALK.desktopLeft;
}

export function loungePortraitSprite(direction: LoungePortraitDirection): string {
  return direction === 'right' ? LOUNGE_PORTRAIT_SRC_RIGHT : LOUNGE_PORTRAIT_SRC_LEFT;
}

export function nextLoungePortraitLeft(
  left: number,
  direction: LoungePortraitDirection,
  startLeft: number,
): number {
  const target =
    direction === 'right' ? left + LOUNGE_PORTRAIT_WALK.step : left - LOUNGE_PORTRAIT_WALK.step;
  const min = startLeft;
  const max = startLeft + LOUNGE_PORTRAIT_WALK.step;
  return Math.min(max, Math.max(min, Number(target.toFixed(2))));
}

export function nextLoungePortraitDirection(
  direction: LoungePortraitDirection,
): LoungePortraitDirection {
  return direction === 'right' ? 'left' : 'right';
}

/** Pace the revealed portrait back and forth along the back floor. */
export function startLoungePortraitWalk(portrait: HTMLElement, phone: boolean): () => void {
  const image = portrait.querySelector('img');
  if (!image) return () => undefined;

  const startLeft = loungePortraitStartLeft(phone);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let direction: LoungePortraitDirection = 'right';
  let left = startLeft;
  let timer = 0;

  const place = (nextLeft: number, nextDirection: LoungePortraitDirection, animate: boolean) => {
    const moveDuration = LOUNGE_PORTRAIT_WALK.moveMs / getSecretAnimationSpeedMultiplier();
    portrait.style.transition = animate ? `left ${moveDuration}ms linear` : 'none';
    portrait.style.left = `${nextLeft}%`;
    image.src = loungePortraitSprite(nextDirection);
  };

  place(startLeft, 'right', false);
  if (reduceMotion) return () => undefined;

  const step = () => {
    const nextLeft = nextLoungePortraitLeft(left, direction, startLeft);
    place(nextLeft, direction, true);
    left = nextLeft;
    direction = nextLoungePortraitDirection(direction);
    timer = window.setTimeout(
      step,
      LOUNGE_PORTRAIT_WALK.moveMs / getSecretAnimationSpeedMultiplier(),
    );
  };

  timer = window.setTimeout(step, 0);
  return () => {
    window.clearTimeout(timer);
    portrait.style.transition = 'none';
  };
}
