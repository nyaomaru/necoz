import rawMembers from '~/lib/secret/dev-members/dev-members.json';
import { placeLoungeEggs } from '~/lib/secret/dev-members/egg-placement';
import { placeLoungeJohn } from '~/lib/secret/dev-members/john-placement';
import { placeLoungeMember } from '~/lib/secret/dev-members/placement';
import type {
  DevMember,
  LoungeMemberPlacement,
  MemberVisual,
} from '~/lib/secret/dev-members/types';
import { assertValidDevMembers } from '~/lib/secret/dev-members/validate';
import { resolveMemberVisual } from '~/lib/secret/dev-members/visuals';

export type {
  DevMember,
  EggVariant,
  LoungeMemberPlacement,
  MemberMode,
  MemberVisual,
} from '~/lib/secret/dev-members/types';
export { EGG_VARIANTS } from '~/lib/secret/dev-members/types';
export { resolveMemberVisual, pickVariantIndex } from '~/lib/secret/dev-members/visuals';
export { placeLoungeMember } from '~/lib/secret/dev-members/placement';
export { placeLoungeEggs, placeLoungeEgg, EGG_FLOOR } from '~/lib/secret/dev-members/egg-placement';
export { placeLoungeJohn, JOHN_FLOOR } from '~/lib/secret/dev-members/john-placement';
export { visibleMemberNickname } from '~/lib/secret/dev-members/member-label';
export { loungeFloorZIndex, LOUNGE_FLOOR_DEPTH } from '~/lib/secret/dev-members/lounge-floor';
export {
  BEAN_CAT_BOUNDS,
  BEAN_CAT_TIMING,
  JOHN_BOUNDS,
  JOHN_TIMING,
  beanCatZIndex,
  startBeanCatWander,
  startJohnWander,
} from '~/lib/secret/dev-members/bean-cat-wander';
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
  const eggIds = visualMembers.filter((member) => member.mode === 1).map((member) => member.id);
  const eggPlacements = placeLoungeEggs(eggIds);
  const eggPlacementById = new Map(eggIds.map((id, index) => [id, eggPlacements[index]!]));

  const placed: LoungeDevMember[] = [];
  let beanIndex = 0;

  for (const member of visualMembers) {
    const visual = resolveMemberVisual(member);
    if (!visual) continue;

    const placement =
      member.mode === 1
        ? (eggPlacementById.get(member.id) ?? { left: '50%', bottom: 8 })
        : member.mode === 6
          ? placeLoungeJohn()
          : placeLoungeMember(member.id, beanIndex++);

    placed.push({
      ...member,
      visual,
      placement,
    });
  }

  return placed;
}
