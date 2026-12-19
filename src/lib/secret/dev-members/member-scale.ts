import { MEMBER_MODE, type MemberMode } from '~/lib/secret/dev-members/types';

/** Mini cats render at 70% of their native sprite size. */
export const MINI_MEMBER_SCALE = 0.7;

/** John renders at 110% of his native sprite size. */
export const JOHN_MEMBER_SCALE = 1.1;

/** Shared lounge display scale. Mini cats stay at 70%, John at 110%; other modes keep the placement scale. */
export function loungeMemberScale(mode: MemberMode, placementScale = 1): number {
  if (mode === MEMBER_MODE.MINI_CAT) return placementScale * MINI_MEMBER_SCALE;
  if (mode === MEMBER_MODE.JOHN) return placementScale * JOHN_MEMBER_SCALE;
  return placementScale;
}
