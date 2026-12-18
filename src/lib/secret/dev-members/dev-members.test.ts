import { describe, expect, it } from 'vitest';

import {
  assertValidDevMembers,
  getDevMemberById,
  getDevMembers,
  getLoungeDevMembers,
  isDevProfileUrl,
  isMemberMode,
  pickVariantIndex,
  resolveMemberVisual,
  visibleMemberNickname,
} from '~/lib/secret/dev-members';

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
    expect(isMemberMode(1)).toBe(true);
    expect(isMemberMode(6)).toBe(true);
    expect(isMemberMode(0)).toBe(false);
    expect(isMemberMode(7)).toBe(false);

    for (const member of getDevMembers()) {
      expect(isMemberMode(member.mode)).toBe(true);
    }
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

  it('requires nicknames for mode 5+ members and keeps them under the name in data', () => {
    const highModes = getDevMembers().filter((member) => member.mode >= 5);
    expect(highModes.length).toBeGreaterThan(0);
    expect(highModes.every((member) => member.nickname && member.nickname.length > 0)).toBe(true);

    expect(getDevMemberById('johnnylemonny')?.nickname).toBe('John');
    expect(visibleMemberNickname('𝗝𝗼𝗵𝗻', 'John')).toBeUndefined();
    expect(getDevMemberById('star123')?.nickname).toBe('Star Cat ⭐');
    expect(getDevMemberById('antonioprosperi2svg')?.nickname).toBe('Bee Ladybug Cat 🐝🐞');

    expect(
      getDevMembers()
        .filter((member) => member.mode < 5)
        .every((member) => !member.nickname),
    ).toBe(true);
  });

  it('looks up members by stable id', () => {
    const nyaomaru = getDevMemberById('nyaomaru');
    expect(nyaomaru?.name).toBe('nyaomaru');
    expect(nyaomaru?.note).toBe('Small. Simple. Useful.');
    expect(nyaomaru?.link).toBe('https://dev.to/nyaomaru');
    expect(getDevMemberById('missing-member')).toBeUndefined();
  });

  it('preserves unicode display names', () => {
    const member = getDevMemberById('johnnylemonny');
    expect(member?.name).toBe('𝗝𝗼𝗵𝗻');
  });
});

describe('dev member visuals', () => {
  it('maps mode 1 egg variants from the JSON egg field', () => {
    expect(resolveMemberVisual({ id: 'leob', mode: 1, egg: 'egg' })?.src).toBe(
      '/assets/icons/cats/egg_gif.gif',
    );
    expect(resolveMemberVisual({ id: 'leob', mode: 1, egg: 'egg-01' })?.src).toBe(
      '/assets/icons/cats/egg-01_gif.gif',
    );
    expect(resolveMemberVisual({ id: 'leob', mode: 1, egg: 'egg-02' })?.src).toBe(
      '/assets/icons/cats/egg-02_gif.gif',
    );
    expect(resolveMemberVisual({ id: 'leob', mode: 1, egg: 'egg-03' })?.src).toBe(
      '/assets/icons/cats/egg-03_gif.gif',
    );

    const eggs = getDevMembers().filter((member) => member.mode === 1);
    expect(eggs.every((member) => member.egg)).toBe(true);
    expect(new Set(eggs.map((member) => member.egg)).size).toBe(4);
    expect(
      eggs.every((member) =>
        resolveMemberVisual(member)?.src.includes(
          member.egg === 'egg' ? 'egg_gif' : `${member.egg}_gif`,
        ),
      ),
    ).toBe(true);
  });

  it('assigns bean-cat variants deterministically for mode 2', () => {
    const first = resolveMemberVisual({ id: 'pjdeveloper896', mode: 2 });
    const again = resolveMemberVisual({ id: 'pjdeveloper896', mode: 2 });
    expect(first).toEqual(again);
    expect(first?.kind).toBe('static');
    expect(first?.src).toMatch(/\/assets\/icons\/cats\/bean-cat_0[1-4]\.png$/);

    const indexes = new Set(
      ['pjdeveloper896', 'mestonecold', 'gtref', 'akhourianmolkumar', 'glnurltn'].map((id) =>
        pickVariantIndex(id, 4),
      ),
    );
    expect(indexes.size).toBeGreaterThan(1);
  });

  it('allows multiple members to share a mode with distinct identities', () => {
    const mode2 = getDevMembers().filter((member) => member.mode === 2);
    expect(mode2.length).toBeGreaterThan(1);
    expect(new Set(mode2.map((member) => member.id)).size).toBe(mode2.length);

    const visuals = mode2.map((member) => resolveMemberVisual(member)?.src);
    expect(visuals.every(Boolean)).toBe(true);
  });

  it('maps mode 6 John to the renamed gif and pause assets', () => {
    const visual = resolveMemberVisual({ id: 'johnnylemonny', mode: 6 });
    expect(visual).toEqual({
      kind: 'animated',
      src: '/assets/icons/cats/john_gif.gif',
      pauseSrc: '/assets/icons/cats/john_pause.png',
      iconSrc: '/assets/icons/cats/john_pause.png',
      width: 505,
      height: 560,
    });
  });

  it('returns null for modes without a visual mapping yet', () => {
    expect(resolveMemberVisual({ id: 'nyaomaru', mode: 4 })).toBeNull();
    expect(resolveMemberVisual({ id: 'star123', mode: 5 })).toBeNull();
    expect(resolveMemberVisual({ id: 'hanzla', mode: 3 })).toBeNull();
  });

  it('only places members with visuals in the lounge roster', () => {
    const lounge = getLoungeDevMembers();
    expect(lounge.length).toBeGreaterThan(0);
    expect(lounge.every((member) => member.visual && member.placement)).toBe(true);
    expect(
      lounge.some((member) => member.mode === 3 || member.mode === 4 || member.mode === 5),
    ).toBe(false);

    const nyaomaru = lounge.find((member) => member.id === 'nyaomaru');
    expect(nyaomaru).toBeUndefined();

    const john = lounge.find((member) => member.id === 'johnnylemonny');
    expect(john?.mode).toBe(6);
    expect(john?.visual.src).toBe('/assets/icons/cats/john_gif.gif');
    expect(Number.parseFloat(john?.placement.left ?? '')).toBeGreaterThanOrEqual(18);
    expect(Number.parseFloat(john?.placement.left ?? '')).toBeLessThanOrEqual(52);
    expect(john?.placement.bottom).toBeGreaterThanOrEqual(8);
    expect(john?.placement.bottom).toBeLessThanOrEqual(14);
    expect(john?.placement.zIndex).toBeGreaterThan(0);
  });

  it('places mode-1 eggs on the floor with perspective scale and depth z-index', () => {
    const eggs = getLoungeDevMembers().filter((member) => member.mode === 1);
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
    expect(member!.visual.iconSrc.startsWith('/assets/icons/cats/')).toBe(true);
  });
});
