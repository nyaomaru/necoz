import {
  and,
  define,
  isArray,
  isString,
  oneOfValues,
  optional,
  optionalKey,
  predicateToRefine,
  struct,
} from 'is-kit';

import {
  EGG_VARIANTS,
  MEMBER_MODE,
  NICKNAME_MEMBER_MODES,
  type DevMember,
} from '~/lib/secret/dev-members/types';

const DEV_PROFILE_URL = /^https:\/\/dev\.to\/[A-Za-z0-9](?:[A-Za-z0-9_-]*[A-Za-z0-9])?$/;

const isNonEmptyString = and(
  isString,
  predicateToRefine<string>((value) => value.length > 0),
);

export const isMemberMode = oneOfValues(
  MEMBER_MODE.EGG,
  MEMBER_MODE.BEAN_CAT,
  MEMBER_MODE.MINI_CAT,
  MEMBER_MODE.SPECIAL_CAT,
  MEMBER_MODE.NAMED,
  MEMBER_MODE.JOHN,
);

export const isEggVariant = oneOfValues(EGG_VARIANTS);

export const isDevProfileUrl = define<string>(
  (value) => isString(value) && DEV_PROFILE_URL.test(value),
);

const isDevMemberShape = struct({
  id: isNonEmptyString,
  name: isNonEmptyString,
  link: isDevProfileUrl,
  mode: isMemberMode,
  note: isNonEmptyString,
  egg: optionalKey(optional(isEggVariant)),
  nickname: optionalKey(optional(isNonEmptyString)),
});

export const isDevMember = define<DevMember>((value) => {
  if (!isDevMemberShape(value)) return false;

  if (value.mode === MEMBER_MODE.EGG) {
    if (!isEggVariant(value.egg)) return false;
  } else if (value.egg !== undefined) {
    return false;
  }

  if (NICKNAME_MEMBER_MODES.has(value.mode)) {
    return isNonEmptyString(value.nickname);
  }

  return value.nickname === undefined;
});

export function assertValidDevMembers(raw: unknown): DevMember[] {
  if (!isArray(raw)) {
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
