import { describe, expect, it } from 'vitest';

import {
  assertValidDevMembers,
  getDevMemberById,
  getDevMembers,
  getLoungeDevMembers,
  isDevProfileUrl,
  isMemberMode,
  loungeMemberScale,
  MEMBER_MODE,
  MEMBER_SPECIAL_CAT,
  MINI_CAT_VARIANTS,
  MINI_MEMBER_SCALE,
  NICKNAME_MEMBER_MODES,
  pickVariantIndex,
  resolveMemberVisual,
  SPECIAL_CAT_VARIANTS,
  BEE_MEMBER_ID,
  LOUNGE_BACK_PHONE_WIDTH,
  LOUNGE_BACK_ROW,
  LOUNGE_BACK_ROW_SCALE,
  loungeBackSpritesOverlap,
  REPT_MEMBER_ID,
  STAR_MEMBER_ID,
  visibleMemberNickname,
} from '~/lib/secret/dev-members';
import { LOUNGE_BACK_FLOOR_BOTTOM, loungeFloorZIndex } from '~/lib/secret/dev-members/lounge-floor';

describe('dev members dataset', () => {
  it('loads and validates every member from the JSON source of truth', () => {
    const members = getDevMembers();
    expect(members.length).toBeGreaterThan(0);
    expect(assertValidDevMembers(members)).toEqual(members);
  });

  it('keeps member ids unique', () => {
    const ids = getDevMembers().map((member) => member.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only allows supported modes', () => {
    expect(isMemberMode(MEMBER_MODE.EGG)).toBe(true);
    expect(isMemberMode(MEMBER_MODE.JOHN)).toBe(true);
    expect(isMemberMode(0)).toBe(false);
    expect(isMemberMode(7)).toBe(false);

    for (const member of getDevMembers()) {
      expect(isMemberMode(member.mode)).toBe(true);
    }
  });

  it('rejects invalid members and duplicate ids', () => {
    const egg = {
      id: 'egg-member',
      name: 'Egg',
      link: 'https://dev.to/eggmember',
      mode: MEMBER_MODE.EGG,
      egg: 'egg',
      note: 'An egg.',
    };
    const named = {
      id: 'named-member',
      name: 'Named',
      nickname: 'Named Cat',
      link: 'https://dev.to/namedmember',
      mode: MEMBER_MODE.NAMED,
      note: 'A named cat.',
    };

    expect(() => assertValidDevMembers({})).toThrow('dev-members.json must be an array');
    expect(() => assertValidDevMembers([{ ...egg, id: '' }])).toThrow(
      'Invalid DEV member at index 0',
    );
    expect(() => assertValidDevMembers([{ ...egg, egg: undefined }])).toThrow(
      'Invalid DEV member at index 0',
    );
    expect(() => assertValidDevMembers([{ ...named, nickname: undefined }])).toThrow(
      'Invalid DEV member at index 0',
    );
    expect(() => assertValidDevMembers([egg, { ...egg }])).toThrow(
      'Duplicate DEV member id: egg-member',
    );
    expect(assertValidDevMembers([egg, named])).toEqual([egg, named]);
  });

  it('requires DEV profile URLs', () => {
    expect(isDevProfileUrl('https://dev.to/nyaomaru')).toBe(true);
    expect(isDevProfileUrl('https://dev.to/aditya_sorathiya_069252f4')).toBe(true);
    expect(isDevProfileUrl('https://example.com/nyaomaru')).toBe(false);
    expect(isDevProfileUrl('https://dev.to/')).toBe(false);

    for (const member of getDevMembers()) {
      expect(isDevProfileUrl(member.link)).toBe(true);
    }
  });

  it('requires nicknames for named and John members and keeps them under the name in data', () => {
    const nicknameMembers = getDevMembers().filter((member) =>
      NICKNAME_MEMBER_MODES.has(member.mode),
    );
    expect(nicknameMembers.length).toBeGreaterThan(0);
    expect(nicknameMembers.every((member) => member.nickname && member.nickname.length > 0)).toBe(
      true,
    );

    expect(getDevMemberById('NCZ-000001')?.nickname).toBe('Magic Hand Cat 🪄');
    expect(visibleMemberNickname('𝗝𝗼𝗵𝗻', 'Magic Hand Cat 🪄')).toBe('Magic Hand Cat 🪄');
    expect(getDevMemberById('NCZ-000002')?.nickname).toBe('Star Cat ⭐');
    expect(getDevMemberById('NCZ-000003')?.nickname).toBe('Bee Ladybug Cat 🐝🐞');

    expect(
      getDevMembers()
        .filter((member) => !NICKNAME_MEMBER_MODES.has(member.mode))
        .every((member) => !member.nickname),
    ).toBe(true);
  });

  it('looks up members by stable id', () => {
    const earlGrey = getDevMemberById('NCZ-000005');
    expect(earlGrey?.name).toBe('Earl Grey');
    expect(earlGrey?.note).toBe(
      'Keeping software simple and verifiable. Best served with a cup of tea. ☕',
    );
    expect(earlGrey?.link).toBe('https://dev.to/earlgreyhot1701d');
    expect(getDevMemberById('missing-member')).toBeUndefined();
  });

  it('preserves unicode display names', () => {
    const member = getDevMemberById('NCZ-000001');
    expect(member?.name).toBe('𝗝𝗼𝗵𝗻');
  });
});

describe('dev member visuals', () => {
  it('maps egg variants from the JSON egg field', () => {
    expect(resolveMemberVisual({ id: 'leob', mode: MEMBER_MODE.EGG, egg: 'egg' })?.src).toBe(
      '/assets/icons/secrets/lounge/cats/egg_gif.gif',
    );
    expect(resolveMemberVisual({ id: 'leob', mode: MEMBER_MODE.EGG, egg: 'egg-01' })?.src).toBe(
      '/assets/icons/secrets/lounge/cats/firework-egg_01.gif',
    );
    expect(resolveMemberVisual({ id: 'leob', mode: MEMBER_MODE.EGG, egg: 'egg-02' })?.src).toBe(
      '/assets/icons/secrets/lounge/cats/firework-egg_02.gif',
    );
    expect(resolveMemberVisual({ id: 'leob', mode: MEMBER_MODE.EGG, egg: 'egg-03' })?.src).toBe(
      '/assets/icons/secrets/lounge/cats/egg-03_gif.gif',
    );
    const hatchingEgg = resolveMemberVisual({
      id: 'leob',
      mode: MEMBER_MODE.EGG,
      egg: 'hatching-egg',
    });
    expect(hatchingEgg?.src).toBe('/assets/icons/secrets/lounge/cats/hatching-egg.gif');
    expect(hatchingEgg?.pauseSrc).toBe('/assets/icons/secrets/lounge/cats/hatching-egg_pause.png');
    expect(hatchingEgg?.iconSrc).toBe('/assets/icons/secrets/lounge/cats/hatching-egg_pause.png');

    const eggs = getDevMembers().filter((member) => member.mode === MEMBER_MODE.EGG);
    expect(eggs.every((member) => member.egg)).toBe(true);
    expect(new Set(eggs.map((member) => member.egg)).size).toBe(5);
    expect(
      eggs.every((member) =>
        [
          member.egg === 'egg'
            ? 'egg_gif.gif'
            : member.egg === 'hatching-egg'
              ? 'hatching-egg.gif'
              : member.egg === 'egg-01' || member.egg === 'egg-02'
                ? `firework-${member.egg.replace('-', '_')}.gif`
                : `${member.egg}_gif.gif`,
        ].some((src) => resolveMemberVisual(member)?.src.endsWith(src)),
      ),
    ).toBe(true);
  });

  it('uses the correct GIFs for egg variants 01 through 03', () => {
    const cases = [
      ['NCZ-000035', 'egg-01', 'firework-egg_01.gif'],
      ['NCZ-000038', 'egg-01', 'firework-egg_01.gif'],
      ['NCZ-000039', 'egg-02', 'firework-egg_02.gif'],
      ['NCZ-000029', 'egg-02', 'firework-egg_02.gif'],
      ['NCZ-000028', 'egg-03', 'egg-03_gif.gif'],
      ['NCZ-000058', 'egg-03', 'egg-03_gif.gif'],
    ] as const;

    for (const [id, egg, src] of cases) {
      const visual = resolveMemberVisual({ id, mode: MEMBER_MODE.EGG, egg });
      expect(visual?.src).toBe(`/assets/icons/secrets/lounge/cats/${src}`);
      expect(visual?.pauseSrc).toBe('/assets/icons/secrets/lounge/cats/egg_pause.png');
      if (egg !== 'egg-03') expect(visual?.iconSrc).toBe(visual?.src);
    }
  });

  it('assigns bean-cat variants deterministically', () => {
    const first = resolveMemberVisual({ id: 'pjdeveloper896', mode: MEMBER_MODE.BEAN_CAT });
    const again = resolveMemberVisual({ id: 'pjdeveloper896', mode: MEMBER_MODE.BEAN_CAT });
    expect(first).toEqual(again);
    expect(first?.kind).toBe('static');
    expect(first?.src).toMatch(/\/assets\/icons\/secrets\/lounge\/cats\/hatching-cat_0[1-4]\.png$/);

    const indexes = new Set(
      ['pjdeveloper896', 'mestonecold', 'gtref', 'akhourianmolkumar', 'glnurltn'].map((id) =>
        pickVariantIndex(id, 4),
      ),
    );
    expect(indexes.size).toBeGreaterThan(1);
  });

  it('allows multiple members to share a mode with distinct identities', () => {
    const beanCats = getDevMembers().filter((member) => member.mode === MEMBER_MODE.BEAN_CAT);
    expect(beanCats.length).toBeGreaterThan(1);
    expect(new Set(beanCats.map((member) => member.id)).size).toBe(beanCats.length);

    const visuals = beanCats.map((member) => resolveMemberVisual(member)?.src);
    expect(visuals.every(Boolean)).toBe(true);
  });

  it('reserves hatching cat 05 for Evangelina', () => {
    const visual = resolveMemberVisual({ id: 'NCZ-000063', mode: MEMBER_MODE.BEAN_CAT });
    expect(visual?.src).toBe('/assets/icons/secrets/lounge/cats/hatching-cat_05.png');
    expect(visual?.width).toBe(275);
    expect(visual?.height).toBe(130);

    const otherBeanCats = getDevMembers().filter(
      (member) => member.mode === MEMBER_MODE.BEAN_CAT && member.id !== 'NCZ-000063',
    );
    expect(
      otherBeanCats.every(
        (member) =>
          resolveMemberVisual(member)?.src !==
          '/assets/icons/secrets/lounge/cats/hatching-cat_05.png',
      ),
    ).toBe(true);
  });

  it('maps mini cat members to their assigned mini special cats', () => {
    const visual = resolveMemberVisual({ id: 'NCZ-000011', mode: MEMBER_MODE.MINI_CAT });
    const again = resolveMemberVisual({ id: 'NCZ-000011', mode: MEMBER_MODE.MINI_CAT });
    expect(visual).toEqual(again);
    expect(visual?.kind).toBe('static');
    expect(visual?.src).toBe('/assets/icons/secrets/lounge/cats/special/ninja_mini.png');
    expect(visual?.leftSrc).toBe('/assets/icons/secrets/lounge/cats/special/ninja_mini_left.png');
    expect(visual?.offLeftSrc).toBe(
      '/assets/icons/secrets/lounge/cats/special/off_mini-cat_left.png',
    );
    expect(visual?.width).toBe(625);
    expect(visual?.height).toBe(415);
    expect(loungeMemberScale(MEMBER_MODE.MINI_CAT)).toBe(MINI_MEMBER_SCALE);
    expect(MINI_MEMBER_SCALE).toBe(0.7);

    expect(resolveMemberVisual({ id: 'NCZ-000009', mode: MEMBER_MODE.MINI_CAT })?.src).toBe(
      '/assets/icons/secrets/lounge/cats/special/fire_mini.png',
    );
    expect(resolveMemberVisual({ id: 'NCZ-000010', mode: MEMBER_MODE.MINI_CAT })?.src).toBe(
      '/assets/icons/secrets/lounge/cats/special/whale_mini.png',
    );
    expect(resolveMemberVisual({ id: 'NCZ-000014', mode: MEMBER_MODE.MINI_CAT })).toMatchObject({
      src: '/assets/icons/secrets/lounge/cats/special/g-type_mini.png',
      leftSrc: '/assets/icons/secrets/lounge/cats/special/g-type_mini.png',
    });
    expect(resolveMemberVisual({ id: 'NCZ-000015', mode: MEMBER_MODE.MINI_CAT })).toMatchObject({
      src: '/assets/icons/secrets/lounge/cats/special/akhouri_mini.png',
      leftSrc: '/assets/icons/secrets/lounge/cats/special/akhouri_mini.png',
    });

    const miniCats = getDevMembers().filter((member) => member.mode === MEMBER_MODE.MINI_CAT);
    expect(miniCats.length).toBeGreaterThan(0);
    expect(
      miniCats.every(
        (member) =>
          resolveMemberVisual(member)?.src ===
          `/assets/icons/secrets/lounge/cats/special/${MEMBER_SPECIAL_CAT[member.id]}_mini.png`,
      ),
    ).toBe(true);
    expect(MINI_CAT_VARIANTS.map((variant) => variant.src)).toContain(visual?.src);
  });

  it('places Namrith with the mini sprite in both directions', () => {
    const member = getLoungeDevMembers().find((entry) => entry.id === 'NCZ-000066');
    expect(member?.mode).toBe(MEMBER_MODE.MINI_CAT);
    expect(member?.visual).toMatchObject({
      src: '/assets/icons/secrets/lounge/cats/special/namrith_mini.png',
      leftSrc: '/assets/icons/secrets/lounge/cats/special/namrith_mini.png',
    });
  });

  it('maps special cat members to their assigned regular sprites', () => {
    const visual = resolveMemberVisual({ id: 'NCZ-000005', mode: MEMBER_MODE.SPECIAL_CAT });
    expect(visual?.kind).toBe('static');
    expect(visual?.src).toBe('/assets/icons/secrets/lounge/cats/special/earl-gray_cat.png');
    expect(visual?.leftSrc).toBe(
      '/assets/icons/secrets/lounge/cats/special/earl-gray_cat_left.png',
    );
    expect(visual?.offLeftSrc).toBe('/assets/icons/secrets/lounge/cats/special/off_cat_left.png');
    expect(visual?.width).toBe(585);
    expect(visual?.height).toBe(440);
    expect(loungeMemberScale(MEMBER_MODE.SPECIAL_CAT)).toBe(1);

    expect(resolveMemberVisual({ id: 'NCZ-000007', mode: MEMBER_MODE.SPECIAL_CAT })?.src).toBe(
      '/assets/icons/secrets/lounge/cats/special/passion_cat.png',
    );
    expect(resolveMemberVisual({ id: 'NCZ-000008', mode: MEMBER_MODE.SPECIAL_CAT })?.src).toBe(
      '/assets/icons/secrets/lounge/cats/special/quantum_cat.png',
    );

    const specialCats = getDevMembers().filter((member) => member.mode === MEMBER_MODE.SPECIAL_CAT);
    expect(specialCats.length).toBeGreaterThan(0);
    expect(
      specialCats.every(
        (member) =>
          resolveMemberVisual(member)?.src ===
          `/assets/icons/secrets/lounge/cats/special/${MEMBER_SPECIAL_CAT[member.id]}_cat.png`,
      ),
    ).toBe(true);
    expect(SPECIAL_CAT_VARIANTS.map((variant) => variant.src)).toContain(visual?.src);
  });

  it('maps John to the renamed gif and pause assets', () => {
    const visual = resolveMemberVisual({ id: 'johnnylemonny', mode: MEMBER_MODE.JOHN });
    expect(visual).toEqual({
      kind: 'animated',
      src: '/assets/icons/secrets/lounge/cats/special/john.gif',
      pauseSrc: '/assets/icons/secrets/lounge/cats/john_pause.png',
      offSrc: '/assets/icons/secrets/lounge/cats/special/off_john.png',
      iconSrc: '/assets/icons/secrets/lounge/cats/john_pause.png',
      width: 505,
      height: 560,
    });
  });

  it('maps Star to the placed gif and pause assets', () => {
    const visual = resolveMemberVisual({ id: STAR_MEMBER_ID, mode: MEMBER_MODE.NAMED });
    expect(visual).toEqual({
      kind: 'animated',
      src: '/assets/icons/secrets/lounge/cats/special/star_gif.gif',
      pauseSrc: '/assets/icons/secrets/lounge/cats/special/star_pause.png',
      offSrc: '/assets/icons/secrets/lounge/cats/special/off_star.png',
      iconSrc: '/assets/icons/secrets/lounge/cats/star_pause.png',
      width: 568,
      height: 611,
    });
  });

  it('maps Bee Ladybug to the placed gif and pause assets', () => {
    const visual = resolveMemberVisual({ id: BEE_MEMBER_ID, mode: MEMBER_MODE.NAMED });
    expect(visual).toEqual({
      kind: 'animated',
      src: '/assets/icons/secrets/lounge/cats/special/bee-lady-bug_gif.gif',
      pauseSrc: '/assets/icons/secrets/lounge/cats/bee-lady-bug_pause.png',
      offSrc: '/assets/icons/secrets/lounge/cats/special/off_bee-lady-bug.png',
      iconSrc: '/assets/icons/secrets/lounge/cats/bee-lady-bug_pause.png',
      width: 475,
      height: 565,
    });
  });

  it('maps ReptClip to the placed gif and pause assets', () => {
    const visual = resolveMemberVisual({ id: REPT_MEMBER_ID, mode: MEMBER_MODE.NAMED });
    expect(visual).toEqual({
      kind: 'animated',
      src: '/assets/icons/secrets/lounge/cats/special/rept-clip_gif.gif',
      pauseSrc: '/assets/icons/secrets/lounge/cats/special/rept-clip_pause.png',
      offSrc: '/assets/icons/secrets/lounge/cats/special/off_rept-clip.png',
      iconSrc: '/assets/icons/secrets/lounge/cats/special/rept-clip_pause.png',
      width: 520,
      height: 540,
    });
  });

  it('maps lights-off sprites for lounge cats and leaves eggs and bean cats without one', () => {
    expect(
      resolveMemberVisual({ id: 'leob', mode: MEMBER_MODE.EGG, egg: 'egg' })?.offSrc,
    ).toBeUndefined();
    expect(
      resolveMemberVisual({ id: 'NCZ-000012', mode: MEMBER_MODE.BEAN_CAT })?.offSrc,
    ).toBeUndefined();
    expect(resolveMemberVisual({ id: 'NCZ-000011', mode: MEMBER_MODE.MINI_CAT })?.offSrc).toBe(
      '/assets/icons/secrets/lounge/cats/special/off_mini-cat.png',
    );
    expect(resolveMemberVisual({ id: 'NCZ-000005', mode: MEMBER_MODE.SPECIAL_CAT })?.offSrc).toBe(
      '/assets/icons/secrets/lounge/cats/special/off_cat.png',
    );
    expect(
      resolveMemberVisual({ id: 'NCZ-000012', mode: MEMBER_MODE.BEAN_CAT })?.leftSrc,
    ).toBeUndefined();
  });

  it('returns null for named members without a visual mapping yet', () => {
    expect(resolveMemberVisual({ id: 'star123', mode: MEMBER_MODE.NAMED })).toBeNull();
  });

  it('only places members with visuals in the lounge roster', () => {
    const lounge = getLoungeDevMembers();
    expect(lounge.length).toBeGreaterThan(0);
    expect(lounge.every((member) => member.visual && member.placement)).toBe(true);
    expect(
      lounge.filter((member) => member.mode === MEMBER_MODE.NAMED).map((member) => member.id),
    ).toEqual([STAR_MEMBER_ID, BEE_MEMBER_ID, REPT_MEMBER_ID]);

    const earlGrey = lounge.find((member) => member.id === 'NCZ-000005');
    expect(earlGrey?.mode).toBe(MEMBER_MODE.SPECIAL_CAT);
    expect(earlGrey?.visual.src).toBe(
      '/assets/icons/secrets/lounge/cats/special/earl-gray_cat.png',
    );
    expect(loungeMemberScale(earlGrey!.mode, earlGrey!.placement.scale ?? 1)).toBe(1);

    const mini = lounge.find((member) => member.id === 'NCZ-000011');
    expect(mini?.mode).toBe(MEMBER_MODE.MINI_CAT);
    expect(mini?.visual.src).toBe('/assets/icons/secrets/lounge/cats/special/ninja_mini.png');
    expect(loungeMemberScale(mini!.mode, mini!.placement.scale ?? 1)).toBe(0.7);

    const john = lounge.find((member) => member.id === 'NCZ-000001');
    expect(john?.mode).toBe(MEMBER_MODE.JOHN);
    expect(john?.visual.src).toBe('/assets/icons/secrets/lounge/cats/special/john.gif');
    expect(john?.placement.left).toBe('14.5%');
    expect(john?.placement.bottom).toBe(LOUNGE_BACK_ROW.bottom);
    expect(john?.placement.scale).toBe(LOUNGE_BACK_ROW_SCALE);
    expect(loungeMemberScale(john!.mode, john!.placement.scale ?? 1)).toBeCloseTo(
      LOUNGE_BACK_ROW_SCALE * 1.1,
    );
    expect(john?.placement.zIndex).toBeGreaterThan(0);

    const star = lounge.find((member) => member.id === STAR_MEMBER_ID);
    expect(star?.mode).toBe(MEMBER_MODE.NAMED);
    expect(star?.visual.src).toBe('/assets/icons/secrets/lounge/cats/special/star_gif.gif');
    expect(star?.placement.left).toBe('32%');
    expect(star?.placement.bottom).toBe(LOUNGE_BACK_ROW.bottom - 1);
    expect(star?.placement.scale).toBe(LOUNGE_BACK_ROW_SCALE);
    expect(loungeMemberScale(star!.mode, star!.placement.scale ?? 1)).toBe(LOUNGE_BACK_ROW_SCALE);
    expect(star?.placement.zIndex).toBe(loungeFloorZIndex(star!.placement.bottom));
    expect(star!.placement.zIndex!).toBeLessThan(loungeFloorZIndex(star!.placement.bottom - 1));

    const bee = lounge.find((member) => member.id === BEE_MEMBER_ID);
    expect(bee?.mode).toBe(MEMBER_MODE.NAMED);
    expect(bee?.visual.src).toBe('/assets/icons/secrets/lounge/cats/special/bee-lady-bug_gif.gif');
    expect(bee?.placement.left).toBe('47%');
    expect(bee?.placement.bottom).toBe(LOUNGE_BACK_ROW.bottom);
    expect(bee?.placement.scale).toBeCloseTo(LOUNGE_BACK_ROW_SCALE * 0.9);
    expect(loungeMemberScale(bee!.mode, bee!.placement.scale ?? 1)).toBeCloseTo(
      LOUNGE_BACK_ROW_SCALE * 0.9,
    );
    expect(bee?.placement.zIndex).toBe(john?.placement.zIndex);

    const rept = lounge.find((member) => member.id === REPT_MEMBER_ID);
    expect(rept?.mode).toBe(MEMBER_MODE.NAMED);
    expect(rept?.visual.src).toBe('/assets/icons/secrets/lounge/cats/special/rept-clip_gif.gif');
    expect(rept?.placement.left).toBe('55.8%');
    expect(rept?.placement.bottom).toBe(LOUNGE_BACK_ROW.bottom);
    expect(rept?.placement.scale).toBeCloseTo(LOUNGE_BACK_ROW_SCALE * 0.9 * 1.2);
    expect(loungeMemberScale(rept!.mode, rept!.placement.scale ?? 1)).toBeCloseTo(
      LOUNGE_BACK_ROW_SCALE * 0.9 * 1.2,
    );
    expect(rept?.placement.zIndex).toBe(john?.placement.zIndex);

    const backRow = [
      {
        left: Number.parseFloat(john!.placement.left),
        width: LOUNGE_BACK_PHONE_WIDTH.john * LOUNGE_BACK_ROW_SCALE,
      },
      {
        left: Number.parseFloat(bee!.placement.left),
        width: LOUNGE_BACK_PHONE_WIDTH.bee * LOUNGE_BACK_ROW_SCALE * 0.9,
      },
      {
        left: Number.parseFloat(rept!.placement.left),
        width: LOUNGE_BACK_PHONE_WIDTH.rept * LOUNGE_BACK_ROW_SCALE * 0.9 * 1.2,
      },
    ];
    const starBaseWidth = LOUNGE_BACK_PHONE_WIDTH.star * LOUNGE_BACK_ROW_SCALE;
    const starWidth = starBaseWidth * 1.65;
    const starBounds = {
      left: Number.parseFloat(star!.placement.left) - (starWidth - starBaseWidth) / 2,
      width: starWidth,
    };
    for (const member of backRow) {
      expect(
        loungeBackSpritesOverlap(
          member.left,
          member.width,
          backRow.filter((other) => other !== member),
        ),
      ).toBe(false);
      expect(loungeBackSpritesOverlap(member.left, member.width, [starBounds])).toBe(false);
    }

    for (let index = 0; index < 24; index += 1) {
      const rerolled = getLoungeDevMembers();
      expect(
        rerolled
          .filter((member) => member.mode >= MEMBER_MODE.NAMED)
          .map(({ id, placement }) => [id, placement.left, placement.bottom, placement.scale]),
      ).toEqual(
        lounge
          .filter((member) => member.mode >= MEMBER_MODE.NAMED)
          .map(({ id, placement }) => [id, placement.left, placement.bottom, placement.scale]),
      );
      const rerolledBack = [
        {
          left: Number.parseFloat(
            rerolled.find((member) => member.mode === MEMBER_MODE.JOHN)!.placement.left,
          ),
          width: LOUNGE_BACK_PHONE_WIDTH.john * LOUNGE_BACK_ROW_SCALE,
        },
        {
          left: Number.parseFloat(
            rerolled.find((member) => member.id === BEE_MEMBER_ID)!.placement.left,
          ),
          width: LOUNGE_BACK_PHONE_WIDTH.bee * LOUNGE_BACK_ROW_SCALE * 0.9,
        },
        {
          left: Number.parseFloat(
            rerolled.find((member) => member.id === REPT_MEMBER_ID)!.placement.left,
          ),
          width: LOUNGE_BACK_PHONE_WIDTH.rept * LOUNGE_BACK_ROW_SCALE * 0.9 * 1.2,
        },
      ];
      for (const member of rerolledBack) {
        expect(
          loungeBackSpritesOverlap(
            member.left,
            member.width,
            rerolledBack.filter((other) => other !== member),
          ),
        ).toBe(false);
      }
    }

    const backEggBottom = Math.max(
      ...lounge
        .filter((member) => member.mode === MEMBER_MODE.EGG)
        .map((member) => member.placement.bottom),
    );
    expect(john!.placement.bottom).toBeLessThan(LOUNGE_BACK_FLOOR_BOTTOM);
    expect(star!.placement.bottom).toBeLessThan(LOUNGE_BACK_FLOOR_BOTTOM);
    expect(bee!.placement.bottom).toBeLessThan(LOUNGE_BACK_FLOOR_BOTTOM);
    expect(rept!.placement.bottom).toBeLessThan(LOUNGE_BACK_FLOOR_BOTTOM);
    expect(john!.placement.bottom).toBeLessThan(backEggBottom);
    expect(star!.placement.bottom).toBeLessThan(backEggBottom);
    expect(bee!.placement.bottom).toBeLessThan(backEggBottom);
    expect(rept!.placement.bottom).toBeLessThan(backEggBottom);
    expect(john!.placement.zIndex).toBe(loungeFloorZIndex(john!.placement.bottom));
    expect(star!.placement.zIndex).toBe(loungeFloorZIndex(star!.placement.bottom));
    expect(bee!.placement.zIndex).toBe(loungeFloorZIndex(bee!.placement.bottom));
    expect(rept!.placement.zIndex).toBe(loungeFloorZIndex(rept!.placement.bottom));
    expect(john!.placement.zIndex!).toBeGreaterThan(loungeFloorZIndex(LOUNGE_BACK_FLOOR_BOTTOM));
    expect(star!.placement.zIndex!).toBeGreaterThan(loungeFloorZIndex(LOUNGE_BACK_FLOOR_BOTTOM));
    expect(bee!.placement.zIndex!).toBeGreaterThan(loungeFloorZIndex(LOUNGE_BACK_FLOOR_BOTTOM));
    expect(rept!.placement.zIndex!).toBeGreaterThan(loungeFloorZIndex(LOUNGE_BACK_FLOOR_BOTTOM));
  });

  it('places eggs on the floor with perspective scale and depth z-index', () => {
    const eggs = getLoungeDevMembers().filter((member) => member.mode === MEMBER_MODE.EGG);
    expect(eggs.length).toBeGreaterThan(1);
    expect(eggs.every((member) => member.visual.kind === 'animated')).toBe(true);
    expect(eggs.every((member) => member.placement.scale && member.placement.scale <= 1)).toBe(
      true,
    );
    expect(eggs.every((member) => (member.placement.zIndex ?? 0) > 0)).toBe(true);

    const front = eggs.reduce((a, b) => (a.placement.bottom <= b.placement.bottom ? a : b));
    const back = eggs.reduce((a, b) => (a.placement.bottom >= b.placement.bottom ? a : b));
    expect(front.placement.zIndex!).toBeGreaterThan(back.placement.zIndex!);
  });

  it('keeps message-box fields available for placed members', () => {
    const member = getLoungeDevMembers()[0];
    expect(member).toBeDefined();
    expect(member!.name.length).toBeGreaterThan(0);
    expect(member!.note.length).toBeGreaterThan(0);
    expect(member!.link.startsWith('https://dev.to/')).toBe(true);
    expect(member!.visual.iconSrc.startsWith('/assets/icons/secrets/lounge/cats/')).toBe(true);
  });
});
