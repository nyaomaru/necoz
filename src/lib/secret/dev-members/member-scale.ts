import { MEMBER_MODE, type MemberMode } from '~/lib/secret/dev-members/types';

/** Mini cats render at 70% of their native sprite size. */
export const MINI_MEMBER_SCALE = 0.7;

/** Shared lounge display scale. Mini cats stay at 70%; other modes keep the placement scale. */
export function loungeMemberScale(mode: MemberMode, placementScale = 1): number {
  return mode === MEMBER_MODE.MINI_CAT ? placementScale * MINI_MEMBER_SCALE : placementScale;
}
