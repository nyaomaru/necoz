import rawMembers from '~/lib/secret/dev-members/dev-members.json';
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
  LoungeMemberPlacement,
  MemberMode,
  MemberVisual,
} from '~/lib/secret/dev-members/types';
export { resolveMemberVisual, pickVariantIndex } from '~/lib/secret/dev-members/visuals';
export { placeLoungeMember } from '~/lib/secret/dev-members/placement';
export {
  BEAN_CAT_BOUNDS,
  BEAN_CAT_TIMING,
  beanCatZIndex,
  startBeanCatWander,
} from '~/lib/secret/dev-members/bean-cat-wander';
export {
  assertValidDevMembers,
  isDevMember,
  isDevProfileUrl,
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
  const placed: LoungeDevMember[] = [];
  let beanIndex = 0;

  for (const member of members) {
    const visual = resolveMemberVisual(member);
    if (!visual) continue;

    // Mode 1 eggs use a CSS cluster in the lounge; keep a stub placement for typing.
    const placement =
      member.mode === 1 ? { left: '0%', bottom: 0 } : placeLoungeMember(member.id, beanIndex++);

    placed.push({
      ...member,
      visual,
      placement,
    });
  }

  return placed;
}
