import {
  EGG_VARIANTS,
  MEMBER_MODE,
  NICKNAME_MEMBER_MODES,
  type DevMember,
  type EggVariant,
  type MemberMode,
} from '~/lib/secret/dev-members/types';

const MEMBER_MODES = new Set<MemberMode>(Object.values(MEMBER_MODE));
const EGG_VARIANT_SET = new Set<string>(EGG_VARIANTS);
const DEV_PROFILE_URL = /^https:\/\/dev\.to\/[A-Za-z0-9](?:[A-Za-z0-9_-]*[A-Za-z0-9])?$/;

export const isMemberMode = (value: unknown): value is MemberMode =>
  typeof value === 'number' && MEMBER_MODES.has(value as MemberMode);

export const isEggVariant = (value: unknown): value is EggVariant =>
  typeof value === 'string' && EGG_VARIANT_SET.has(value);

export const isDevProfileUrl = (value: unknown): value is string =>
  typeof value === 'string' && DEV_PROFILE_URL.test(value);

export const isDevMember = (value: unknown): value is DevMember => {
  if (!value || typeof value !== 'object') return false;
  const member = value as Record<string, unknown>;
  if (
    typeof member.id !== 'string' ||
    member.id.length === 0 ||
    typeof member.name !== 'string' ||
    member.name.length === 0 ||
    !isDevProfileUrl(member.link) ||
    !isMemberMode(member.mode) ||
    typeof member.note !== 'string' ||
    member.note.length === 0
  ) {
    return false;
  }

  if (member.mode === MEMBER_MODE.EGG) {
    if (!isEggVariant(member.egg)) return false;
  } else if (member.egg !== undefined) {
    return false;
  }

  if (NICKNAME_MEMBER_MODES.has(member.mode)) {
    return typeof member.nickname === 'string' && member.nickname.length > 0;
  }

  return member.nickname === undefined;
};

export function assertValidDevMembers(raw: unknown): DevMember[] {
  if (!Array.isArray(raw)) {
    throw new Error('dev-members.json must be an array');
  }

  const members: DevMember[] = [];
  const seen = new Set<string>();

  for (const [index, entry] of raw.entries()) {
    if (!isDevMember(entry)) {
      throw new Error(`Invalid DEV member at index ${index}`);
    }
    if (seen.has(entry.id)) {
      throw new Error(`Duplicate DEV member id: ${entry.id}`);
    }
    seen.add(entry.id);
    members.push(entry);
  }

  return members;
}
