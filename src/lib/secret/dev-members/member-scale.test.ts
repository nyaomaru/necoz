import { describe, expect, it } from 'vitest';

import {
  JOHN_MEMBER_SCALE,
  loungeMemberScale,
  MINI_MEMBER_SCALE,
} from '~/lib/secret/dev-members/member-scale';
import { MEMBER_MODE } from '~/lib/secret/dev-members/types';

describe('lounge member display scale', () => {
  it('renders mini cats at 70%, John at 110%, and leaves other modes at the placement scale', () => {
    expect(MINI_MEMBER_SCALE).toBe(0.7);
    expect(JOHN_MEMBER_SCALE).toBe(1.1);
    expect(loungeMemberScale(MEMBER_MODE.MINI_CAT)).toBe(0.7);
    expect(loungeMemberScale(MEMBER_MODE.MINI_CAT, 1)).toBe(0.7);
    expect(loungeMemberScale(MEMBER_MODE.SPECIAL_CAT)).toBe(1);
    expect(loungeMemberScale(MEMBER_MODE.BEAN_CAT, 0.9)).toBe(0.9);
    expect(loungeMemberScale(MEMBER_MODE.EGG, 0.74)).toBe(0.74);
    expect(loungeMemberScale(MEMBER_MODE.JOHN)).toBe(1.1);
  });
});
