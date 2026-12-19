import { describe, expect, it } from 'vitest';

import {
  LOUNGE_PORTRAIT_CHANCE,
  LOUNGE_PORTRAIT_HREF,
  LOUNGE_PORTRAIT_SRC_LEFT,
  LOUNGE_PORTRAIT_SRC_RIGHT,
  LOUNGE_PORTRAIT_WALK,
  loungePortraitSprite,
  loungePortraitStartLeft,
  nextLoungePortraitDirection,
  nextLoungePortraitLeft,
  shouldShowLoungePortrait,
} from '~/lib/secret/lounge-portrait';

describe('lounge portrait light roll', () => {
  it('shows the portrait only under a 1/10 roll', () => {
    expect(LOUNGE_PORTRAIT_CHANCE).toBe(0.1);
    expect(shouldShowLoungePortrait(() => 0)).toBe(true);
    expect(shouldShowLoungePortrait(() => 0.099)).toBe(true);
    expect(shouldShowLoungePortrait(() => 0.1)).toBe(false);
    expect(shouldShowLoungePortrait(() => 0.9)).toBe(false);
  });

  it('links the portrait to nyaomaru on GitHub', () => {
    expect(LOUNGE_PORTRAIT_HREF).toBe('https://github.com/nyaomaru');
  });

  it('starts at the left edge of the back floor and paces with the walk sprites', () => {
    expect(LOUNGE_PORTRAIT_SRC_RIGHT).toBe('/assets/icons/secrets/lounge/mystery-nyaomaru_01.png');
    expect(LOUNGE_PORTRAIT_SRC_LEFT).toBe('/assets/icons/secrets/lounge/mystery-nyaomaru_02.png');
    expect(loungePortraitStartLeft(false)).toBe(LOUNGE_PORTRAIT_WALK.desktopLeft);
    expect(loungePortraitStartLeft(true)).toBe(LOUNGE_PORTRAIT_WALK.phoneLeft);
    expect(LOUNGE_PORTRAIT_WALK.bottom).toBe(27.2);
    expect(loungePortraitSprite('right')).toBe(LOUNGE_PORTRAIT_SRC_RIGHT);
    expect(loungePortraitSprite('left')).toBe(LOUNGE_PORTRAIT_SRC_LEFT);

    const start = loungePortraitStartLeft(false);
    const right = nextLoungePortraitLeft(start, 'right', start);
    expect(right).toBe(start + LOUNGE_PORTRAIT_WALK.step);
    expect(nextLoungePortraitDirection('right')).toBe('left');
    expect(nextLoungePortraitLeft(right, 'left', start)).toBe(start);
    expect(nextLoungePortraitDirection('left')).toBe('right');
  });
});
