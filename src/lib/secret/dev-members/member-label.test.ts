import { describe, expect, it } from 'vitest';

import { visibleMemberNickname } from '~/lib/secret/dev-members/member-label';

describe('visible member nickname', () => {
  it('hides a nickname that only restates the display name', () => {
    expect(visibleMemberNickname('𝗝𝗼𝗵𝗻', 'John')).toBeUndefined();
    expect(visibleMemberNickname('John', 'john')).toBeUndefined();
  });

  it('keeps a nickname that differs from the display name', () => {
    expect(visibleMemberNickname('Sᴛᴀʀ⭐', 'Star Cat ⭐')).toBe('Star Cat ⭐');
    expect(visibleMemberNickname('Antonio', 'Bee Ladybug Cat 🐝🐞')).toBe('Bee Ladybug Cat 🐝🐞');
  });

  it('returns undefined when nickname is missing', () => {
    expect(visibleMemberNickname('leob')).toBeUndefined();
  });
});
