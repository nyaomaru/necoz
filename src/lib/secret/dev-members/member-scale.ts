import { MEMBER_MODE, type MemberMode } from '~/lib/secret/dev-members/types';
import { STAR_MEMBER_ID } from '~/lib/secret/dev-members/visuals';

/** Mini cats render at 70% of their native sprite size. */
export const MINI_MEMBER_SCALE = 0.7;

/** John renders at 110% of his native sprite size. */
export const JOHN_MEMBER_SCALE = 1.1;

/** Star renders at 120% of the declared sprite size. */
export const STAR_MEMBER_SCALE = 1.2;

/** Shared lounge display scale. Mini cats stay at 70%, John at 110%, Star at 120%; other modes keep the placement scale. */
export function loungeMemberScale(mode: MemberMode, placementScale = 1, memberId?: string): number {
  if (mode === MEMBER_MODE.MINI_CAT) return placementScale * MINI_MEMBER_SCALE;
  if (mode === MEMBER_MODE.JOHN) return placementScale * JOHN_MEMBER_SCALE;
  if (memberId === STAR_MEMBER_ID) return placementScale * STAR_MEMBER_SCALE;
  return placementScale;
}
