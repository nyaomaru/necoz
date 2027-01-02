import rawMembers from '~/lib/secret/dev-members/dev-members.json';
import { placeLoungeBackRow } from '~/lib/secret/dev-members/back-row-placement';
import { placeLoungeEggs } from '~/lib/secret/dev-members/egg-placement';
import { loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';
import { loungeMemberScale } from '~/lib/secret/dev-members/member-scale';
import { placeLoungeMember } from '~/lib/secret/dev-members/placement';
import { placeLoungeSpecial } from '~/lib/secret/dev-members/special-placement';
import { MEMBER_MODE } from '~/lib/secret/dev-members/types';
import type {
  DevMember,
  LoungeMemberPlacement,
  MemberVisual,
} from '~/lib/secret/dev-members/types';
import { assertValidDevMembers } from '~/lib/secret/dev-members/validate';
import {
  BEE_MEMBER_ID,
  REPT_MEMBER_ID,
  resolveMemberVisual,
  STAR_MEMBER_ID,
} from '~/lib/secret/dev-members/visuals';

export type {
  DevMember,
  EggVariant,
  LoungeMemberPlacement,
  MemberMode,
  MemberVisual,
} from '~/lib/secret/dev-members/types';
export { EGG_VARIANTS, MEMBER_MODE, NICKNAME_MEMBER_MODES } from '~/lib/secret/dev-members/types';
export {
  resolveMemberVisual,
  pickVariantIndex,
  MEMBER_SPECIAL_CAT,
  MINI_CAT_VARIANTS,
  SPECIAL_CAT_VARIANTS,
  STAR_MEMBER_ID,
  BEE_MEMBER_ID,
  REPT_MEMBER_ID,
} from '~/lib/secret/dev-members/visuals';
export {
  JOHN_MEMBER_SCALE,
  loungeMemberScale,
  MINI_MEMBER_SCALE,
} from '~/lib/secret/dev-members/member-scale';
export { placeLoungeMember } from '~/lib/secret/dev-members/placement';
export {
  placeLoungeSpecial,
  specialSpawnSpan,
  SPECIAL_PLACE_BOUNDS,
} from '~/lib/secret/dev-members/special-placement';
export { placeLoungeEggs, placeLoungeEgg, EGG_FLOOR } from '~/lib/secret/dev-members/egg-placement';
export { placeLoungeJohn, JOHN_PLACE_BOUNDS } from '~/lib/secret/dev-members/john-placement';
export { placeLoungeStar, STAR_PLACE_BOUNDS } from '~/lib/secret/dev-members/star-placement';
export {
  placeLoungeBee,
  placeLoungeBeeClearOf,
  loungeBackSpritesOverlap,
  BEE_PLACE_BOUNDS,
  LOUNGE_BACK_PHONE_WIDTH,
} from '~/lib/secret/dev-members/bee-placement';
export {
  placeLoungeBackRow,
  loungeBackRowScale,
  LOUNGE_BACK_DESKTOP_WIDTH,
  LOUNGE_BACK_ROW,
  LOUNGE_BACK_ROW_KEYS,
  LOUNGE_BACK_ROW_SCALE,
} from '~/lib/secret/dev-members/back-row-placement';
export { visibleMemberNickname } from '~/lib/secret/dev-members/member-label';
export { loungeFloorZIndex, LOUNGE_FLOOR_DEPTH } from '~/lib/secret/dev-members/lounge-floor';
export {
  BEAN_CAT_BOUNDS,
  BEAN_CAT_TIMING,
  beanCatZIndex,
  startBeanCatWander,
} from '~/lib/secret/dev-members/bean-cat-wander';
export {
  MINI_CAT_TIMING,
  SPECIAL_CAT_TIMING,
  SPECIAL_CAT_WANDER_BOUNDS,
  startSpecialCatWander,
  specialCatFacing,
} from '~/lib/secret/dev-members/special-cat-wander';
export {
  LOUNGE_CAT_START_WINDOW_MS,
  randomWanderStartDelays,
} from '~/lib/secret/dev-members/wander-start';
export {
  assertValidDevMembers,
  isDevMember,
  isDevProfileUrl,
  isEggVariant,
  isMemberMode,
} from '~/lib/secret/dev-members/validate';

const members = assertValidDevMembers(rawMembers);
const membersById = new Map(members.map((member) => [member.id, member]));

export type LoungeDevMember = DevMember & {
  visual: MemberVisual;
  placement: LoungeMemberPlacement;
};

export function getDevMembers(): readonly DevMember[] {
  return members;
}

export function getDevMemberById(id: string): DevMember | undefined {
  return membersById.get(id);
}

/** Members that currently have a Mode → visual mapping (placed in the lounge). */
export function getLoungeDevMembers(): readonly LoungeDevMember[] {
  const visualMembers = members.filter((member) => resolveMemberVisual(member));
  const eggIds = visualMembers
    .filter((member) => member.mode === MEMBER_MODE.EGG)
    .map((member) => member.id);
  const eggPlacements = placeLoungeEggs(eggIds);
  const eggPlacementById = new Map(eggIds.map((id, index) => [id, eggPlacements[index]!]));
  const backRow = placeLoungeBackRow(() => 0.5);

  const placed: LoungeDevMember[] = [];

  for (const member of visualMembers) {
    const visual = resolveMemberVisual(member);
    if (!visual) continue;

    const placement =
      member.mode === MEMBER_MODE.EGG
        ? (eggPlacementById.get(member.id) ?? { left: '50%', bottom: 8 })
        : member.mode === MEMBER_MODE.JOHN
          ? { ...backRow.john, left: '14.5%' }
          : member.id === STAR_MEMBER_ID
            ? {
                ...backRow.star,
                left: '32%',
                bottom: backRow.star.bottom - 1,
                zIndex: loungeFloorZIndex(backRow.star.bottom - 1),
              }
            : member.id === BEE_MEMBER_ID
              ? { ...backRow.bee, left: '47%', scale: (backRow.bee.scale ?? 1) * 0.9 }
              : member.id === REPT_MEMBER_ID
                ? {
                    ...backRow.rept,
                    left: '55.8%',
                    scale: (backRow.rept.scale ?? 1) * 0.9 * 1.2,
                  }
                : member.mode === MEMBER_MODE.MINI_CAT || member.mode === MEMBER_MODE.SPECIAL_CAT
                  ? placeLoungeSpecial(visual.width * loungeMemberScale(member.mode))
                  : placeLoungeMember();

    placed.push({
      ...member,
      visual,
      placement,
    });
  }

  return placed;
}
