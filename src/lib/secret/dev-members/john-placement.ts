import { BEAN_CAT_BOUNDS } from '~/lib/secret/dev-members/bean-cat-wander';
import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import type { LoungeMemberPlacement } from '~/lib/secret/dev-members/types';

/** Stationary mode-6 John on the lounge floor — front-center welcome spot. */
export const JOHN_FLOOR = {
  left: 42,
  bottom: 7,
} as const;

export function placeLoungeJohn(): LoungeMemberPlacement {
  return {
    left: `${JOHN_FLOOR.left.toFixed(2)}%`,
    bottom: JOHN_FLOOR.bottom,
    scale: 1,
    // Stay clickable when wandering bean-cats overlap the welcome sprite.
    zIndex: Math.max(
      loungeFloorZIndex(JOHN_FLOOR.bottom),
      loungeFloorZIndex(BEAN_CAT_BOUNDS.bottomMin) + 1,
    ),
  };
}
